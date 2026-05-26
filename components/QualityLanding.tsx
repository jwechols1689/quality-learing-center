"use client";

import { useRouter } from "next/navigation";
import { playClick, playLessonStart } from "@/lib/sounds";

export default function QualityLanding() {
  const router = useRouter();

  function handleStart() {
    playLessonStart();
    setTimeout(() => router.push("/learn"), 200);
  }

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden"
      style={{ background: "#1a5c38" }}
    >
      {/* Background texture */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            #000 0px, #000 1px,
            transparent 1px, transparent 10px
          )`,
        }}
      />

      {/* Main sign panel */}
      <div
        className="relative z-10 flex flex-col items-center max-w-2xl w-full"
        style={{ gap: "0" }}
      >
        {/* House + tree logo */}
        <div className="text-6xl mb-2 select-none" style={{ lineHeight: 1 }}>
          🏠🌳
        </div>
        <div className="text-4xl -mt-2 mb-4 select-none">🌿🏡🌲</div>

        {/* "Quality" — gold, tilted, serif */}
        <div
          className="font-serif font-bold tracking-wide text-center select-none"
          style={{
            color: "#f5c518",
            fontSize: "clamp(3.5rem, 10vw, 6rem)",
            fontFamily: "Georgia, 'Times New Roman', serif",
            transform: "rotate(-2deg)",
            textShadow:
              "3px 3px 0px #b8860b, 0 0 20px rgba(245,197,24,0.4)",
            letterSpacing: "0.02em",
            lineHeight: 1,
          }}
        >
          Quality
        </div>

        {/* Green plaque: LEARING CENTER */}
        <div
          className="px-8 py-3 mt-1 mb-2 rounded"
          style={{
            background: "#2d7a4f",
            border: "4px solid #1a5c38",
            boxShadow: "inset 0 2px 8px rgba(0,0,0,0.3), 0 4px 12px rgba(0,0,0,0.4)",
          }}
        >
          <div
            className="font-bold text-white text-center tracking-widest select-none"
            style={{
              fontSize: "clamp(1.5rem, 5vw, 2.8rem)",
              fontFamily: "Arial Black, Arial, sans-serif",
              textShadow: "2px 2px 0px rgba(0,0,0,0.4)",
              letterSpacing: "0.15em",
            }}
          >
            LEARING CENTER
          </div>
        </div>

        {/* Phone number */}
        <div
          className="text-white font-mono text-lg mt-2 mb-1 opacity-90 select-none"
          style={{ letterSpacing: "0.1em" }}
        >
          📞 1-800-WE-LEARE
        </div>

        {/* Star rating */}
        <div
          className="text-center mt-2 mb-3 px-4 py-2 rounded-lg"
          style={{ background: "rgba(245,197,24,0.1)", border: "1px solid rgba(245,197,24,0.3)" }}
        >
          <div className="text-2xl select-none">⭐⭐⭐⭐⭐</div>
          <div
            className="text-sm mt-1 font-semibold"
            style={{ color: "#f5c518" }}
          >
            Rated #1 by Zero Government Agencies
          </div>
        </div>

        {/* Tagline */}
        <p
          className="text-center italic mt-2 mb-6 text-white opacity-80 text-lg px-4 max-w-md"
          style={{ fontFamily: "Georgia, serif" }}
        >
          &ldquo;Unlike other learing centers, we actually leare.&rdquo;
        </p>

        {/* CTA Button */}
        <button
          onClick={handleStart}
          className="relative group px-10 py-5 rounded-xl font-black text-2xl uppercase tracking-widest transition-all duration-150 active:scale-95 focus:outline-none focus:ring-4"
          style={{
            background: "linear-gradient(135deg, #f5c518 0%, #e8a020 100%)",
            color: "#1a5c38",
            boxShadow:
              "0 0 30px rgba(245,197,24,0.6), 0 8px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.3)",
            fontFamily: "Arial Black, Arial, sans-serif",
            border: "3px solid #b8860b",
          }}
          onMouseEnter={() => playClick()}
        >
          <span className="relative z-10">START LEARING →</span>
          {/* Glow pulse */}
          <div
            className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: "linear-gradient(135deg, #ffe066 0%, #f5c518 100%)",
              filter: "blur(8px)",
              zIndex: 0,
            }}
          />
        </button>

        {/* Subjects preview */}
        <div className="flex flex-wrap gap-2 justify-center mt-6 max-w-lg">
          {[
            "📖 Bible",
            "➕ Math",
            "📚 Reading",
            "🔬 Science",
            "🏛️ History",
            "✏️ Grammar",
            "🌍 Geography",
            "💭 Philosophy",
            "🧠 Logic",
          ].map((s) => (
            <span
              key={s}
              className="text-xs px-3 py-1 rounded-full font-semibold"
              style={{
                background: "rgba(45,122,79,0.7)",
                color: "#f5c518",
                border: "1px solid rgba(245,197,24,0.3)",
              }}
            >
              {s}
            </span>
          ))}
        </div>

        {/* Disclaimer footer */}
        <p
          className="text-center mt-8 text-xs opacity-40 text-white max-w-sm px-4"
        >
          No fraudulent claims were made in the making of this website.
          Our students are real children.
        </p>
      </div>
    </main>
  );
}
