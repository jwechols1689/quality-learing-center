import { Suspense } from "react";
import GradeSelector from "@/components/GradeSelector";

export default function LearnPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ background: "#1a5c38" }}
        >
          <div
            className="font-serif text-2xl animate-pulse"
            style={{ color: "#f5c518", fontFamily: "Georgia, serif" }}
          >
            Loading Quality Learing...
          </div>
        </div>
      }
    >
      <GradeSelector />
    </Suspense>
  );
}
