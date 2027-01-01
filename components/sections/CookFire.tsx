"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import type { Tok } from "@/lib/letscook";

/**
 * A sheet of code that burns.
 *
 * The sheet (a wall of source with one enormous word on it) is drawn
 * once into a 2D canvas and used as a texture. A second, very small
 * canvas holds how burnt each part is. The shader eats the sheet away
 * where that value passes a noisy threshold and draws the ember line
 * and the charred margin around it, so the edge looks torn rather than
 * round. Nothing behind it is touched: it is the real page.
 *
 * Every place the pointer touches becomes a seed that keeps growing
 * for a moment on its own. Once nearly half the sheet is gone the rest
 * catches by itself.
 */

export interface Sheet {
  word: string[];
  code: Tok[][];
}
export interface Fire {
  /** lay a fresh sheet and burn it from a point, in client pixels */
  relight: (sheet: Sheet, x: number, y: number) => void;
  /** scroll progress, 0 to 1: burns without anyone touching it */
  feed: (p: number) => void;
  /** one stroke by itself, to show what to do */
  hint: () => void;
}

const MW = 256;
const LIFE = 1100; // how long a seed keeps growing, ms
const GX = 22;
const GY = 12;
const INK: Record<Tok[0], string> = {
  k: "#8e7cf0",
  s: "#c07a5c",
  t: "#4fa9bd",
  n: "#8a86b8",
};

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D sheet,mask;uniform vec2 size;uniform float time;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*9.1)*.08;}
void main(){
  vec2 q=v*size/170.;
  float m=texture2D(mask,v).r;
  float b=m*1.5+(fbm(q*1.6)-.5)*.62*smoothstep(0.,.12,m);
  float e=.5-b;
  if(e<0.){gl_FragColor=vec4(0.);return;}
  vec3 c=texture2D(sheet,v).rgb;
  float f=.75+.25*n(q*5.+time*2.2);
  float w=1.-smoothstep(.0,.5,e);
  c=mix(c,vec3(.02,.012,.02),smoothstep(.30,.07,e)*step(.001,m));
  c=mix(c,vec3(1.,.30,.06)*f,smoothstep(.085,.035,e)*step(.001,m)*w);
  c=mix(c,vec3(1.,.80,.42),smoothstep(.03,.0,e)*step(.001,m)*f);
  gl_FragColor=vec4(c,1.);
}`;

interface Seed {
  x: number;
  y: number;
  r: number;
  at: number;
}

export default function CookFire({
  sheet,
  ref,
  onCover,
  onClear,
}: {
  sheet: Sheet;
  ref: Ref<Fire>;
  onCover: () => void;
  onClear: () => void;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const api = useRef<Fire | null>(null);
  const first = useRef({ sheet, onCover, onClear });

  useImperativeHandle(ref, () => ({
    relight: (s, x, y) => api.current?.relight(s, x, y),
    feed: (p) => api.current?.feed(p),
    hint: () => api.current?.hint(),
  }));

  useEffect(() => {
    const el = cv.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = el.getContext("webgl", { premultipliedAlpha: true });
    if (!gl) return;

    /* ── the program ── */
    const make = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const tex = (unit: number, name: string) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.uniform1i(gl.getUniformLocation(prog, name), unit);
    };
    tex(0, "sheet");
    tex(1, "mask");
    const uSize = gl.getUniformLocation(prog, "size");
    const uTime = gl.getUniformLocation(prog, "time");

    /* ── state ── */
    const paper = document.createElement("canvas");
    const mask = document.createElement("canvas");
    const mc = mask.getContext("2d")!;
    let W = 0;
    let H = 0;
    let now: Sheet = first.current.sheet;
    let seeds: Seed[] = [];
    let burnt = new Uint8Array(GX * GY);
    let count = 0;
    let all = 0; // when the rest caught, 0 if it has not
    let clear = true;
    let seen = false;
    let fed = 0;
    let frame = 0;
    let last = { x: -1, y: -1 };

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = el.clientWidth;
      H = el.clientHeight;
      if (!W || !H) return;
      el.width = paper.width = Math.round(W * dpr);
      el.height = paper.height = Math.round(H * dpr);
      const c = paper.getContext("2d")!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = "#17123f";
      c.fillRect(0, 0, W, H);

      // the wall of code, edge to edge
      const css = getComputedStyle(el);
      const fs = Math.max(12, Math.min(21, W * 0.0125));
      const lh = fs * 1.62;
      const col = fs * 0.6 * 54;
      c.font = `${fs}px ${css.getPropertyValue("--font-geist-mono") || "monospace"}, monospace`;
      c.textBaseline = "top";
      const lines = now.code.filter((l) => l.length);
      for (let x = fs, k = 0; x < W; x += col, k += 5) {
        c.save();
        c.beginPath();
        c.rect(x, 0, col - fs, H);
        c.clip();
        for (let y = -lh * 0.4, i = k; y < H; y += lh, i++) {
          let at = x;
          for (const [kind, text] of lines[i % lines.length]) {
            c.fillStyle = INK[kind];
            c.fillText(text, at, y);
            at += c.measureText(text).width;
          }
        }
        c.restore();
      }

      // one enormous word, as wide as the screen allows
      const word = W < 760 ? now.word : [now.word.join(" ")];
      const face = (px: number) => {
        c.font = `700 ${px}px "Clash Display", ${css.getPropertyValue("--font-geist-sans") || "sans-serif"}, sans-serif`;
        if ("letterSpacing" in c) c.letterSpacing = `${-0.05 * px}px`;
      };
      face(100);
      const wide = Math.max(...word.map((w) => c.measureText(w).width));
      const px = Math.min(
        ((W * 0.94) / wide) * 100,
        (H * 0.74) / (word.length * 0.78)
      );
      face(px);
      c.textBaseline = "alphabetic";
      c.textAlign = "center";
      const step = px * 0.82;
      const top = H * 0.47 - ((word.length - 1) * step) / 2 + px * 0.35;
      word.forEach((w, i) => {
        // a margin of bare sheet keeps the code off the letters
        c.lineJoin = "round";
        c.lineWidth = px * 0.17;
        c.strokeStyle = "#17123f";
        c.strokeText(w, W / 2 - px * 0.025, top + i * step);
      });
      word.forEach((w, i) => {
        c.fillStyle = "#ff5a1f";
        c.fillText(w, W / 2 - px * 0.025, top + i * step);
      });
      c.textAlign = "left";
      if ("letterSpacing" in c) c.letterSpacing = "0px";

      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(uSize, W, H);
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, paper);
    };

    const fresh = () => {
      mask.width = MW;
      mask.height = Math.max(8, Math.round((MW * H) / W));
      mc.fillStyle = "#000";
      mc.fillRect(0, 0, mask.width, mask.height);
      seeds = [];
      burnt = new Uint8Array(GX * GY);
      count = 0;
      all = 0;
      last = { x: -1, y: -1 };
    };

    const seed = (x: number, y: number, r: number, delay = 0) => {
      if (clear) return;
      seeds.push({ x, y, r, at: performance.now() + delay });
      for (let j = 0; j < GY; j++)
        for (let i = 0; i < GX; i++) {
          const dx = ((i + 0.5) / GX) * W - x;
          const dy = ((j + 0.5) / GY) * H - y;
          if (!burnt[j * GX + i] && dx * dx + dy * dy < r * r * 0.5) {
            burnt[j * GX + i] = 1;
            count++;
          }
        }
      if (!all && count > GX * GY * 0.45) spread(x, y);
    };

    /* everything that is left catches, nearest first */
    const spread = (x: number, y: number, speed = 1.5) => {
      const t = performance.now();
      let end = t;
      const r = Math.max(W / GX, H / GY) * 2.1;
      for (let j = 0; j < GY; j++)
        for (let i = 0; i < GX; i++) {
          if (burnt[j * GX + i]) continue;
          const cx = ((i + 0.5) / GX) * W;
          const cy = ((j + 0.5) / GY) * H;
          const at = t + Math.hypot(cx - x, cy - y) / speed;
          end = Math.max(end, at);
          seeds.push({ x: cx, y: cy, r, at });
        }
      all = end + LIFE * 0.55;
    };

    const brush = () => Math.max(76, Math.min(W * 0.085, H * 0.24));

    const loop = (t: number) => {
      const k = MW / W;
      mc.globalCompositeOperation = "lighten";
      seeds = seeds.filter((s) => {
        const age = (performance.now() - s.at) / LIFE;
        if (age < 0) return true;
        const g = 1 - Math.pow(1 - Math.min(1, age), 3);
        const r = s.r * (0.35 + 0.85 * g) * k;
        const grad = mc.createRadialGradient(s.x * k, s.y * k, 0, s.x * k, s.y * k, r);
        grad.addColorStop(0, "#fff");
        grad.addColorStop(0.55, "#aaa");
        grad.addColorStop(1, "#000");
        mc.fillStyle = grad;
        mc.fillRect(s.x * k - r, s.y * k - r, r * 2, r * 2);
        return age < 1;
      });
      if (all && performance.now() > all) {
        // sweep up whatever scraps are still hanging
        mc.globalCompositeOperation = "lighter";
        mc.fillStyle = "#0c0c0c";
        mc.fillRect(0, 0, mask.width, mask.height);
        if (performance.now() > all + 560) {
          clear = true;
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          first.current.onClear();
          return;
        }
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mask);
      gl.uniform1f(uTime, (t / 1000) % 100);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(loop);
    };

    const lay = () => {
      cancelAnimationFrame(frame);
      draw();
      fresh();
      clear = false;
      first.current.onCover();
      if (seen) frame = requestAnimationFrame(loop);
    };

    /* ── what the section can ask for ── */
    api.current = {
      relight: (s, cx, cy) => {
        now = s;
        lay();
        const b = el.getBoundingClientRect();
        const x = cx - b.left;
        const y = Math.min(H, Math.max(0, cy - b.top));
        // long enough to read the word, then it goes
        seed(x, y, brush(), 260);
        window.setTimeout(() => !clear && !all && spread(x, y, 1.25), 420);
      },
      feed: (p) => {
        if (clear || all) return;
        // a long zigzag across the sheet, one seed every step
        while (fed < 26 && p * 26 > fed) {
          const u = fed / 25;
          seed(
            W * (0.06 + 0.88 * Math.abs(((u * 2.6 + 0.1) % 2) - 1)),
            H * (0.12 + 0.76 * u),
            brush()
          );
          fed++;
        }
        // scrolled through without touching it: let the rest go
        if (p >= 0.9) spread(W * 0.5, H * 0.5);
      },
      hint: () => {
        if (clear || count) return;
        for (let i = 0; i < 9; i++)
          seed(W * (0.66 + i * 0.028), H * (0.74 - i * 0.055), brush() * 0.62, i * 70);
      },
    };

    const touch = (e: PointerEvent) => {
      if (clear || all) return;
      const b = el.getBoundingClientRect();
      const x = e.clientX - b.left;
      const y = e.clientY - b.top;
      const r = brush();
      if (last.x < 0) last = { x, y };
      const d = Math.hypot(x - last.x, y - last.y);
      if (d < r * 0.22 && count) return;
      const n = Math.min(12, Math.ceil(d / (r * 0.5))) || 1;
      for (let i = 1; i <= n; i++)
        seed(
          last.x + ((x - last.x) * i) / n,
          last.y + ((y - last.y) * i) / n,
          r * (0.8 + Math.random() * 0.45)
        );
      last = { x, y };
    };
    const leave = () => {
      last = { x: -1, y: -1 };
    };
    el.addEventListener("pointermove", touch);
    el.addEventListener("pointerleave", leave);
    // one click and the whole sheet catches from there
    const strike = (e: MouseEvent) => {
      if (clear || all) return;
      const b = el.getBoundingClientRect();
      spread(e.clientX - b.left, e.clientY - b.top);
    };
    el.addEventListener("click", strike);

    // nothing burns, or costs anything, while it is off the screen
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      cancelAnimationFrame(frame);
      if (seen && !clear) frame = requestAnimationFrame(loop);
    });
    io.observe(el);

    // wait for the display face: canvas will not swap it in later
    let gone = false;
    Promise.race([
      document.fonts.load('700 100px "Clash Display"'),
      new Promise((r) => setTimeout(r, 1800)),
    ])
      .catch(() => undefined)
      .then(() => !gone && lay());

    let width = window.innerWidth;
    const resize = () => {
      // phones change height when the address bar moves; only a real
      // change of width is worth a new sheet
      if (clear || window.innerWidth === width) return;
      width = window.innerWidth;
      lay();
    };
    window.addEventListener("resize", resize);

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      el.removeEventListener("pointermove", touch);
      el.removeEventListener("click", strike);
      io.disconnect();
      el.removeEventListener("pointerleave", leave);
      api.current = null;
    };
  }, []);

  return <canvas ref={cv} className="lc-fire" aria-hidden />;
}
