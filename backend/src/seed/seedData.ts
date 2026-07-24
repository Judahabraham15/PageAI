/**
 * Seed data ported 1:1 from the frontend's src/lib/*-data.ts files, so the
 * backend returns exactly what the app already renders against in mock
 * mode. Each collection gets written to db.json the first time it's
 * touched (see lib/jsonStore.ts) and is freely editable/mutable after that
 * via the normal routes - this module only supplies the starting state.
 */

export type Difficulty = "easy" | "medium" | "hard";

export interface Question {
  id: string;
  subject: string;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  misconception: string;
  memoryHook: string;
  relatedConcepts: string[];
}

export const questionBank: Question[] = [
  {
    id: "q1",
    subject: "Physics",
    topic: "Waves",
    difficulty: "medium",
    prompt: "A wave has a frequency of 50 Hz and a wavelength of 4 m. What is its speed?",
    options: ["12.5 m/s", "54 m/s", "200 m/s", "0.08 m/s"],
    correctIndex: 2,
    explanation:
      "Wave speed = frequency × wavelength. Here that's 50 Hz × 4 m = 200 m/s. The units work out too: Hz (1/s) × m gives m/s, which confirms speed is the right kind of quantity.",
    misconception:
      "It's easy to divide instead of multiply, mixing up the wave equation with the period formula (T = 1/f).",
    memoryHook: "Think 'v = f λ' as 'very fast lightning' - speed equals frequency times wavelength.",
    relatedConcepts: ["Wave speed formula", "Period and frequency", "Transverse vs longitudinal waves"],
  },
  {
    id: "q2",
    subject: "Physics",
    topic: "Waves",
    difficulty: "easy",
    prompt: "Which type of wave requires a medium to travel through?",
    options: ["Light waves", "Radio waves", "Sound waves", "X-rays"],
    correctIndex: 2,
    explanation:
      "Sound is a mechanical wave - it travels by vibrating particles in a medium (air, water, solids), so it can't cross a vacuum. Light, radio waves and X-rays are all electromagnetic and travel fine through empty space.",
    misconception: "Students often assume all waves behave like light, since light is the most familiar example.",
    memoryHook: "No air, no sound - that's why explosions in space are silent in real physics (not in movies).",
    relatedConcepts: ["Mechanical vs electromagnetic waves", "Vacuum propagation", "Sound intensity"],
  },
  {
    id: "q3",
    subject: "Chemistry",
    topic: "Bonding",
    difficulty: "medium",
    prompt: "Which of these best describes a covalent bond?",
    options: [
      "Transfer of electrons between atoms",
      "Sharing of electron pairs between atoms",
      "Attraction between a metal and a non-metal ion",
      "A bond that only forms in metals",
    ],
    correctIndex: 1,
    explanation:
      "Covalent bonds form when two atoms - usually non-metals - share one or more pairs of electrons so both get a fuller outer shell. This is different from ionic bonding, which involves a full transfer of electrons.",
    misconception: "Mixing up 'sharing' (covalent) with 'transferring' (ionic) is the most common slip on this topic.",
    memoryHook: "Co-valent = 'co-operating' on electrons, like sharing a textbook between two students.",
    relatedConcepts: ["Ionic bonding", "Electronegativity", "Molecular shapes"],
  },
  {
    id: "q4",
    subject: "Chemistry",
    topic: "Periodic Table",
    difficulty: "easy",
    prompt: "As you move across Period 3 from left to right, atomic radius generally:",
    options: ["Increases", "Decreases", "Stays the same", "Increases then decreases sharply"],
    correctIndex: 1,
    explanation:
      "Across a period, protons increase but electrons are added to the same shell, so the nucleus pulls the electron cloud in tighter. That's why atomic radius shrinks left to right.",
    misconception: "Some students assume more electrons always means a bigger atom, ignoring the stronger nuclear pull.",
    memoryHook: "More protons = stronger pull = tighter hug on the same shell of electrons.",
    relatedConcepts: ["Nuclear charge", "Ionisation energy trend", "Electron shielding"],
  },
  {
    id: "q5",
    subject: "Biology",
    topic: "Cell Biology",
    difficulty: "easy",
    prompt: "Which organelle is primarily responsible for producing ATP in a cell?",
    options: ["Ribosome", "Golgi apparatus", "Mitochondrion", "Nucleus"],
    correctIndex: 2,
    explanation:
      "Mitochondria carry out aerobic respiration, converting glucose and oxygen into ATP - the cell's usable energy currency. That's why they're nicknamed the 'powerhouse of the cell'.",
    misconception: "Students sometimes confuse the nucleus (control centre) with the mitochondrion (energy centre).",
    memoryHook: "Mito = 'motor' - the organelle that powers everything else the cell does.",
    relatedConcepts: ["Aerobic respiration", "ATP", "Cell organelles"],
  },
  {
    id: "q6",
    subject: "Biology",
    topic: "Genetics",
    difficulty: "medium",
    prompt: "In a monohybrid cross Aa × Aa, what fraction of offspring is expected to be homozygous?",
    options: ["1/4", "1/2", "3/4", "0"],
    correctIndex: 1,
    explanation:
      "A Punnett square for Aa × Aa gives AA : Aa : Aa : aa. AA and aa are homozygous (2 out of 4), so that's 1/2 - even though only 1/4 are homozygous dominant and 1/4 homozygous recessive.",
    misconception: "It's common to only count AA (1/4) and forget aa is homozygous too, missing the full 1/2.",
    memoryHook: "Homozygous = 'same letters twice' - count both AA and aa, not just one.",
    relatedConcepts: ["Punnett squares", "Dominant vs recessive alleles", "Genotype vs phenotype"],
  },
  {
    id: "q7",
    subject: "Mathematics",
    topic: "Quadratic Equations",
    difficulty: "medium",
    prompt: "What are the roots of x² − 5x + 6 = 0?",
    options: ["x = 1, 6", "x = 2, 3", "x = −2, −3", "x = 2, −3"],
    correctIndex: 1,
    explanation:
      "Factorise: x² − 5x + 6 = (x − 2)(x − 3), giving x = 2 or x = 3. Check: 2 × 3 = 6 (the constant) and 2 + 3 = 5 (matches the middle term's coefficient with a flipped sign).",
    misconception: "Sign errors are the usual trap - forgetting that the factors' sum should equal −(−5) = 5, not −5.",
    memoryHook: "Find two numbers that multiply to the last term and add to the middle term's opposite.",
    relatedConcepts: ["Factorisation", "The quadratic formula", "Sum and product of roots"],
  },
  {
    id: "q8",
    subject: "Mathematics",
    topic: "Trigonometry",
    difficulty: "hard",
    prompt: "If sin θ = 3/5 and θ is acute, what is cos θ?",
    options: ["3/5", "4/5", "5/4", "5/3"],
    correctIndex: 1,
    explanation:
      "Using a 3-4-5 right triangle: if the opposite side is 3 and the hypotenuse is 5, the adjacent side is √(5² − 3²) = 4, by Pythagoras. So cos θ = adjacent/hypotenuse = 4/5.",
    misconception: "Some students just swap the given fraction (5/3) instead of finding the missing side with Pythagoras.",
    memoryHook: "SOH-CAH-TOA - sin gave you opposite/hypotenuse, so build the triangle to get cos from adjacent/hypotenuse.",
    relatedConcepts: ["Pythagorean identity", "SOH-CAH-TOA", "Special triangles"],
  },
  {
    id: "q9",
    subject: "English",
    topic: "Comprehension",
    difficulty: "easy",
    prompt: "Which word is a synonym for 'meticulous'?",
    options: ["Careless", "Thorough", "Hurried", "Vague"],
    correctIndex: 1,
    explanation:
      "'Meticulous' describes someone who pays very close attention to detail - 'thorough' captures that same precision and care.",
    misconception: "It's sometimes confused with 'busy' or 'quick', which don't relate to precision at all.",
    memoryHook: "Meticulous sounds like 'metal-ticulous' - as precise and exact as a finely machined metal part.",
    relatedConcepts: ["Synonyms and antonyms", "Context clues", "Vocabulary in use"],
  },
  {
    id: "q10",
    subject: "English",
    topic: "Grammar",
    difficulty: "medium",
    prompt: "Choose the correctly punctuated sentence.",
    options: [
      "Its going to rain, bring an umbrella.",
      "It's going to rain; bring an umbrella.",
      "Its' going to rain bring an umbrella.",
      "It is going to rain, bring, an umbrella.",
    ],
    correctIndex: 1,
    explanation:
      "\"It's\" is the contraction of 'it is', and a semicolon correctly joins two related independent clauses without a conjunction.",
    misconception: "Mixing up 'its' (possessive) and 'it's' (it is) is one of the most common grammar slips in English.",
    memoryHook: "If you can replace it with 'it is' and the sentence still makes sense, use the apostrophe.",
    relatedConcepts: ["Apostrophes", "Semicolons vs commas", "Independent clauses"],
  },
];

