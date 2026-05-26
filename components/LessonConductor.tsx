"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { GRADE_LABELS, SUBJECTS_BY_GRADE, getGradeGroup } from "@/lib/curriculum";
import { burstConfetti } from "@/lib/confetti";
import { playCorrect, playWrong, playLessonEnd } from "@/lib/sounds";
import type { GradeLevel } from "@/lib/curriculum";

type CMD =
  | { type: "question"; text: string; choices: string[]; correct_index: number; concept: string }
  | { type: "catechism"; question: string; answer: string }
  | { type: "verse"; reference: string; text: string }
  | { type: "visual"; emoji: string; caption: string }
  | { type: "end_lesson"; summary: string; review_concepts: string[] };

type Message = {
  role: "tutor" | "student";
  text: string;
};

type WeaknessMap = Record<string, number>;

export default function LessonConductor() {
  const params = useSearchParams();
  const router = useRouter();
  const grade = (params.get("grade") ?? "3rd") as GradeLevel;
  const subjectId = params.get("subject") ?? "math";

  const subjects = SUBJECTS_BY_GRADE[grade] ?? [];
  const subject = subjects.find((s) => s.id === subjectId);

  const [messages, setMessages] = useState<Message[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [streamBuffer, setStreamBuffer] = useState("");
  const [pendingCMD, setPendingCMD] = useState<CMD | null>(null);
  const [answeredCorrect, setAnsweredCorrect] = useState<boolean | null>(null);
  const [lessonEnded, setLessonEnded] = useState(false);
  const [endSummary, setEndSummary] = useState<{ summary: string; review: string[] } | null>(null);
  const [weaknessMap, setWeaknessMap] = useState<WeaknessMap>({});
  const [turnNumber, setTurnNumber] = useState(0);
  const [progress, setProgress] = useState(0);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [listening, setListening] = useState(false);
  const [showCatechism, setShowCatechism] = useState<{ question: string; answer: string } | null>(null);
  const [showVerse, setShowVerse] = useState<{ reference: string; text: string } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const abortRef = useRef<AbortController | null>(null);

  const gradeGroup = getGradeGroup(grade);
  const isYoung = gradeGroup === "early";

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamBuffer, pendingCMD]);

  // TTS
  const speak = useCallback((text: string) => {
    if (!ttsEnabled || typeof window === "undefined") return;
    const clean = text.replace(/\[CMD:.*?\]/gs, "").trim();
    if (!clean) return;
    const utt = new SpeechSynthesisUtterance(clean);
    utt.rate = isYoung ? 0.85 : 1.0;
    utt.pitch = isYoung ? 1.2 : 1.0;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utt);
  }, [ttsEnabled, isYoung]);

  // Start lesson on mount
  useEffect(() => {
    sendTurn("", 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function sendTurn(studentResponse: string, turn: number) {
    if (streaming) return;
    setStreaming(true);
    setStreamBuffer("");
    setPendingCMD(null);
    setAnsweredCorrect(null);

    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    try {
      const res = await fetch("/api/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade,
          subject: subjectId,
          subjectName: subject?.name ?? subjectId,
          turn_number: turn,
          student_response: studentResponse,
          weakness_map: weaknessMap,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
        }),
        signal: abortRef.current.signal,
      });

      if (!res.ok || !res.body) {
        setStreamBuffer("Professor Q is preparing your lesson... (API key may be missing)");
        setStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";
      let cmdBuffer = "";
      let inCmd = false;
      let displayText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        for (const line of chunk.split("\n")) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6).trim();
            if (data === "[DONE]") break;
            try {
              const parsed = JSON.parse(data);
              const token = parsed.text ?? "";
              fullText += token;

              // Detect [CMD: ... ]
              for (const ch of token) {
                if (ch === "[" && !inCmd) {
                  inCmd = true;
                  cmdBuffer = "[";
                } else if (inCmd) {
                  cmdBuffer += ch;
                  if (ch === "]") {
                    inCmd = false;
                    // Try to parse CMD
                    const match = cmdBuffer.match(/^\[CMD:(.*)\]$/s);
                    if (match) {
                      try {
                        const cmd: CMD = JSON.parse(match[1]);
                        setPendingCMD(cmd);

                        if (cmd.type === "catechism") {
                          setShowCatechism({ question: cmd.question, answer: cmd.answer });
                        } else if (cmd.type === "verse") {
                          setShowVerse({ reference: cmd.reference, text: cmd.text });
                        } else if (cmd.type === "end_lesson") {
                          setLessonEnded(true);
                          setEndSummary({ summary: cmd.summary, review: cmd.review_concepts });
                          playLessonEnd();
                          burstConfetti();
                        }
                      } catch { /* ignore parse errors */ }
                    }
                    cmdBuffer = "";
                  }
                } else {
                  displayText += ch;
                  setStreamBuffer(displayText);
                }
              }
            } catch { /* skip */ }
          }
        }
      }

      // Finalize message
      const cleanText = displayText.trim();
      if (cleanText) {
        setMessages((prev) => [...prev, { role: "tutor", text: cleanText }]);
        speak(cleanText);
      }
      setStreamBuffer("");
      setTurnNumber(turn + 1);
      // Advance progress bar (assume ~8 turns per lesson)
      setProgress(Math.min(((turn + 1) / 8) * 100, 95));
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setStreamBuffer("Connection error. Professor Q will be right back.");
      }
    } finally {
      setStreaming(false);
    }
  }

  function handleChoice(choice: string, idx: number) {
    if (!pendingCMD || pendingCMD.type !== "question") return;
    const correct = idx === pendingCMD.correct_index;
    setAnsweredCorrect(correct);

    if (correct) {
      playCorrect();
      burstConfetti();
    } else {
      playWrong();
      // Track weakness
      const concept = pendingCMD.concept;
      setWeaknessMap((prev) => ({ ...prev, [concept]: (prev[concept] ?? 0) + 1 }));
    }

    const responseText = correct
      ? `✓ ${choice}`
      : `I chose "${choice}" but that was wrong.`;

    setMessages((prev) => [...prev, { role: "student", text: responseText }]);

    setTimeout(() => {
      setPendingCMD(null);
      sendTurn(responseText, turnNumber);
    }, 1200);
  }

  function handleTextResponse(text: string) {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { role: "student", text }]);
    sendTurn(text, turnNumber);
  }

  function toggleVoice() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    recognitionRef.current = rec;
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      handleTextResponse(transcript);
    };
    rec.onend = () => setListening(false);
    rec.start();
    setListening(true);
    setVoiceEnabled(true);
  }

  // Lesson ended screen
  if (lessonEnded && endSummary) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-4 py-8 text-center"
        style={{ background: "#1a5c38" }}
      >
        <div className="text-6xl mb-4">🎉</div>
        <div
          className="font-serif font-bold mb-2"
          style={{ color: "#f5c518", fontSize: "2rem", fontFamily: "Georgia, serif" }}
        >
          Lesson Complete!
        </div>
        <p className="text-white text-lg mb-6 max-w-md opacity-90">{endSummary.summary}</p>

        {endSummary.review.length > 0 && (
          <div
            className="mb-6 p-4 rounded-xl max-w-md w-full text-left"
            style={{ background: "#2d7a4f", border: "2px solid rgba(245,197,24,0.4)" }}
          >
            <div style={{ color: "#f5c518" }} className="font-bold mb-2">
              What We Leared Today:
            </div>
            <ul className="text-white space-y-1">
              {endSummary.review.map((c, i) => (
                <li key={i} className="flex gap-2">
                  <span style={{ color: "#f5c518" }}>✓</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-3 flex-wrap justify-center">
          <button
            onClick={() => router.push("/learn")}
            className="px-6 py-3 rounded-xl font-bold text-lg transition-all hover:scale-105 active:scale-95"
            style={{ background: "#f5c518", color: "#1a5c38" }}
          >
            More Learing →
          </button>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 rounded-xl font-bold text-lg transition-all hover:scale-105 active:scale-95 text-white"
            style={{ background: "#2d7a4f", border: "2px solid rgba(245,197,24,0.4)" }}
          >
            Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#1a5c38" }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 sticky top-0 z-20"
        style={{ background: "#2d7a4f", borderBottom: "3px solid rgba(245,197,24,0.4)" }}
      >
        <button
          onClick={() => router.push("/learn")}
          className="text-white opacity-60 hover:opacity-100 transition-opacity text-sm"
        >
          ← Back
        </button>
        <div className="text-center">
          <div
            className="font-serif font-bold"
            style={{ color: "#f5c518", fontFamily: "Georgia, serif" }}
          >
            Professor Q
          </div>
          <div className="text-white text-xs opacity-70">
            {GRADE_LABELS[grade]} · {subject?.emoji} {subject?.name}
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <button
            onClick={() => setTtsEnabled((v) => !v)}
            className="text-lg opacity-60 hover:opacity-100 transition-opacity"
            title={ttsEnabled ? "Mute tutor" : "Unmute tutor"}
          >
            {ttsEnabled ? "🔊" : "🔇"}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full" style={{ background: "rgba(45,122,79,0.5)" }}>
        <div
          className="h-full transition-all duration-500"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, #f5c518, #e8a020)",
          }}
        />
      </div>

      {/* Messages area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-32"
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "tutor" ? "justify-start" : "justify-end"}`}
          >
            {msg.role === "tutor" && (
              <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mr-2 text-sm"
                style={{ background: "#f5c518", color: "#1a5c38", fontWeight: "bold" }}>
                Q
              </div>
            )}
            <div
              className="max-w-sm rounded-2xl px-4 py-3 text-sm"
              style={{
                background: msg.role === "tutor" ? "#2d7a4f" : "rgba(245,197,24,0.15)",
                color: "white",
                border:
                  msg.role === "tutor"
                    ? "1px solid rgba(255,255,255,0.1)"
                    : "1px solid rgba(245,197,24,0.4)",
                borderRadius:
                  msg.role === "tutor"
                    ? "4px 18px 18px 18px"
                    : "18px 4px 18px 18px",
              }}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {/* Streaming text */}
        {streamBuffer && (
          <div className="flex justify-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mr-2 text-sm"
              style={{ background: "#f5c518", color: "#1a5c38", fontWeight: "bold" }}>
              Q
            </div>
            <div
              className="max-w-sm rounded-2xl px-4 py-3 text-sm"
              style={{
                background: "#2d7a4f",
                color: "white",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "4px 18px 18px 18px",
              }}
            >
              {streamBuffer}
              <span className="inline-block w-1.5 h-4 ml-1 animate-pulse" style={{ background: "#f5c518", verticalAlign: "middle" }} />
            </div>
          </div>
        )}

        {/* Typing indicator */}
        {streaming && !streamBuffer && (
          <div className="flex justify-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mr-2 text-sm"
              style={{ background: "#f5c518", color: "#1a5c38", fontWeight: "bold" }}>
              Q
            </div>
            <div
              className="px-4 py-3 rounded-2xl flex gap-1 items-center"
              style={{ background: "#2d7a4f", borderRadius: "4px 18px 18px 18px" }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full animate-bounce"
                  style={{
                    background: "#f5c518",
                    animationDelay: `${i * 0.15}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Catechism card */}
        {showCatechism && (
          <CatechismCard
            question={showCatechism.question}
            answer={showCatechism.answer}
            onDismiss={() => setShowCatechism(null)}
          />
        )}

        {/* Verse card */}
        {showVerse && (
          <VerseCard
            reference={showVerse.reference}
            text={showVerse.text}
            onDismiss={() => setShowVerse(null)}
          />
        )}

        {/* Question choices */}
        {pendingCMD?.type === "question" && !streaming && (
          <QuestionCard
            question={pendingCMD}
            answeredCorrect={answeredCorrect}
            onChoice={handleChoice}
          />
        )}
      </div>

      {/* Input bar */}
      {!streaming && !pendingCMD && !lessonEnded && (
        <InputBar
          onSend={handleTextResponse}
          onVoice={toggleVoice}
          listening={listening}
          voiceAvailable={typeof window !== "undefined" && !!(
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
          )}
          isYoung={isYoung}
        />
      )}
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────────

function QuestionCard({
  question,
  answeredCorrect,
  onChoice,
}: {
  question: Extract<CMD, { type: "question" }>;
  answeredCorrect: boolean | null;
  onChoice: (choice: string, idx: number) => void;
}) {
  return (
    <div
      className="mx-auto max-w-sm w-full rounded-2xl p-4 mt-2"
      style={{
        background: "#2d7a4f",
        border: "2px solid rgba(245,197,24,0.5)",
        boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
      }}
    >
      <div className="text-white font-semibold text-sm mb-3 text-center">
        {question.text}
      </div>
      <div className="grid grid-cols-1 gap-2">
        {question.choices.map((choice, i) => {
          const isCorrect = i === question.correct_index;
          let bg = "#1a5c38";
          let border = "rgba(255,255,255,0.2)";
          if (answeredCorrect !== null) {
            if (isCorrect) {
              bg = "rgba(74,222,128,0.25)";
              border = "#4ade80";
            } else {
              bg = "rgba(239,68,68,0.1)";
            }
          }
          return (
            <button
              key={i}
              onClick={() => answeredCorrect === null && onChoice(choice, i)}
              disabled={answeredCorrect !== null}
              className="px-4 py-2 rounded-xl text-white text-sm font-medium text-left transition-all hover:brightness-110 active:scale-98 disabled:cursor-default"
              style={{ background: bg, border: `2px solid ${border}` }}
            >
              <span style={{ color: "#f5c518", marginRight: "8px" }}>{String.fromCharCode(65 + i)}.</span>
              {choice}
            </button>
          );
        })}
      </div>
      {answeredCorrect !== null && (
        <div
          className="text-center mt-3 font-bold text-sm"
          style={{ color: answeredCorrect ? "#4ade80" : "#f87171" }}
        >
          {answeredCorrect ? "🌟 Correct! Well done!" : "Not quite — let's keep going!"}
        </div>
      )}
    </div>
  );
}

function CatechismCard({
  question,
  answer,
  onDismiss,
}: {
  question: string;
  answer: string;
  onDismiss: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  return (
    <div
      className="mx-auto max-w-sm w-full rounded-2xl p-4 mt-2"
      style={{
        background: "#1a3a50",
        border: "2px solid rgba(245,197,24,0.6)",
      }}
    >
      <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#f5c518" }}>
        📜 Catechism
      </div>
      <div className="text-white text-sm font-semibold mb-3">{question}</div>
      {!revealed ? (
        <button
          onClick={() => setRevealed(true)}
          className="w-full px-4 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105 active:scale-95"
          style={{ background: "#f5c518", color: "#1a5c38" }}
        >
          Show Answer
        </button>
      ) : (
        <>
          <div className="text-white text-sm italic opacity-90 mb-3">{answer}</div>
          <button
            onClick={onDismiss}
            className="text-xs opacity-50 hover:opacity-80 text-white underline"
          >
            Got it →
          </button>
        </>
      )}
    </div>
  );
}

function VerseCard({
  reference,
  text,
  onDismiss,
}: {
  reference: string;
  text: string;
  onDismiss: () => void;
}) {
  return (
    <div
      className="mx-auto max-w-sm w-full rounded-2xl p-4 mt-2"
      style={{
        background: "rgba(26,50,40,0.9)",
        border: "2px solid rgba(245,197,24,0.5)",
      }}
    >
      <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#f5c518" }}>
        📖 Scripture
      </div>
      <p className="text-white text-sm italic mb-2 leading-relaxed">&ldquo;{text}&rdquo;</p>
      <div className="text-right">
        <span className="text-xs font-semibold" style={{ color: "#f5c518" }}>
          — {reference}
        </span>
      </div>
      <button
        onClick={onDismiss}
        className="text-xs opacity-50 hover:opacity-80 text-white underline mt-2 block"
      >
        Continue →
      </button>
    </div>
  );
}

function InputBar({
  onSend,
  onVoice,
  listening,
  voiceAvailable,
  isYoung,
}: {
  onSend: (text: string) => void;
  onVoice: () => void;
  listening: boolean;
  voiceAvailable: boolean;
  isYoung: boolean;
}) {
  const [input, setInput] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    onSend(input.trim());
    setInput("");
  }

  return (
    <div
      className="fixed bottom-0 left-0 right-0 px-4 py-3 z-20"
      style={{
        background: "#2d7a4f",
        borderTop: "3px solid rgba(245,197,24,0.4)",
        backdropFilter: "blur(8px)",
      }}
    >
      <form onSubmit={handleSubmit} className="flex gap-2 max-w-xl mx-auto">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isYoung ? "Type your answer..." : "Answer or ask a question..."}
          className="flex-1 px-4 py-2 rounded-xl text-white placeholder-white/50 outline-none focus:ring-2 text-sm"
          style={{
            background: "#1a5c38",
            border: "2px solid rgba(245,197,24,0.3)",
          }}
        />
        {voiceAvailable && (
          <button
            type="button"
            onClick={onVoice}
            className="px-3 py-2 rounded-xl transition-all hover:scale-105 active:scale-95 text-lg"
            style={{
              background: listening ? "#ef4444" : "#1a5c38",
              border: "2px solid rgba(245,197,24,0.3)",
            }}
            title="Voice input"
          >
            {listening ? "⏹" : "🎤"}
          </button>
        )}
        <button
          type="submit"
          disabled={!input.trim()}
          className="px-4 py-2 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
          style={{ background: "#f5c518", color: "#1a5c38" }}
        >
          Send
        </button>
      </form>
    </div>
  );
}
