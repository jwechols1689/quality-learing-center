export type GradeLevel =
  | "prek"
  | "kindergarten"
  | "1st"
  | "2nd"
  | "3rd"
  | "4th"
  | "5th"
  | "6th"
  | "7th"
  | "8th"
  | "highschool";

export type Subject = {
  id: string;
  name: string;
  emoji: string;
  description: string;
};

export const GRADE_LABELS: Record<GradeLevel, string> = {
  prek: "Pre-K",
  kindergarten: "Kindergarten",
  "1st": "1st Grade",
  "2nd": "2nd Grade",
  "3rd": "3rd Grade",
  "4th": "4th Grade",
  "5th": "5th Grade",
  "6th": "6th Grade",
  "7th": "7th Grade",
  "8th": "8th Grade",
  highschool: "High School",
};

export const GRADE_COLORS: Record<GradeLevel, string> = {
  prek: "#e8a020",
  kindergarten: "#f5c518",
  "1st": "#4ade80",
  "2nd": "#60a5fa",
  "3rd": "#f472b6",
  "4th": "#a78bfa",
  "5th": "#34d399",
  "6th": "#fb923c",
  "7th": "#38bdf8",
  "8th": "#c084fc",
  highschool: "#f5c518",
};

export const SUBJECTS_BY_GRADE: Record<GradeLevel, Subject[]> = {
  prek: [
    { id: "abcs", name: "ABCs", emoji: "🔤", description: "Letters and sounds" },
    { id: "counting", name: "Counting", emoji: "🔢", description: "Numbers 1-20" },
    { id: "colors", name: "Colors", emoji: "🎨", description: "Colors and shapes" },
    { id: "shapes", name: "Shapes", emoji: "🔷", description: "Circles, squares, triangles" },
    { id: "bible_stories", name: "Bible Stories", emoji: "📖", description: "Stories of God's love" },
  ],
  kindergarten: [
    { id: "abcs", name: "ABCs", emoji: "🔤", description: "Reading readiness" },
    { id: "counting", name: "Counting", emoji: "🔢", description: "Numbers and simple math" },
    { id: "colors", name: "Colors & Art", emoji: "🎨", description: "Color names and creativity" },
    { id: "shapes", name: "Shapes", emoji: "🔷", description: "2D and 3D shapes" },
    { id: "bible_stories", name: "Bible Stories", emoji: "📖", description: "God's Word for little ones" },
  ],
  "1st": [
    { id: "math", name: "Math", emoji: "➕", description: "Addition and subtraction" },
    { id: "reading", name: "Reading", emoji: "📚", description: "Phonics and early reading" },
    { id: "grammar", name: "Grammar", emoji: "✏️", description: "Sentences and words" },
    { id: "science", name: "Science", emoji: "🔬", description: "God's creation" },
    { id: "history", name: "History", emoji: "🏛️", description: "Stories from the past" },
    { id: "bible", name: "Bible", emoji: "📖", description: "Scripture and catechism" },
  ],
  "2nd": [
    { id: "math", name: "Math", emoji: "➕", description: "Addition, subtraction, intro multiplication" },
    { id: "reading", name: "Reading", emoji: "📚", description: "Reading comprehension" },
    { id: "grammar", name: "Grammar", emoji: "✏️", description: "Nouns, verbs, sentences" },
    { id: "science", name: "Science", emoji: "🔬", description: "Plants, animals, weather" },
    { id: "history", name: "History", emoji: "🏛️", description: "American history" },
    { id: "bible", name: "Bible", emoji: "📖", description: "Scripture and catechism" },
  ],
  "3rd": [
    { id: "math", name: "Math", emoji: "✖️", description: "Multiplication and division" },
    { id: "reading", name: "Reading", emoji: "📚", description: "Literature and comprehension" },
    { id: "grammar", name: "Grammar", emoji: "✏️", description: "Parts of speech, writing" },
    { id: "science", name: "Science", emoji: "🔬", description: "Life science, earth science" },
    { id: "history", name: "History", emoji: "🏛️", description: "World civilizations" },
    { id: "bible", name: "Bible", emoji: "📖", description: "Westminster Shorter Catechism" },
  ],
  "4th": [
    { id: "math", name: "Math", emoji: "✖️", description: "Fractions, decimals, geometry" },
    { id: "english", name: "English", emoji: "✏️", description: "Reading, writing, grammar" },
    { id: "science", name: "Science", emoji: "🔬", description: "Physical science" },
    { id: "history", name: "History", emoji: "🏛️", description: "American and world history" },
    { id: "geography", name: "Geography", emoji: "🌍", description: "Maps, continents, nations" },
    { id: "bible", name: "Bible", emoji: "📖", description: "Westminster Shorter Catechism" },
  ],
  "5th": [
    { id: "math", name: "Math", emoji: "✖️", description: "Ratios, percentages, pre-algebra" },
    { id: "english", name: "English", emoji: "✏️", description: "Composition and literature" },
    { id: "science", name: "Science", emoji: "🔬", description: "Earth and space science" },
    { id: "history", name: "History", emoji: "🏛️", description: "American history deep dive" },
    { id: "geography", name: "Geography", emoji: "🌍", description: "World geography" },
    { id: "bible", name: "Bible", emoji: "📖", description: "Westminster Shorter Catechism" },
  ],
  "6th": [
    { id: "math", name: "Math", emoji: "📐", description: "Pre-algebra" },
    { id: "english", name: "English", emoji: "✏️", description: "Literature and writing" },
    { id: "science", name: "Science", emoji: "🔬", description: "Life science" },
    { id: "history", name: "History", emoji: "🏛️", description: "Ancient civilizations" },
    { id: "geography", name: "Geography", emoji: "🌍", description: "Political geography" },
    { id: "bible", name: "Bible", emoji: "📖", description: "Westminster Shorter Catechism" },
  ],
  "7th": [
    { id: "algebra", name: "Pre-Algebra", emoji: "📐", description: "Variables and equations" },
    { id: "literature", name: "Literature", emoji: "📚", description: "Classic literature" },
    { id: "science", name: "Science", emoji: "🔬", description: "Physical science" },
    { id: "history", name: "World History", emoji: "🏛️", description: "Medieval to modern" },
    { id: "logic", name: "Logic", emoji: "🧠", description: "Formal and informal logic" },
    { id: "bible", name: "Bible", emoji: "📖", description: "Westminster Shorter Catechism" },
  ],
  "8th": [
    { id: "algebra", name: "Algebra I", emoji: "📐", description: "Linear equations and functions" },
    { id: "literature", name: "Literature", emoji: "📚", description: "American literature" },
    { id: "science", name: "Science", emoji: "🔬", description: "Earth science" },
    { id: "history", name: "World History", emoji: "🏛️", description: "19th-20th century" },
    { id: "logic", name: "Logic", emoji: "🧠", description: "Rhetoric and argumentation" },
    { id: "bible", name: "Bible", emoji: "📖", description: "Westminster Shorter Catechism" },
  ],
  highschool: [
    { id: "math", name: "Algebra / Geometry", emoji: "📐", description: "Advanced mathematics" },
    { id: "literature", name: "Literature & Rhetoric", emoji: "📚", description: "Classic and modern literature" },
    { id: "science", name: "Biology / Chemistry", emoji: "🔬", description: "Laboratory sciences" },
    { id: "history", name: "World History", emoji: "🏛️", description: "Providence in history" },
    { id: "philosophy", name: "Philosophy", emoji: "💭", description: "Logic, epistemology, ethics" },
    { id: "theology", name: "Bible & Theology", emoji: "📖", description: "Westminster Larger Catechism" },
  ],
};

export function getGradeGroup(grade: GradeLevel): "early" | "elementary" | "middle" | "high" {
  if (grade === "prek" || grade === "kindergarten") return "early";
  if (["1st", "2nd", "3rd"].includes(grade)) return "elementary";
  if (["4th", "5th", "6th", "7th", "8th"].includes(grade)) return "middle";
  return "high";
}

export function getCatechismStage(grade: GradeLevel): string {
  const group = getGradeGroup(grade);
  if (group === "early") return "simple_WSC";
  if (group === "elementary") return "WSC_early";
  if (group === "middle") return "WSC";
  return "WLC_or_Heidelberg";
}

export const GRADE_ORDER: GradeLevel[] = [
  "prek",
  "kindergarten",
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
  "6th",
  "7th",
  "8th",
  "highschool",
];
