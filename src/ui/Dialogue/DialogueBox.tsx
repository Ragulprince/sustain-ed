import { useState, useEffect } from "react";
import type { DialogueLine, DialogueMode } from "../../data/dialogue";

interface DialogueBoxProps {
  lines: DialogueLine[];
  onComplete: () => void;
}

const MODE_STYLES: Record<
  DialogueMode,
  {
    bg: string;
    border: string;
    shadow: string;
    speakerColor: string;
    textColor: string;
    indicator: string;
    avatarBg: string;
    avatarBorder: string;
  }
> = {
  speech: {
    bg: "rgba(0, 0, 0, 0.85)",
    border: "1px solid rgba(34, 197, 94, 0.25)",
    shadow: "0 0 40px rgba(0, 255, 136, 0.12)",
    speakerColor: "#4ade80",
    textColor: "rgba(255,255,255,0.92)",
    indicator: "SPEAKING",
    avatarBg: "#14532d",
    avatarBorder: "rgba(34, 197, 94, 0.5)",
  },
  thought: {
    bg: "rgba(15, 10, 35, 0.88)",
    border: "1px solid rgba(139, 92, 246, 0.25)",
    shadow: "0 0 40px rgba(139, 92, 246, 0.12)",
    speakerColor: "#a78bfa",
    textColor: "rgba(220, 210, 255, 0.88)",
    indicator: "THINKING",
    avatarBg: "#2e1065",
    avatarBorder: "rgba(139, 92, 246, 0.5)",
  },
  narration: {
    bg: "rgba(20, 15, 5, 0.9)",
    border: "1px solid rgba(250, 204, 21, 0.2)",
    shadow: "0 0 40px rgba(250, 204, 21, 0.08)",
    speakerColor: "#fcd34d",
    textColor: "rgba(255, 248, 220, 0.85)",
    indicator: "NARRATOR",
    avatarBg: "#422006",
    avatarBorder: "rgba(250, 204, 21, 0.4)",
  },
};

export function DialogueBox({ lines, onComplete }: DialogueBoxProps) {
  const [currentLine, setCurrentLine] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  const line = lines[currentLine];
  const style = MODE_STYLES[line.mode];

  // Typewriter speed varies by mode
  const typingSpeed = line.mode === "thought" ? 22 : line.mode === "narration" ? 32 : 26;

  useEffect(() => {
    setDisplayedText("");
    setIsTyping(true);
    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText(line.text.slice(0, i + 1));
      i++;
      if (i >= line.text.length) {
        clearInterval(interval);
        setIsTyping(false);
      }
    }, typingSpeed);
    return () => clearInterval(interval);
  }, [currentLine, line.text, typingSpeed]);

  const advance = () => {
    if (isTyping) {
      setDisplayedText(line.text);
      setIsTyping(false);
      return;
    }
    if (currentLine < lines.length - 1) {
      setCurrentLine((n) => n + 1);
    } else {
      onComplete();
    }
  };

  // Thought bubble decorations
  const isThought = line.mode === "thought";

  return (
    <div
      id="dialogue-box"
      className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[640px] cursor-pointer select-none"
      style={{ zIndex: 45 }}
      onClick={advance}
    >
      {/* Thought bubble dots (only for thoughts) */}
      {isThought && (
        <div className="flex justify-start ml-16 mb-1 gap-2">
          <div
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ background: "rgba(139, 92, 246, 0.4)" }}
          />
          <div
            className="w-3 h-3 rounded-full animate-pulse"
            style={{
              background: "rgba(139, 92, 246, 0.3)",
              animationDelay: "0.3s",
            }}
          />
        </div>
      )}

      {/* Main dialogue container */}
      <div
        className="rounded-2xl p-5 transition-all duration-300"
        style={{
          background: style.bg,
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: style.border,
          boxShadow: style.shadow,
          fontStyle: isThought ? "italic" : "normal",
        }}
      >
        {/* Mode indicator */}
        <div className="flex items-center gap-2 mb-3">
          <div
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ background: style.speakerColor }}
          />
          <span
            className="text-[10px] font-semibold tracking-[0.2em] uppercase"
            style={{ color: style.speakerColor, opacity: 0.7 }}
          >
            {style.indicator}
          </span>
        </div>

        <div className="flex gap-4 items-start">
          {/* Avatar */}
          <div
            className="w-14 h-14 rounded-full flex-shrink-0 overflow-hidden flex items-center justify-center"
            style={{
              background: style.avatarBg,
              border: `2px solid ${style.avatarBorder}`,
              boxShadow: `0 0 15px ${style.avatarBorder}`,
            }}
          >
            {line.avatar ? (
              <img
                src={line.avatar}
                className="w-full h-full object-cover"
                alt={line.speaker}
              />
            ) : (
              <span
                className="text-xl font-bold"
                style={{ color: style.speakerColor }}
              >
                {line.speaker === "Narrator" ? "N" : line.speaker[0]}
              </span>
            )}
          </div>

          {/* Text content */}
          <div className="flex-1 min-w-0">
            <p
              className="text-xs font-semibold tracking-widest uppercase mb-1.5"
              style={{ color: style.speakerColor }}
            >
              {line.speaker}
            </p>
            <p
              className="text-[15px] leading-relaxed"
              style={{ color: style.textColor }}
            >
              {isThought && '"'}
              {displayedText}
              {isThought && !isTyping && '"'}
              {isTyping && (
                <span
                  className="inline-block w-0.5 h-4 ml-0.5 animate-pulse"
                  style={{ background: style.speakerColor }}
                />
              )}
            </p>
          </div>
        </div>

        {/* Advance indicator */}
        {!isTyping && (
          <div className="text-right mt-3">
            <span
              className="text-xs animate-bounce inline-block"
              style={{ color: `${style.speakerColor}55` }}
            >
              {currentLine < lines.length - 1
                ? "CLICK TO CONTINUE ▶"
                : "CLICK TO CLOSE ✕"}
            </span>
          </div>
        )}

        {/* Progress bar */}
        <div className="mt-3 h-0.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${((currentLine + 1) / lines.length) * 100}%`,
              background: style.speakerColor,
              opacity: 0.5,
            }}
          />
        </div>
      </div>
    </div>
  );
}