export const subjectList = ["Physics", "Chemistry", "Biology", "Mathematics", "English"];

export interface ExamConfig {
  id: string;
  title: string;
  subject: string;
  board: "WAEC" | "JAMB" | "Mock";
  durationMinutes: number;
  questionCount: number;
  hasCalculator: boolean;
}

export const cbtPapers: ExamConfig[] = [
  { id: "waec-physics", title: "WAEC Physics", subject: "Physics", board: "WAEC", durationMinutes: 40, questionCount: 2, hasCalculator: true },
  { id: "waec-chemistry", title: "WAEC Chemistry", subject: "Chemistry", board: "WAEC", durationMinutes: 40, questionCount: 2, hasCalculator: true },
  { id: "jamb-biology", title: "JAMB Biology", subject: "Biology", board: "JAMB", durationMinutes: 35, questionCount: 2, hasCalculator: false },
  { id: "jamb-mathematics", title: "JAMB Mathematics", subject: "Mathematics", board: "JAMB", durationMinutes: 45, questionCount: 2, hasCalculator: true },
  { id: "waec-english", title: "WAEC English Language", subject: "English", board: "WAEC", durationMinutes: 30, questionCount: 2, hasCalculator: false },
];

export interface Subject {
  id: string;
  name: string;
  icon: "book" | "target" | "chat" | "flashcard" | "sparkle" | "library";
  color: "signal" | "ember" | "moss";
  progress: number;
  mastery: number;
  topics: number;
  topicsDone: number;
  hoursSpent: number;
}

