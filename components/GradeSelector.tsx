"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { GRADE_ORDER, GRADE_LABELS, GRADE_COLORS, SUBJECTS_BY_GRADE } from "@/lib/curriculum";
import { playClick } from "@/lib/sounds";
import type { GradeLevel } from "@/lib/curriculum";

export default function GradeSelector() {
  const router = useRouter();
  const params = useSearchParams();
  const selectedGrade = params.get("grade") as GradeLevel | null;

  function selectGrade(grade: GradeLevel) {
    playClick();
    router.push(`/learn?grade=${grade}`);
  }

  return (
    <div className="min-h-screen px-4 py-8" style={{ background: "#1a5c38" }}>
      {/* Header */}
      <div className="text-center mb-8">
        <div
          className="font-bold text-white text-lg tracking-widest mb-1"
          style={{ fontFamily: "Arial Black, Arial, sans-serif" }}
        >
          QUALITY LEARING CENTER
        </div>
        <h1
          className="font-serif"
          style={{
            color: "#f5c518",
            fontSize: "clamp(1.8rem, 5vw, 2.8rem)",
            fontFamily: "Georgia, serif",
          }}
        >
          {selectedGrade ? "Choose a Subject" : "Choose Your Grade"}
        </h1>
        <p className="text-white opacity-70 mt-1">
          {selectedGrade
            ? `Grade: ${GRADE_LABELS[selectedGrade]}`
            : "Every grade, every subject — we actually leare."}
        </p>
      </div>

      {!selectedGrade ? (
        /* Grade grid */
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {GRADE_ORDER.map((grade) => {
            const color = GRADE_COLORS[grade];
            const subjectCount = SUBJECTS_BY_GRADE[grade].length;
            return (
              <button
                key={grade}
                onClick={() => selectGrade(grade)}
                className="flex flex-col items-center justify-center p-5 rounded-2xl font-bold transition-all duration-150 hover:scale-105 active:scale-95 focus:outline-none"
                style={{
                  background: "#2d7a4f",
                  border: `3px solid ${color}`,
                  boxShadow: `0 4px 16px rgba(0,0,0,0.3), 0 0 12px ${color}30`,
                }}
              >
                <div
                  className="text-3xl font-black mb-1"
                  style={{
                    color,
                    fontFamily: "Georgia, serif",
                    textShadow: `0 0 12px ${color}80`,
                  }}
                >
                  {grade === "prek"
                    ? "Pre-K"
                    : grade === "kindergarten"
                    ? "K"
                    : grade === "highschool"
                    ? "HS"
                    : grade.replace("th", "").replace("st", "").replace("nd", "").replace("rd", "") + "th".slice(0)}
                </div>
                <div
                  className="text-white text-sm font-semibold text-center"
                  style={{ fontFamily: "Arial, sans-serif" }}
                >
                  {GRADE_LABELS[grade]}
                </div>
                <div
                  className="text-xs mt-1 opacity-70"
                  style={{ color }}
                >
                  {subjectCount} subjects
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        /* Subject grid for selected grade */
        <SubjectGrid grade={selectedGrade} />
      )}
    </div>
  );
}

function SubjectGrid({ grade }: { grade: GradeLevel }) {
  const router = useRouter();
  const subjects = SUBJECTS_BY_GRADE[grade];

  function startLesson(subjectId: string) {
    playClick();
    router.push(`/lesson?grade=${grade}&subject=${subjectId}`);
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {subjects.map((subject) => (
          <button
            key={subject.id}
            onClick={() => startLesson(subject.id)}
            className="flex flex-col items-center justify-center p-6 rounded-2xl transition-all duration-150 hover:scale-105 active:scale-95 focus:outline-none"
            style={{
              background: "#2d7a4f",
              border: "3px solid rgba(245,197,24,0.5)",
              boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
            }}
          >
            <div className="text-4xl mb-2">{subject.emoji}</div>
            <div
              className="font-black text-white text-center text-lg"
              style={{ fontFamily: "Arial Black, Arial, sans-serif" }}
            >
              {subject.name}
            </div>
            <div className="text-xs text-white opacity-60 text-center mt-1">
              {subject.description}
            </div>
          </button>
        ))}
      </div>

      <div className="text-center mt-8">
        <button
          onClick={() => router.push("/learn")}
          className="text-white opacity-60 hover:opacity-100 underline transition-opacity"
        >
          ← Change Grade
        </button>
      </div>
    </div>
  );
}
