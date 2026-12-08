import { professors } from "./professors";

export type Course = {
  id: string;
  name: string;
  title: string;
  crn: string;
  credits: number;
  days: number[];
  start: number;
  end: number;
  time: string;
  tags: string[];
  requirements: string[];
  difficulty: number;
  professorId: string;
  required?: boolean;
  description: string;
};
export type Section = Pick<
  Course,
  "days" | "start" | "end" | "time" | "crn" | "professorId" | "difficulty"
>;

// Fictional Spring 2027 catalog; requirements represent this student's remaining audit.
export const courses: Course[] = [
  {
    id: "span",
    name: "SPAN 101",
    title: "First Semester Spanish",
    crn: "2131",
    credits: 4,
    days: [0, 2, 4],
    start: 9 + 5 / 60,
    end: 10,
    time: "MWF 9:05–10:00",
    tags: ["LANG"],
    requirements: ["Core language"],
    difficulty: 2,
    professorId: "ramirez",
    required: true,
    description:
      "Build a foundation in speaking, listening, reading, and writing while exploring Spanish-speaking cultures.",
  },
  {
    id: "arth",
    name: "ARTH 133",
    title: "Introduction to Art History",
    crn: "3048",
    credits: 3,
    days: [1, 3],
    start: 10,
    end: 11.75,
    time: "TTh 10:00–11:45",
    tags: ["CULT", "ARTS"],
    requirements: ["Cultural diversity", "Artistic inquiry"],
    difficulty: 3,
    professorId: "hale",
    description: "Explore visual culture and artistic traditions across time and place.",
  },
  {
    id: "math",
    name: "MATH 150",
    title: "Calculus I",
    crn: "4126",
    credits: 4,
    days: [0, 2, 4],
    start: 11,
    end: 11 + 55 / 60,
    time: "MWF 11:00–11:55",
    tags: ["MAJOR", "QUANT"],
    requirements: ["Major quantitative foundation", "Quantitative reasoning"],
    difficulty: 4,
    professorId: "natarajan",
    description:
      "Study limits, derivatives, and integrals, with applications to problems in the sciences.",
  },
  {
    id: "arch",
    name: "ARCH 101",
    title: "Architectural Design Studio I",
    crn: "9101",
    credits: 4,
    days: [1, 3],
    start: 13.5,
    end: 16.25,
    time: "TTh 1:30–4:15",
    tags: ["MAJOR"],
    requirements: ["Major design studio"],
    difficulty: 4,
    professorId: "morales",
    description: "Explore space, form, and visual communication through creative studio projects.",
  },
  {
    id: "arch121",
    name: "ARCH 121",
    title: "Intro to Modern Architecture",
    crn: "9121",
    credits: 3,
    days: [1, 3],
    start: 10,
    end: 11.25,
    time: "TTh 10:00–11:15",
    tags: ["ARTS", "FYI"],
    requirements: ["Artistic inquiry", "First-year integration"],
    difficulty: 2,
    professorId: "dunn",
    description: "Discover the buildings, movements, and ideas that shaped modern architecture.",
  },
  {
    id: "arch220",
    name: "ARCH 220",
    title: "Architectural History",
    crn: "9220",
    credits: 3,
    days: [0, 2],
    start: 10,
    end: 11.25,
    time: "MW 10:00–11:15",
    tags: ["MAJOR", "HIST"],
    requirements: ["Major architectural history", "Historical inquiry"],
    difficulty: 3,
    professorId: "morales",
    description: "Trace the relationship between architecture, society, and historical change.",
  },
  {
    id: "arch240",
    name: "ARCH 240",
    title: "Building Technology",
    crn: "9240",
    credits: 3.5,
    days: [1, 3],
    start: 8,
    end: 9.75,
    time: "TTh 8:00–9:45",
    tags: ["MAJOR"],
    requirements: ["Major building systems"],
    difficulty: 4,
    professorId: "dunn",
    description:
      "Investigate construction materials, structural systems, and sustainable building methods.",
  },
  {
    id: "comp",
    name: "COMP 150",
    title: "Intro to Programming",
    crn: "8150",
    credits: 3,
    days: [0, 2, 4],
    start: 14,
    end: 14 + 55 / 60,
    time: "MWF 2:00–2:55",
    tags: ["QUANT"],
    requirements: ["Quantitative reasoning"],
    difficulty: 4,
    professorId: "whitaker",
    description: "Learn programming, problem-solving, and debugging through hands-on projects.",
  },
  {
    id: "comp280",
    name: "COMP 280",
    title: "Data Structures",
    crn: "8280",
    credits: 3,
    days: [1, 3],
    start: 12,
    end: 13.25,
    time: "TTh 12:00–1:15",
    tags: ["MAJOR"],
    requirements: ["Major computing elective"],
    difficulty: 4,
    professorId: "bello",
    description: "Implement lists, trees, graphs, and algorithms and evaluate their efficiency.",
  },
  {
    id: "phil",
    name: "PHIL 348",
    title: "Ethics of AI and Robotics",
    crn: "5274",
    credits: 3,
    days: [0, 2],
    start: 13,
    end: 14.25,
    time: "MW 1:00–2:15",
    tags: ["ETHICS", "ADV"],
    requirements: ["Ethical inquiry", "Advanced upper-division units"],
    difficulty: 3,
    professorId: "okafor",
    description:
      "Examine responsibility, fairness, and human agency in artificial intelligence and robotics.",
  },
  {
    id: "engl",
    name: "ENGL 220",
    title: "True Crime Storytelling",
    crn: "7220",
    credits: 3,
    days: [1, 3],
    start: 12,
    end: 13.25,
    time: "TTh 12:00–1:15",
    tags: ["LIT"],
    requirements: ["Literary inquiry"],
    difficulty: 3,
    professorId: "lindqvist",
    description:
      "Analyze narrative, evidence, and the ethics of representing real-world crime in literature.",
  },
  {
    id: "thrs",
    name: "THRS 112",
    title: "Intro to World Religions",
    crn: "6112",
    credits: 3,
    days: [0, 2, 4],
    start: 12,
    end: 12 + 55 / 60,
    time: "MWF 12:00–12:55",
    tags: ["THRS"],
    requirements: ["Theological and religious inquiry"],
    difficulty: 2,
    professorId: "okafor",
    description:
      "Explore religious traditions, practices, and questions from a comparative perspective.",
  },
  {
    id: "ethn",
    name: "ETHN 220",
    title: "Intro to African-American Studies",
    crn: "6220",
    credits: 3,
    days: [0, 2],
    start: 15,
    end: 16.25,
    time: "MW 3:00–4:15",
    tags: ["DISJ 2"],
    requirements: ["Diversity, inclusion, and social justice 2"],
    difficulty: 3,
    professorId: "hale",
    description:
      "Study African-American cultural expression, history, and movements for social justice.",
  },
  {
    id: "lab",
    name: "MATH 150L",
    title: "Applied Calculus Lab",
    crn: "4151",
    credits: 1.5,
    days: [4],
    start: 13,
    end: 14.75,
    time: "F 1:00–2:45",
    tags: ["MAJOR"],
    requirements: ["Major applied methods lab"],
    difficulty: 2,
    professorId: "natarajan",
    description:
      "Use computational experiments and real-world datasets to apply calculus concepts.",
  },
  {
    id: "recr",
    name: "RECR 101",
    title: "Mindful Movement",
    crn: "1011",
    credits: 1,
    days: [4],
    start: 15,
    end: 16,
    time: "F 3:00–4:00",
    tags: ["RECREATION"],
    requirements: [],
    difficulty: 1,
    professorId: "lindqvist",
    description:
      "Make time for stretching, mindful movement, and relaxation. General elective credit only; no remaining degree requirements are filled.",
  },
];