export const subjects: Subject[] = [
  { id: "physics", name: "Physics", icon: "target", color: "signal", progress: 68, mastery: 74, topics: 22, topicsDone: 15, hoursSpent: 19.5 },
  { id: "chemistry", name: "Chemistry", icon: "sparkle", color: "ember", progress: 41, mastery: 52, topics: 20, topicsDone: 8, hoursSpent: 11 },
  { id: "biology", name: "Biology", icon: "book", color: "moss", progress: 77, mastery: 81, topics: 24, topicsDone: 18, hoursSpent: 24 },
  { id: "mathematics", name: "Mathematics", icon: "target", color: "signal", progress: 55, mastery: 60, topics: 30, topicsDone: 16, hoursSpent: 27.5 },
  { id: "english", name: "English Language", icon: "chat", color: "ember", progress: 63, mastery: 70, topics: 18, topicsDone: 11, hoursSpent: 14 },
  { id: "geography", name: "Geography", icon: "library", color: "moss", progress: 30, mastery: 38, topics: 16, topicsDone: 5, hoursSpent: 6.5 },
];

export type ResourceType = "notes" | "past-questions" | "formula" | "definitions" | "reference" | "pdf" | "cheat-sheet";

export const resourceTypeLabels: Record<ResourceType, string> = {
  notes: "Curriculum Notes",
  "past-questions": "Past Questions",
  formula: "Formula Sheets",
  definitions: "Definitions",
  reference: "Reference Material",
  pdf: "PDFs",
  "cheat-sheet": "Cheat Sheets",
};

export interface Resource {
  id: string;
  title: string;
  subject: string;
  type: ResourceType;
  size: string;
  bookmarked: boolean;
}

