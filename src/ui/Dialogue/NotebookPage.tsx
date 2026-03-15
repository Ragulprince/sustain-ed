import { useState } from "react";

interface NotebookPageProps {
  fact: string;
  onClose: () => void;
}

export function NotebookPage({ fact, onClose }: NotebookPageProps) {
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(onClose, 300);
  };

  return (
    <div
      id="notebook-page"
      className="fixed inset-0 z-40 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.5)" }}
      onClick={handleClose}
    >
      <div
        className="w-[420px] rounded-2xl p-6 relative"
        style={{
          background: "rgba(20, 30, 20, 0.92)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(34, 197, 94, 0.25)",
          boxShadow: "0 0 60px rgba(0, 255, 136, 0.1)",
          transform: isClosing ? "scale(0.9)" : "scale(1)",
          opacity: isClosing ? 0 : 1,
          transition: "all 0.3s ease",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-green-500/20">
          <span className="text-green-400 text-xs font-semibold tracking-widest uppercase">
            Learning Fact
          </span>
        </div>
        <p className="text-white/85 text-sm leading-relaxed mb-6">{fact}</p>
        <button
          onClick={handleClose}
          className="w-full py-2 rounded-lg text-sm font-medium tracking-wider uppercase transition-all hover:bg-green-600/30"
          style={{
            background: "rgba(34, 197, 94, 0.15)",
            border: "1px solid rgba(34, 197, 94, 0.3)",
            color: "#86efac",
          }}
        >
          Got it!
        </button>
      </div>
    </div>
  );
}
