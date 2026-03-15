import { useState, useEffect } from "react";

export interface DialogueLine {
  speaker: string;
  text: string;
  avatar?: string;
}

interface DialogueBoxProps {
  lines: DialogueLine[];
  onComplete: () => void;
}

export function DialogueBox({ lines, onComplete }: DialogueBoxProps) {
  const [currentLine, setCurrentLine] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  const line = lines[currentLine];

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
    }, 28);
    return () => clearInterval(interval);
  }, [currentLine, line.text]);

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

  return (
    <div
      id="dialogue-box"
      className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[600px] rounded-2xl p-5 cursor-pointer"
      style={{
        background: "rgba(0,0,0,0.80)",
        backdropFilter: "blur(16px)",
        border: "1px solid rgba(255,255,255,0.12)",
        boxShadow: "0 0 40px rgba(0,255,136,0.08)",
      }}
      onClick={advance}
    >
      <div className="flex gap-4 items-start">
        <div className="w-12 h-12 rounded-full bg-green-900 flex-shrink-0 overflow-hidden border-2 border-green-500/40 flex items-center justify-center">
          {line.avatar ? (
            <img src={line.avatar} className="w-full h-full object-cover" alt={line.speaker} />
          ) : (
            <span className="text-green-300 text-lg font-bold">
              {line.speaker[0]}
            </span>
          )}
        </div>
        <div className="flex-1">
          <p className="text-green-400 text-xs font-semibold tracking-widest uppercase mb-1">
            {line.speaker}
          </p>
          <p className="text-white/90 text-sm leading-relaxed">
            {displayedText}
            {isTyping && (
              <span className="inline-block w-0.5 h-4 bg-green-400 ml-0.5 animate-pulse" />
            )}
          </p>
        </div>
      </div>
      {!isTyping && (
        <div className="text-right mt-2">
          <span className="text-white/30 text-xs animate-bounce inline-block">
            CLICK TO CONTINUE
          </span>
        </div>
      )}
      <div className="flex justify-center gap-1.5 mt-3">
        {lines.map((_, i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full transition-colors"
            style={{
              backgroundColor:
                i === currentLine ? "#22c55e" : "rgba(255,255,255,0.2)",
            }}
          />
        ))}
      </div>
    </div>
  );
}
