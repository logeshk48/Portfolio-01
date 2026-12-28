"use client";

import { useEffect, useRef } from "react";

/**
 * The light behind the stack panels.
 *
 * One field of moving light runs behind all six panels. Closed panels
 * see it through ribbed glass, which bends it into vertical slivers;
 * the open one is clear. The canvas reads the open panel's real
 * position every frame, so the clear window slides and stretches with
 * the CSS transition instead of being timed to match it.
 *
 * It is a single fragment shader drawn at reduced resolution, it only
 * runs while the section is on screen, and if WebGL is missing the
 * panels simply keep their CSS gradient.
 */

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;

uniform vec2 uRes;
uniform vec4 uOpen;    // open panel: left, top, right, bottom (px)
uniform vec2 uMouse;   // px, eased
uniform float uTime;
uniform float uHue;    // 0 ice .. 1 violet, eased
uniform float uRib;    // rib width in px
uniform float uTop;    // where the panels start (px)

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);

  // 1 inside the open panel, 0 outside, with a soft edge
  vec2 e = vec2(3.0);
  vec2 inA = smoothstep(uOpen.xy - e, uOpen.xy + e, px);
  vec2 inB = 1.0 - smoothstep(uOpen.zw - e, uOpen.zw + e, px);
  float open = inA.x * inA.y * inB.x * inB.y;
  float glass = (1.0 - open) * smoothstep(uTop - 1.0, uTop + 1.0, px.y);

  // each rib is a lens: position inside it decides how far it bends
  float r = fract(px.x / uRib) - 0.5;
  vec2 q = px;
  q.x += r * abs(r) * uRib * 26.0 * glass;

  vec2 uv = q / uRes.y;
  float t = uTime * 0.07;

  vec2 w = vec2(fbm(uv * 1.5 + t), fbm(uv * 1.5 - t + 9.2));
  float n = fbm(uv * 1.7 + w * 2.1 + vec2(t * 1.4, -t));
  float band = smoothstep(0.26, 0.70, n);
  float core = smoothstep(0.50, 0.76, n);

  vec3 base = vec3(0.039, 0.039, 0.094);
  vec3 deep = vec3(0.105, 0.075, 0.33);
  vec3 violet = vec3(0.486, 0.361, 1.0);
  vec3 ice = vec3(0.388, 0.910, 1.0);

  vec3 hot = mix(ice, violet, uHue);
  vec3 cool = mix(violet, vec3(0.30, 0.42, 1.0), uHue);

  vec3 col = base;
  col = mix(col, deep, max(band * 0.95, glass * 0.34));
  col = mix(col, cool, band * band * 0.42);
  col = mix(col, hot, core * 0.62);

  // the pointer carries a lamp
  float d = length((q - uMouse) / uRes.y);
  col += hot * 0.20 * exp(-d * d * 14.0);

  // rib edges catch the light, valleys fall into shade
  col *= 1.0 - glass * 0.42 * smoothstep(0.1, 0.5, abs(r));
  col += glass * (0.035 + band * 0.11) * smoothstep(0.38, 0.5, r) * hot;

  // quiet above the panels so the title stays readable, and dark
  // toward the floor where the labels sit
  col = mix(base, col, smoothstep(0.0, uTop * 1.15, px.y) * 0.9 + 0.1);
  float h = clamp((px.y - uTop) / max(1.0, uRes.y - uTop), 0.0, 1.0);
  col = mix(col, base, 0.5 * smoothstep(0.5, 1.0, h));

  // the open panel carries text on its left
  float lx = clamp((px.x - uOpen.x) / max(1.0, uOpen.z - uOpen.x), 0.0, 1.0);
  col = mix(col, base, open * (0.78 - 0.62 * smoothstep(0.15, 0.95, lx)));

  // dither, or the dark gradients band
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

/** drawn at this fraction of CSS pixels; the field is soft anyway */
const SCALE = 0.75;

export default function GlassField({ hue }: { hue: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const target = useRef(hue);

  useEffect(() => {
    target.current = hue;
  }, [hue]);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("uRes");
    const uOpen = u("uOpen");
    const uMouse = u("uMouse");
    const uTime = u("uTime");
    const uHue = u("uHue");
    const uRib = u("uRib");
    const uTop = u("uTop");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let eased = target.current;
    let frame = 0;
    let clock = 40;
    let last = 0;

    const draw = (now: number) => {
      const box = host.getBoundingClientRect();
      const w = Math.max(1, Math.round(box.width * SCALE));
      const h = Math.max(1, Math.round(box.height * SCALE));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }

      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!still) clock += dt;

      eased += (target.current - eased) * (still ? 1 : 0.05);
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;

      const panels = host.querySelector(".panels")?.getBoundingClientRect();
      const on = host
        .querySelector('.panel[data-on="true"]')
        ?.getBoundingClientRect();

      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, clock);
      gl.uniform1f(uHue, eased);
      gl.uniform1f(uRib, 26 * SCALE);
      gl.uniform2f(uMouse, mouse.x * SCALE, mouse.y * SCALE);
      gl.uniform1f(uTop, ((panels?.top ?? box.top) - box.top) * SCALE);
      gl.uniform4f(
        uOpen,
        ((on?.left ?? 0) - box.left) * SCALE,
        ((on?.top ?? 0) - box.top) * SCALE,
        ((on?.right ?? 0) - box.left) * SCALE,
        ((on?.bottom ?? 0) - box.top) * SCALE
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.live = "true";
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      mouse.tx = e.clientX - box.left;
      mouse.ty = e.clientY - box.top;
    };
    host.addEventListener("pointermove", onMove, { passive: true });

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (e.isIntersecting) frame = requestAnimationFrame(loop);
    });
    io.observe(host);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="glass-field" aria-hidden />;
}
