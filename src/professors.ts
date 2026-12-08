export type Professor = {
  name: string;
  subject: string;
  rating: number;
  wouldTakeAgain: number;
  difficulty: number;
  reviews: [string, string];
};

// All profiles and student reviews are fictional prototype content.
export const professors: Record<string, Professor> = {
  ramirez: {
    name: "Elena Ramirez",
    subject: "Spanish",
    rating: 4.5,
    wouldTakeAgain: 92,
    difficulty: 2,
    reviews: [
      "Lots of low-pressure speaking practice. Her feedback helped me feel confident in Spanish.",
      "Clear weekly goals and helpful office hours. Keep up with the short vocabulary quizzes.",
    ],
  },
  hale: {
    name: "Marcus Hale",
    subject: "Art History",
    rating: 3.2,
    wouldTakeAgain: 61,
    difficulty: 3,
    reviews: [
      "Interesting artwork and great museum examples, but the exams covered a lot of detail.",
      "The lectures were engaging. I wished the essay rubric had been clearer.",
    ],
  },
  natarajan: {
    name: "Priya Natarajan",
    subject: "Math",
    rating: 4.8,
    wouldTakeAgain: 95,
    difficulty: 4,
    reviews: [
      "Calculus is challenging, but she breaks every problem into manageable steps.",
      "Practice sets matched the exams well. Her office hours made a huge difference.",
    ],
  },
  okafor: {
    name: "Daniel Okafor",
    subject: "Philosophy / Ethics",
    rating: 4.1,
    wouldTakeAgain: 84,
    difficulty: 3,
    reviews: [
      "Thoughtful discussions that connected ethical theories to everyday decisions.",
      "Expect regular reading and writing. His comments helped me build stronger arguments.",
    ],
  },
  lindqvist: {
    name: "Sarah Lindqvist",
    subject: "English",
    rating: 3.9,
    wouldTakeAgain: 78,
    difficulty: 3,
    reviews: [
      "The writing workshops were useful, and I liked being able to revise my essays.",
      "A fair amount of reading, but the class discussions made it worthwhile.",
    ],
  },
  whitaker: {
    name: "Tom Whitaker",
    subject: "Computer Science",
    rating: 2.7,
    wouldTakeAgain: 48,
    difficulty: 4,
    reviews: [
      "The projects taught me a lot, but instructions sometimes needed clarification.",
      "Fast-paced lectures and tough exams. Start the programming assignments early.",
    ],
  },
  bello: {
    name: "Aisha Bello",
    subject: "Computer Science",
    rating: 4.6,
    wouldTakeAgain: 90,
    difficulty: 3,
    reviews: [
      "Great live coding examples. She explained debugging without making anyone feel behind.",
      "Projects were challenging but well organized. Feedback was quick and specific.",
    ],
  },
  morales: {
    name: "Kenji Morales",
    subject: "Architecture",
    rating: 4.3,
    wouldTakeAgain: 88,
    difficulty: 4,
    reviews: [
      "Detailed studio critiques helped me develop my designs instead of starting over.",
      "A demanding workload, but the project milestones kept everything manageable.",
    ],
  },
  dunn: {
    name: "Rachel Dunn",
    subject: "Architecture",
    rating: 3.5,
    wouldTakeAgain: 70,
    difficulty: 3,
    reviews: [
      "Lots of creative freedom and interesting precedents. Ask for feedback early.",
      "I enjoyed the studio atmosphere, though some deadlines felt close together.",
    ],
  },
  park: {
    name: "Mina Park",
    subject: "Biology",
    rating: 4.2,
    wouldTakeAgain: 86,
    difficulty: 2,
    reviews: [
      "Lab instructions were clear, and there was always time to ask questions.",
      "Hands-on experiments made the concepts click. Lab reports were graded fairly.",
    ],
  },
  reed: {
    name: "Julian Reed",
    subject: "Music",
    rating: 4.7,
    wouldTakeAgain: 93,
    difficulty: 1,
    reviews: [
      "A welcoming class even with no music background. Loved the listening exercises.",
      "Fun examples and straightforward assignments. I discovered so many new artists.",
    ],
  },
};
