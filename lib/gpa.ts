export type GradeLetter =
  | "A+"
  | "A0"
  | "B+"
  | "B0"
  | "C+"
  | "C0"
  | "D+"
  | "D0"
  | "F"
  | "P"
  | "NP";

export const GRADE_OPTIONS: GradeLetter[] = [
  "A+",
  "A0",
  "B+",
  "B0",
  "C+",
  "C0",
  "D+",
  "D0",
  "F",
  "P",
  "NP",
];

export const GRADE_POINTS: Record<GradeLetter, number | null> = {
  "A+": 4.5,
  "A0": 4.0,
  "B+": 3.5,
  "B0": 3.0,
  "C+": 2.5,
  "C0": 2.0,
  "D+": 1.5,
  "D0": 1.0,
  F: 0.0,
  P: null,
  NP: null,
};

export interface Course {
  id: string;
  year: number;
  semester: string; // e.g., "1학기", "여름학기", "2학기", "겨울학기"
  name: string;
  credits: number;
  isMajor: boolean;
  grade: GradeLetter;
}

export interface GpaStats {
  overallGpa: number;
  majorGpa: number;
  overallEarnedCredits: number;
  majorEarnedCredits: number;
  overallGradedCredits: number;
  overallTotalPoints: number;
  majorGradedCredits: number;
  majorTotalPoints: number;
}

export interface SemesterSummary {
  key: string; // e.g., "2025-1학기"
  label: string; // e.g., "2025년 1학기"
  year: number;
  semester: string;
  overallGpa: number;
  majorGpa: number;
  earnedCredits: number;
  cumulativeOverallGpa: number;
  cumulativeMajorGpa: number;
  courseCount: number;
}

export const SEMESTER_ORDER: Record<string, number> = {
  "1학기": 1,
  "여름학기": 2,
  "2학기": 3,
  "겨울학기": 4,
};

export const SEMESTER_OPTIONS = ["1학기", "여름학기", "2학기", "겨울학기"] as const;

export const STORAGE_KEY = "gpa-calculator-courses-v1";

/**
 * Calculates GPA and credit statistics for a given list of courses.
 */
export function calculateGpaStats(courses: Course[]): GpaStats {
  let overallTotalPoints = 0;
  let overallGradedCredits = 0;
  let overallEarnedCredits = 0;

  let majorTotalPoints = 0;
  let majorGradedCredits = 0;
  let majorEarnedCredits = 0;

  for (const course of courses) {
    const point = GRADE_POINTS[course.grade];
    const isEarned = course.grade !== "F" && course.grade !== "NP";

    if (isEarned) {
      overallEarnedCredits += course.credits;
      if (course.isMajor) {
        majorEarnedCredits += course.credits;
      }
    }

    if (point !== null) {
      overallTotalPoints += point * course.credits;
      overallGradedCredits += course.credits;
      if (course.isMajor) {
        majorTotalPoints += point * course.credits;
        majorGradedCredits += course.credits;
      }
    }
  }

  return {
    overallGpa:
      overallGradedCredits > 0 ? overallTotalPoints / overallGradedCredits : 0,
    majorGpa:
      majorGradedCredits > 0 ? majorTotalPoints / majorGradedCredits : 0,
    overallEarnedCredits,
    majorEarnedCredits,
    overallGradedCredits,
    overallTotalPoints,
    majorGradedCredits,
    majorTotalPoints,
  };
}

/**
 * Groups courses by year and semester, sorted chronologically,
 * and computes both per-semester and cumulative GPA.
 */
export function calculateSemesterSummaries(
  courses: Course[]
): SemesterSummary[] {
  const map = new Map<string, Course[]>();

  for (const course of courses) {
    const key = `${course.year}-${course.semester}`;
    const list = map.get(key) ?? [];
    list.push(course);
    map.set(key, list);
  }

  const sortedEntries = Array.from(map.entries()).sort(([, a], [, b]) => {
    const ca = a[0];
    const cb = b[0];
    if (ca.year !== cb.year) return ca.year - cb.year;
    return (
      (SEMESTER_ORDER[ca.semester] ?? 99) - (SEMESTER_ORDER[cb.semester] ?? 99)
    );
  });

  let cumOverallPoints = 0;
  let cumOverallGradedCredits = 0;
  let cumMajorPoints = 0;
  let cumMajorGradedCredits = 0;

  return sortedEntries.map(([key, semCourses]) => {
    const stats = calculateGpaStats(semCourses);
    cumOverallPoints += stats.overallTotalPoints;
    cumOverallGradedCredits += stats.overallGradedCredits;
    cumMajorPoints += stats.majorTotalPoints;
    cumMajorGradedCredits += stats.majorGradedCredits;

    const first = semCourses[0];
    return {
      key,
      label: `${first.year}학년 ${first.semester}`,
      year: first.year,
      semester: first.semester,
      overallGpa: Number(stats.overallGpa.toFixed(2)),
      majorGpa: Number(stats.majorGpa.toFixed(2)),
      earnedCredits: stats.overallEarnedCredits,
      cumulativeOverallGpa:
        cumOverallGradedCredits > 0
          ? Number((cumOverallPoints / cumOverallGradedCredits).toFixed(2))
          : 0,
      cumulativeMajorGpa:
        cumMajorGradedCredits > 0
          ? Number((cumMajorPoints / cumMajorGradedCredits).toFixed(2))
          : 0,
      courseCount: semCourses.length,
    };
  });
}