export const resources: Resource[] = [
  { id: "r1", title: "Waves & Optics - Full Notes", subject: "Physics", type: "notes", size: "2.1 MB", bookmarked: true },
  { id: "r2", title: "WAEC Physics 2019–2023", subject: "Physics", type: "past-questions", size: "4.6 MB", bookmarked: false },
  { id: "r3", title: "Organic Chemistry Formula Sheet", subject: "Chemistry", type: "formula", size: "540 KB", bookmarked: true },
  { id: "r4", title: "Periodic Table & Trends", subject: "Chemistry", type: "cheat-sheet", size: "310 KB", bookmarked: false },
  { id: "r5", title: "Cell Biology Definitions", subject: "Biology", type: "definitions", size: "180 KB", bookmarked: false },
  { id: "r6", title: "JAMB Biology Past Questions", subject: "Biology", type: "past-questions", size: "3.8 MB", bookmarked: true },
  { id: "r7", title: "Quadratic Equations Reference", subject: "Mathematics", type: "reference", size: "260 KB", bookmarked: false },
  { id: "r8", title: "Trigonometry Formula Sheet", subject: "Mathematics", type: "formula", size: "220 KB", bookmarked: false },
  { id: "r9", title: "Comprehension & Summary Guide", subject: "English", type: "notes", size: "1.4 MB", bookmarked: false },
  { id: "r10", title: "WAEC English 2020 Past Paper", subject: "English", type: "pdf", size: "1.9 MB", bookmarked: false },
  { id: "r11", title: "Map Reading Cheat Sheet", subject: "Geography", type: "cheat-sheet", size: "410 KB", bookmarked: false },
  { id: "r12", title: "Climate Zones - Full Notes", subject: "Geography", type: "notes", size: "2.3 MB", bookmarked: false },
];

export const tutorCapabilities = [
  { label: "Explain a topic", icon: "tutor", prompt: "Explain Waves to me" },
  { label: "Simplify a topic", icon: "sparkle", prompt: "Simplify Newton's Laws for me" },
  { label: "Summarise my notes", icon: "book", prompt: "Summarise my Chemistry notes on bonding" },
  { label: "Generate a quiz", icon: "exam", prompt: "Quiz me on Cell Biology" },
  { label: "Generate mnemonics", icon: "star", prompt: "Give me a mnemonic for the noble gases" },
  { label: "Exam tips", icon: "target", prompt: "Give me exam tips for WAEC Physics" },
];

export const tutorExamplePrompts = [
  "Practice me",
  "Teach me",
  "Challenge me",
  "Explain like I'm 12",
  "Explain with Nigerian examples",
  "Explain visually",
];

export interface ChatSource {
  id: string;
  title: string;
  subject: string;
  chapters: number;
}

export const chatSources: ChatSource[] = [
  { id: "physics-textbook", title: "New School Physics", subject: "Physics", chapters: 18 },
  { id: "chem-textbook", title: "Comprehensive Chemistry", subject: "Chemistry", chapters: 22 },
  { id: "bio-textbook", title: "Modern Biology", subject: "Biology", chapters: 26 },
  { id: "my-notes", title: "My Uploaded Notes - Waves.pdf", subject: "Physics", chapters: 1 },
];

export const bookPersonas = [
  { label: "Explain with football", icon: "target" },
  { label: "Explain with Nigerian examples", icon: "sparkle" },
  { label: "Become Einstein", icon: "profile" },
  { label: "Become my WAEC examiner", icon: "exam" },
  { label: "Tell me a story", icon: "story" },
  { label: "Only give hints", icon: "star" },
];

export const bookGameChips = [
  { label: "Teach Me Back", icon: "tutor" },
  { label: "Flash Quiz", icon: "bolt" },
  { label: "Lightning Round", icon: "flame" },
  { label: "Guess the Answer", icon: "target" },
  { label: "Turn this into a game", icon: "sparkle" },
];

export interface Mistake {
  id: string;
  questionId: string;
  chosenIndex: number;
  date: string;
  mastery: number;
}

export const seedMistakes: Mistake[] = [
  { id: "m1", questionId: "q1", chosenIndex: 0, date: "2026-07-14", mastery: 62 },
  { id: "m2", questionId: "q3", chosenIndex: 0, date: "2026-07-13", mastery: 48 },
  { id: "m3", questionId: "q6", chosenIndex: 0, date: "2026-07-12", mastery: 55 },
  { id: "m4", questionId: "q8", chosenIndex: 3, date: "2026-07-10", mastery: 40 },
  { id: "m5", questionId: "q4", chosenIndex: 0, date: "2026-07-09", mastery: 58 },
  { id: "m6", questionId: "q10", chosenIndex: 0, date: "2026-07-08", mastery: 66 },
];

