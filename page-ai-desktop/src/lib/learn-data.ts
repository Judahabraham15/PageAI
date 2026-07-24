export type Subject = {
  id: string;
  name: string;
  icon: "book" | "target" | "chat" | "flashcard" | "sparkle" | "library";
  color: "signal" | "ember" | "moss";
  progress: number;
  mastery: number;
  topics: number;
  topicsDone: number;
  hoursSpent: number;
};

export const subjects: Subject[] = [
  {
    id: "physics",
    name: "Physics",
    icon: "target",
    color: "signal",
    progress: 68,
    mastery: 74,
    topics: 22,
    topicsDone: 15,
    hoursSpent: 19.5,
  },
  {
    id: "chemistry",
    name: "Chemistry",
    icon: "sparkle",
    color: "ember",
    progress: 41,
    mastery: 52,
    topics: 20,
    topicsDone: 8,
    hoursSpent: 11,
  },
  {
    id: "biology",
    name: "Biology",
    icon: "book",
    color: "moss",
    progress: 77,
    mastery: 81,
    topics: 24,
    topicsDone: 18,
    hoursSpent: 24,
  },
  {
    id: "mathematics",
    name: "Mathematics",
    icon: "target",
    color: "signal",
    progress: 55,
    mastery: 60,
    topics: 30,
    topicsDone: 16,
    hoursSpent: 27.5,
  },
  {
    id: "english",
    name: "English Language",
    icon: "chat",
    color: "ember",
    progress: 63,
    mastery: 70,
    topics: 18,
    topicsDone: 11,
    hoursSpent: 14,
  },
  {
    id: "geography",
    name: "Geography",
    icon: "library",
    color: "moss",
    progress: 30,
    mastery: 38,
    topics: 16,
    topicsDone: 5,
    hoursSpent: 6.5,
  },
];

export type ResourceType =
  | "notes"
  | "past-questions"
  | "formula"
  | "definitions"
  | "reference"
  | "pdf"
  | "cheat-sheet";

export const resourceTypeLabels: Record<ResourceType, string> = {
  notes: "Curriculum Notes",
  "past-questions": "Past Questions",
  formula: "Formula Sheets",
  definitions: "Definitions",
  reference: "Reference Material",
  pdf: "PDFs",
  "cheat-sheet": "Cheat Sheets",
};

export type Resource = {
  id: string;
  title: string;
  subject: string;
  type: ResourceType;
  size: string;
  bookmarked: boolean;
  /** Data URL of the uploaded file, if any - lets the Resource Library
   *  open it in an in-app viewer instead of just showing metadata. */
  fileDataUrl?: string;
  fileMimeType?: string;
};

export const resources: Resource[] = [];

// --- AI Tutor -------------------------------------------------------------

export const tutorCapabilities = [
  {
    label: "Explain a topic",
    icon: "tutor" as const,
    prompt: "Explain Waves to me",
  },
  {
    label: "Simplify a topic",
    icon: "sparkle" as const,
    prompt: "Simplify Newton's Laws for me",
  },
  {
    label: "Summarise my notes",
    icon: "book" as const,
    prompt: "Summarise my Chemistry notes on bonding",
  },
  {
    label: "Generate a quiz",
    icon: "exam" as const,
    prompt: "Quiz me on Cell Biology",
  },
  {
    label: "Generate mnemonics",
    icon: "star" as const,
    prompt: "Give me a mnemonic for the noble gases",
  },
  {
    label: "Exam tips",
    icon: "target" as const,
    prompt: "Give me exam tips for WAEC Physics",
  },
];

export const tutorExamplePrompts = [
  "Practice me",
  "Teach me",
  "Challenge me",
  "Explain like I'm 12",
  "Explain with Nigerian examples",
  "Explain visually",
];

export const tutorCannedReplies: Record<string, string> = {
  default:
    "Good question. Let's slow down and take it one piece at a time - tell me what part is tripping you up and we'll rebuild it from there.",
  "explain waves to me":
    "Think of a wave as energy travelling through a medium without moving the medium itself - like a Mexican wave in a stadium. The seats (particles) stay put, but the wave races around. In Physics we care about two shapes: transverse (particles move perpendicular to travel, like light) and longitudinal (particles move along the direction of travel, like sound). Want me to break down amplitude, wavelength and frequency next?",
  "simplify newton's laws for me":
    "Three ideas, three sentences. First: things keep doing what they're doing unless something pushes them. Second: the harder you push something, the faster it speeds up - and heavier things need a harder push. Third: whenever you push something, it pushes back on you just as hard. Want an everyday example for each?",
  "quiz me on cell biology":
    "Let's go. Question 1 of 5: What organelle is known as the 'powerhouse of the cell', and why does that description actually undersell what it does?",
};

// --- Chat with Book --------------------------------------------------------

export type ChatSource = {
  id: string;
  title: string;
  subject: string;
  chapters: number;
};

export const chatSources: ChatSource[] = [
  {
    id: "physics-textbook",
    title: "New School Physics",
    subject: "Physics",
    chapters: 18,
  },
  {
    id: "chem-textbook",
    title: "Comprehensive Chemistry",
    subject: "Chemistry",
    chapters: 22,
  },
  {
    id: "bio-textbook",
    title: "Modern Biology",
    subject: "Biology",
    chapters: 26,
  },
  {
    id: "my-notes",
    title: "My Uploaded Notes - Waves.pdf",
    subject: "Physics",
    chapters: 1,
  },
];

export const bookPersonas = [
  { label: "Explain with football", icon: "target" as const },
  { label: "Explain with Nigerian examples", icon: "sparkle" as const },
  { label: "Become Einstein", icon: "profile" as const },
  { label: "Become my WAEC examiner", icon: "exam" as const },
  { label: "Tell me a story", icon: "story" as const },
  { label: "Only give hints", icon: "star" as const },
];

export const bookGameChips = [
  { label: "Teach Me Back", icon: "tutor" as const },
  { label: "Flash Quiz", icon: "bolt" as const },
  { label: "Lightning Round", icon: "flame" as const },
  { label: "Guess the Answer", icon: "target" as const },
  { label: "Turn this into a game", icon: "sparkle" as const },
];

