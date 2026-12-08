import { courses, sectionsFor, type Course } from "./catalog";

type TimeBlock = { days: number[]; start: number; end: number };
export type ArchitectureDraft = { courses: string[]; sections: Record<string, number> };
export const overlaps = (a: TimeBlock, b: TimeBlock) =>
  a.days.some((day) => b.days.includes(day)) && a.start < b.end && b.start < a.end;

const coreIds = ["span", "math", "arth", "phil", "engl", "thrs", "ethn"];
const eligible = courses.filter((c) => c.name.startsWith("ARCH ") || coreIds.includes(c.id));
const preferredIds = [
  "span",
  "arch",
  "arch240",
  "math",
  "arch220",
  "arch121",
  "arth",
  "phil",
  "engl",
  "thrs",
  "ethn",
];

// Preserve existing eligible classes when possible; otherwise rebuild the course
// selection. Personal time is always respected and never removed.
export function buildArchitectureSchedule(
  existingIds: string[],
  existingSections: Record<string, number>,
  personal: TimeBlock[],
): ArchitectureDraft | null {
  const find = (mandatoryIds: string[]): ArchitectureDraft | null => {
    const mandatory = new Set([...mandatoryIds, "span"]);
    const ordered = [...eligible].sort(
      (a, b) =>
        Number(mandatory.has(b.id)) - Number(mandatory.has(a.id)) ||
        preferredIds.indexOf(a.id) - preferredIds.indexOf(b.id),
    );
    const visit = (
      index: number,
      picked: Course[],
      choices: Record<string, number>,
      credits: number,
    ): ArchitectureDraft | null => {
      if (credits > 15.5) return null;
      if (credits === 15.5) {
        return [...mandatory].every((id) => picked.some((c) => c.id === id)) &&
          picked.filter((c) => c.name.startsWith("ARCH ")).length >= 2
          ? { courses: picked.map((c) => c.id), sections: choices }
          : null;
      }
      if (index >= ordered.length) return null;
      const course = ordered[index];
      const sections = sectionsFor(course);
      const preferredSection = existingSections[course.id] ?? 0;
      const indices = sections
        .map((_, i) => i)
        .sort((a, b) => Number(b === preferredSection) - Number(a === preferredSection));
      for (const sectionIndex of indices) {
        const candidate = { ...course, ...sections[sectionIndex] };
        if (
          personal.some((block) => overlaps(candidate, block)) ||
          picked.some((c) => overlaps(candidate, c))
        )
          continue;
        const result = visit(
          index + 1,
          [...picked, candidate],
          { ...choices, [course.id]: sectionIndex },
          credits + course.credits,
        );
        if (result) return result;
      }
      return mandatory.has(course.id) ? null : visit(index + 1, picked, choices, credits);
    };
    return visit(0, [], {}, 0);
  };
  const canPreserve = existingIds.every((id) => eligible.some((c) => c.id === id));
  return (canPreserve ? find(existingIds) : null) ?? find([]);
}