export const student = {
  name: "David",
  initials: "D",
  streak: 9,
  studyMinutesToday: 42,
  studyGoalMinutes: 60,
};

export const continueLearning = {
  subject: "Physics",
  topic: "Waves",
  progressPercent: 82,
  estimatedMinutesLeft: 14,
};

export const aiRecommendation = {
  message: "You've almost mastered Waves. Let's finish it today.",
  actionLabel: "Resume Waves",
  href: "/subjects",
};

export const recentActivity = [
  { id: 1, label: "Completed a Chemistry quiz", meta: "18/20 · Bonding", time: "2h ago", icon: "exam" },
  { id: 2, label: "Practised 12 Physics questions", meta: "Waves · Adaptive", time: "Yesterday", icon: "target" },
  { id: 3, label: "Chatted with Biology textbook", meta: "Photosynthesis", time: "Yesterday", icon: "chat" },
  { id: 4, label: "Reviewed 5 mistakes", meta: "English Grammar", time: "2 days ago", icon: "mistake" },
];

export const upcomingRevision = [
  { id: 1, subject: "Mathematics", topic: "Quadratic Equations", due: "Due tomorrow" },
  { id: 2, subject: "Chemistry", topic: "Periodic Table", due: "Due in 3 days" },
  { id: 3, subject: "English", topic: "Comprehension", due: "Due in 5 days" },
];

export const quickActions = [
  { label: "Continue Learning", icon: "play", href: "/dashboard" },
  { label: "Start Practice", icon: "target", href: "/practice" },
  { label: "Take CBT", icon: "exam", href: "/cbt" },
  { label: "Study Guide", icon: "wand", href: "/study-guide" },
  { label: "Chat with Book", icon: "chat", href: "/chat-with-book" },
  { label: "Ask AI", icon: "tutor", href: "/ai-tutor" },
  { label: "Mistake Book", icon: "mistake", href: "/mistakes" },
  { label: "Resource Library", icon: "library", href: "/resources" },
];

export const streakDays = ["S", "M", "T", "W", "T", "F", "S"];
export const streakHistory: boolean[][] = [
  [true, true, true, true, true, false, true],
  [true, true, false, true, true, true, true],
  [false, true, true, true, true, true, true],
  [true, true, true, true, true, true, true],
];
export const streakStats = { current: 9, longest: 21, totalActiveDays: 96 };

export const downloadedItems = [
  { id: "d1", name: "Physics - Full Subject", size: 340, type: "Subject" },
  { id: "d2", name: "Chemistry - Full Subject", size: 295, type: "Subject" },
  { id: "d3", name: "Biology - Full Subject", size: 410, type: "Subject" },
  { id: "d4", name: "WAEC Physics Past Questions 2019–2023", size: 62, type: "Resource" },
  { id: "d5", name: "AI Tutor Model", size: 890, type: "Model" },
];
export const storageTotalMB = 4096;

export const helpFaqs = [
  {
    q: "Does the AI tutor really work with no internet?",
    a: "Yes - once a subject and the AI model are downloaded, everything runs on your device. Tutoring, quizzes, and Chat with Book all work with zero connection.",
  },
  {
    q: "How do I free up storage?",
    a: "Go to Downloads and remove any subject or resource you're not actively using. You can always redownload it later without losing your progress or mastery.",
  },
  {
    q: "Why did my streak reset?",
    a: "Streaks count consecutive days with at least one completed practice session or lesson. Missing a full day resets the streak - Premium plans include one streak freeze per month.",
  },
  {
    q: "How does the AI decide what to recommend?",
    a: "It looks at your recent accuracy, topics you've flagged as difficult, and how close you are to mastering something - then prioritises whichever will move the needle fastest.",
  },
  {
    q: "Can I use Page.AI on more than one device?",
    a: "Yes, your account and progress sync whenever you're online. Downloaded content itself needs to be downloaded separately on each device to work offline.",
  },
];

export const defaultUser = {
  name: "David",
  email: "david@example.com",
  school: "Federal Government College",
  avatarInitial: "D",
};

export const defaultSettings = {
  dailyReminder: true,
  streakAlerts: true,
  aiTips: false,
  timedByDefault: false,
  downloadOnWifi: true,
  theme: "light" as const,
};
