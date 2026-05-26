import { Suspense } from "react";
import LessonConductor from "@/components/LessonConductor";

export default function LessonPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ background: "#1a5c38" }}
        >
          <div className="text-center">
            <div className="text-5xl mb-4 animate-bounce">🏫</div>
            <div
              className="font-serif text-2xl animate-pulse"
              style={{ color: "#f5c518", fontFamily: "Georgia, serif" }}
            >
              Professor Q is preparing...
            </div>
          </div>
        </div>
      }
    >
      <LessonConductor />
    </Suspense>
  );
}
