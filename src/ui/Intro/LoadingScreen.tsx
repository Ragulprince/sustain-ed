import { useEffect, useState } from "react";

export function LoadingScreen({ onLoaded }: { onLoaded: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        const next = p + Math.random() * 15 + 5;
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(onLoaded, 500);
          return 100;
        }
        return next;
      });
    }, 200);
    return () => clearInterval(interval);
  }, [onLoaded]);

  return (
    <div
      id="loading-screen"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8"
      style={{
        background: "linear-gradient(180deg, #0a0f0a 0%, #0d1a0d 100%)",
        fontFamily: "'Outfit', sans-serif",
      }}
    >
      <h1
        className="text-5xl font-bold tracking-wider"
        style={{
          color: "#86efac",
          textShadow: "0 0 30px rgba(0, 255, 136, 0.3)",
        }}
      >
        SUSTAIN-ED
      </h1>

      <p className="text-white/40 text-sm tracking-widest uppercase">
        The Last Green Street
      </p>

      <div className="w-64">
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, #22c55e, #86efac)",
            }}
          />
        </div>
        <p className="text-center text-white/30 text-xs mt-2 font-mono">
          {Math.floor(progress)}%
        </p>
      </div>

      <p className="text-white/20 text-xs mt-8">
        Built for Build for Better · Team Mindforge
      </p>
    </div>
  );
}