export interface TargetGpaResult {
  requiredAvgGpa: number;
  achievable: boolean;
  alreadyAchieved: boolean;
  message: string;
}

/**
 * Reverse-calculates the required average GPA over remaining credits
 * to reach a target GPA.
 */
export function calculateTargetGpa(
  stats: GpaStats,
  scope: "overall" | "major",
  targetGpa: number,
  remainingCredits: number
): TargetGpaResult {
  const currentPoints =
    scope === "overall" ? stats.overallTotalPoints : stats.majorTotalPoints;
  const currentGradedCredits =
    scope === "overall" ? stats.overallGradedCredits : stats.majorGradedCredits;

  if (remainingCredits <= 0) {
    return {
      requiredAvgGpa: 0,
      achievable: false,
      alreadyAchieved: false,
      message: "남은 학점은 1학점 이상 입력해 주세요.",
    };
  }

  const totalCredits = currentGradedCredits + remainingCredits;
  const requiredTotalPoints = targetGpa * totalCredits;
  const neededPoints = requiredTotalPoints - currentPoints;
  const requiredAvgGpa = neededPoints / remainingCredits;

  if (requiredAvgGpa <= 0) {
    return {
      requiredAvgGpa: 0,
      achievable: true,
      alreadyAchieved: true,
      message: "이미 목표 평점을 달성했습니다! 남은 학점을 이수하면 충분합니다.",
    };
  }

  if (requiredAvgGpa > 4.5) {
    return {
      requiredAvgGpa,
      achievable: false,
      alreadyAchieved: false,
      message: `남은 학점에서 평균 ${requiredAvgGpa.toFixed(2)}점이 필요하여 4.5 만점 기준 달성이 어렵습니다.`,
    };
  }

  return {
    requiredAvgGpa,
    achievable: true,
    alreadyAchieved: false,
    message: `남은 ${remainingCredits}학점에서 평균 ${requiredAvgGpa.toFixed(2)}점 이상을 받으면 목표를 달성할 수 있습니다.`,
  };
}

export interface GradeBreakdownItem {
  grade: GradeLetter;
  count: number;
}

const GRADED_TIERS: { grade: GradeLetter; point: number }[] = [
  { grade: "A+", point: 4.5 },
  { grade: "A0", point: 4.0 },
  { grade: "B+", point: 3.5 },
  { grade: "B0", point: 3.0 },
  { grade: "C+", point: 2.5 },
  { grade: "C0", point: 2.0 },
  { grade: "D+", point: 1.5 },
  { grade: "D0", point: 1.0 },
  { grade: "F", point: 0.0 },
];

/**
 * Calculates the minimum grade distribution across `courseCount` courses
 * needed to achieve at least `requiredAvgGpa`.
 */
export function calculateGradeBreakdown(
  requiredAvgGpa: number,
  courseCount: number
): GradeBreakdownItem[] {
  if (courseCount <= 0 || requiredAvgGpa <= 0 || requiredAvgGpa > 4.5) {
    return [];
  }

  // Find adjacent tiers [low, high] such that low.point <= requiredAvgGpa <= high.point
  let high = GRADED_TIERS[0];
  let low = GRADED_TIERS[GRADED_TIERS.length - 1];

  for (let i = 0; i < GRADED_TIERS.length - 1; i++) {
    const upper = GRADED_TIERS[i];
    const lower = GRADED_TIERS[i + 1];
    if (requiredAvgGpa >= lower.point - 1e-9 && requiredAvgGpa <= upper.point + 1e-9) {
      high = upper;
      low = lower;
      break;
    }
  }

  const totalNeeded = requiredAvgGpa * courseCount;
  const diff = high.point - low.point;
  const rawHighCount =
    diff > 0 ? Math.ceil((totalNeeded - courseCount * low.point) / diff - 1e-9) : courseCount;
  const highCount = Math.min(courseCount, Math.max(0, rawHighCount));
  const lowCount = courseCount - highCount;

  const items: GradeBreakdownItem[] = [];
  if (highCount > 0) items.push({ grade: high.grade, count: highCount });
  if (lowCount > 0) items.push({ grade: low.grade, count: lowCount });
  return items;
}
