"use client";

// Visual keyboard hint for young learners
const ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

interface Props {
  highlight?: string[];
  onKeyPress?: (key: string) => void;
  size?: "sm" | "md";
}

export default function KeyboardDisplay({ highlight = [], onKeyPress, size = "sm" }: Props) {
  const keySize = size === "sm" ? "w-6 h-6 text-xs" : "w-8 h-8 text-sm";

  return (
    <div className="flex flex-col items-center gap-1 p-3 rounded-xl" style={{ background: "#1a5c38" }}>
      {ROWS.map((row, i) => (
        <div key={i} className="flex gap-1">
          {row.map((key) => {
            const isHighlighted = highlight.includes(key.toLowerCase()) || highlight.includes(key);
            return (
              <button
                key={key}
                onClick={() => onKeyPress?.(key)}
                className={`${keySize} rounded font-bold flex items-center justify-center transition-all duration-100 ${
                  onKeyPress ? "cursor-pointer hover:scale-110 active:scale-95" : "cursor-default"
                }`}
                style={{
                  background: isHighlighted
                    ? "#f5c518"
                    : "rgba(45,122,79,0.8)",
                  color: isHighlighted ? "#1a5c38" : "white",
                  border: isHighlighted
                    ? "2px solid #b8860b"
                    : "1px solid rgba(255,255,255,0.2)",
                  boxShadow: isHighlighted
                    ? "0 0 8px rgba(245,197,24,0.6)"
                    : "none",
                }}
              >
                {key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
