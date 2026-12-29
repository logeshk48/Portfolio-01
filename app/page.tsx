import Hero from "@/components/hero/Hero";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import LetsCook from "@/components/sections/LetsCook";
import Player from "@/components/sections/Player";
import Stack from "@/components/sections/Stack";
import Work from "@/components/sections/Work";
import Footer from "@/components/ui/Footer";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Stack />
        <Player />
        <Work />
        <About />
        <LetsCook />
        <Contact />
      </main>
      <Footer />
    </>
  );
}