export const extraSections: Record<string, Section[]> = {
  phil: [
    {
      days: [1, 3],
      start: 15,
      end: 16.25,
      time: "TTh 3:00–4:15",
      crn: "5275",
      professorId: "okafor",
      difficulty: 3,
    },
  ],
  comp: [
    {
      days: [1, 3],
      start: 8,
      end: 9.25,
      time: "TTh 8:00–9:15",
      crn: "8152",
      professorId: "bello",
      difficulty: 3,
    },
  ],
  arch: [
    {
      days: [0, 2],
      start: 14,
      end: 16.75,
      time: "MW 2:00–4:45",
      crn: "9102",
      professorId: "dunn",
      difficulty: 3,
    },
  ],
  comp280: [
    {
      days: [0, 2],
      start: 15,
      end: 16.25,
      time: "MW 3:00–4:15",
      crn: "8281",
      professorId: "whitaker",
      difficulty: 5,
    },
  ],
};
export const sectionsFor = (course: Course): Section[] => [
  courses.find((c) => c.id === course.id)!,
  ...(extraSections[course.id] ?? []),
];
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const matches = (text: string, query: string) =>
  query
    .split(/[\s,]+/)
    .filter(Boolean)
    .every((token) => normalize(text).includes(normalize(token)));
export function catalogResults(
  filter: { course: string; professor: string; attribute: string },
  requirement: string,
) {
  return courses
    .filter((c) => {
      const sections = sectionsFor(c);
      return (
        matches(`${c.name} ${c.title} ${c.description} ${c.crn}`, filter.course) &&
        sections.some(
          (s) =>
            matches(`Prof. ${professors[s.professorId].name}`, filter.professor) &&
            matches(
              `${c.tags.join(" ")} ${c.requirements.join(" ")} ${s.time} ${s.crn}`,
              filter.attribute,
            ),
        ) &&
        (!requirement || (c.tags.includes(requirement) && c.requirements.length > 0))
      );
    })
    .sort(
      (a, b) =>
        Number(!!b.required) - Number(!!a.required) ||
        b.requirements.length - a.requirements.length ||
        a.name.localeCompare(b.name, undefined, { numeric: true }),
    );
}
