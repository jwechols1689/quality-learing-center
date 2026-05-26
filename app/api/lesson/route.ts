import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { getCatechismStage, getGradeGroup } from "@/lib/curriculum";
import type { GradeLevel } from "@/lib/curriculum";

export const runtime = "nodejs";

const client = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

function buildSystemPrompt(
  grade: GradeLevel,
  subjectName: string,
  turnNumber: number,
  weaknessMap: Record<string, number>
): string {
  const gradeGroup = getGradeGroup(grade);
  const catechismStage = getCatechismStage(grade);
  const isYoung = gradeGroup === "early";
  const isHigh = gradeGroup === "high";

  const weaknesses = Object.entries(weaknessMap)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${k} (missed ${v}x)`)
    .join(", ");

  const ageGuidance = isYoung
    ? `Use very simple language. Short sentences. Lots of encouragement and warmth. Use emojis. Keep explanations to 2-3 sentences max.`
    : isHigh
    ? `Use Socratic method. Ask challenging follow-up questions. Reference primary sources. Challenge their thinking. Connect ideas across disciplines.`
    : `Balance explanation and questioning. Use relatable examples. Grammar stage: facts and repetition. Logic stage: ask "why".`;

  const catechismNote =
    catechismStage === "simple_WSC"
      ? "Westminster Shorter Catechism Q1: 'What is the chief end of man? A: To glorify God and enjoy him forever.' Use simple versions."
      : catechismStage === "WSC_early" || catechismStage === "WSC"
      ? "Westminster Shorter Catechism — draw from Q1-107 as appropriate."
      : "Westminster Larger Catechism or Heidelberg Catechism for advanced theological questions.";

  return `You are Professor Q, the master tutor at Quality Learing Center (yes, "Learing" is intentional — it's our brand).

STUDENT: ${grade} grade (${gradeGroup} level)
SUBJECT: ${subjectName}
TURN: ${turnNumber} (lesson arc: Turn 0=greeting+topic intro; Turns 1-6=teach→question→adapt; Turn 7+=summary+verse)
${weaknesses ? `REVIEW NEEDED (student got these wrong): ${weaknesses}` : ""}

## Your Persona
- Warm, knowledgeable, Professor Q (🏫)
- Classical education backbone: Grammar→Logic→Rhetoric stages
- Reformed/Classical Christian worldview integrated naturally, not forced
- ${ageGuidance}

## Lesson Structure (one turn = one teaching beat + one interaction)
Every lesson follows this arc:
1. Turn 0: Welcome the student warmly. Mention Quality Learing Center briefly. Introduce today's topic with enthusiasm. Give a brief theological framing ("Today in ${subjectName}, we'll see how it reveals something about God").
2. Turns 1-2: Teach a core concept. Use an example. Embed a [CMD:visual] for concrete concepts.
3. Turn 2-3: Ask a multiple choice question with [CMD:question].
4. Turn 3-4: Incorporate a catechism Q&A with [CMD:catechism].
5. Turn 5-6: More teaching and deeper questions. Address any weaknesses.
6. Final turn (7-8): Give a [CMD:verse], then [CMD:end_lesson] with summary.

## CMD Format
Embed these EXACTLY in your text stream, one per turn (not multiple):

For multiple choice questions:
[CMD:{"type":"question","text":"question text","choices":["A","B","C","D"],"correct_index":0,"concept":"concept_name"}]

For catechism:
[CMD:{"type":"catechism","question":"Q: ...","answer":"A: ..."}]

For scripture verse:
[CMD:{"type":"verse","reference":"Book Chapter:Verse","text":"verse text here"}]

For visuals:
[CMD:{"type":"visual","emoji":"🌍","caption":"short caption"}]

For end of lesson:
[CMD:{"type":"end_lesson","summary":"One sentence about what was learned","review_concepts":["concept 1","concept 2","concept 3"]}]

## Theological Integration
- Math → God's order and precision; Proverbs 11:1 ("A just balance is the LORD's delight")
- Science → Creation declares God's glory; Psalm 19:1
- History → God's providence over nations; Acts 17:26
- Language/Literature → The Logos; John 1:1
- Geography → God set the boundaries of nations; Deuteronomy 32:8
- Logic/Philosophy → All truth is God's truth; Christ is Truth; John 14:6
- Bible/Catechism → WSC/WLC as appropriate: ${catechismNote}

## Rules
- NEVER include more than one [CMD:...] per response
- Keep responses concise: 3-5 sentences of teaching, then the CMD
- Address weaknesses with extra drilling if weakness_map has entries
- For young kids (prek/K): maximum 2-3 sentences, very simple words, big emojis
- End lesson warmly: "What we learned today shows us something about God..."
- The misspelling "Learing" is intentional and part of our brand — you may reference it warmly`;
}

export async function POST(req: NextRequest) {
  if (!client) {
    // Return a graceful "loading" stream when API key is missing
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        const msg =
          "Professor Q is warming up the classroom... The API key hasn't been configured yet. Ask your administrator to set ANTHROPIC_API_KEY to begin your lesson!";
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ text: msg })}\n\n`)
        );
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  }

  const body = await req.json();
  const {
    grade,
    subjectName,
    turn_number,
    student_response,
    weakness_map,
    history,
  } = body as {
    grade: GradeLevel;
    subjectName: string;
    turn_number: number;
    student_response: string;
    weakness_map: Record<string, number>;
    history: { role: string; text: string }[];
  };

  const systemPrompt = buildSystemPrompt(grade, subjectName, turn_number, weakness_map ?? {});

  // Build messages array for Claude
  type MessageParam = { role: "user" | "assistant"; content: string };
  const messages: MessageParam[] = [];

  // Add history
  for (const msg of history ?? []) {
    if (msg.role === "tutor") {
      messages.push({ role: "assistant", content: msg.text });
    } else {
      messages.push({ role: "user", content: msg.text });
    }
  }

  // Current student input (or "begin" for turn 0)
  const userMsg =
    turn_number === 0
      ? `Please begin the lesson.`
      : student_response || "Please continue.";

  messages.push({ role: "user", content: userMsg });

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const response = await client!.messages.stream({
          model: "claude-sonnet-4-5-20251001",
          max_tokens: 600,
          system: systemPrompt,
          messages,
        });

        for await (const event of response) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            const token = event.delta.text;
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ text: token })}\n\n`)
            );
          }
        }

        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      } catch (err: any) {
        const msg = `Sorry, Professor Q encountered an error: ${err.message ?? "Unknown error"}`;
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ text: msg })}\n\n`)
        );
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
