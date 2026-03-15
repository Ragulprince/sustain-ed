import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export function IntroOverlay({ onComplete }: { onComplete: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({ onComplete });

    tl
      .set(overlayRef.current, { opacity: 1, backgroundColor: "#000" })
      .to(".intro-text-year", { opacity: 1, y: 0, duration: 1.5, delay: 0.5 })
      .to(".intro-text-year", { opacity: 0, duration: 1, delay: 1.5 })
      .to(".intro-bg-green", { opacity: 1, duration: 2 })
      .to(".intro-bg-green", { opacity: 0, duration: 1.5, delay: 2 })
      .to(".intro-bg-grey", { opacity: 1, duration: 2 })
      .to(".intro-title", { opacity: 1, y: 0, duration: 1.5 })
      .to(".intro-subtitle", { opacity: 1, duration: 1, delay: 0.5 })
      .to(".intro-press", {
        opacity: 1,
        duration: 0.5,
        delay: 1,
        repeat: -1,
        yoyo: true,
        repeatDelay: 0.8,
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ fontFamily: "'Cinzel', serif" }}
      onClick={onComplete}
    >
      {/* Green street background */}
      <div
        className="intro-bg-green absolute inset-0 opacity-0"
        style={{
          background: "linear-gradient(135deg, #1a4a2a 0%, #2d6b3f 40%, #87CEEB 100%)",
          filter: "saturate(1.3)",
        }}
      />
      {/* Grey street background */}
      <div
        className="intro-bg-grey absolute inset-0 opacity-0"
        style={{
          background: "linear-gradient(135deg, #3a3a3a 0%, #5a5040 40%, #8a7a5a 100%)",
          filter: "saturate(0.2) brightness(0.7)",
        }}
      />

      <p
        className="intro-text-year absolute text-white text-xl tracking-widest opacity-0"
        style={{ transform: "translateY(20px)" }}
      >
        MILLBROOK — FIVE YEARS AGO
      </p>

      <h1
        className="intro-title relative text-white text-6xl font-bold opacity-0 text-center"
        style={{
          transform: "translateY(30px)",
          textShadow: "0 0 40px #00ff88",
        }}
      >
        THE LAST GREEN STREET
      </h1>

      <p className="intro-subtitle relative text-green-300 text-lg mt-4 opacity-0 tracking-widest">
        A SUSTAIN-ED STORY
      </p>

      <p className="intro-press relative text-white/60 text-sm mt-16 opacity-0">
        CLICK ANYWHERE TO BEGIN
      </p>
    </div>
  );
}
