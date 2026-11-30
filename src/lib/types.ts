export type Role = "student" | "teacher";

export interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
  nickname: string;
  avatar: string; // emoji
  themeId: string;
  showOnLeaderboard: boolean;
  courseIds: string[];
  grade?: string; // e.g. "Grade 11 · Section A"
  username?: string;
  className?: string; // e.g. "Grade 11"
  section?: string; // e.g. "A"
}

export type MaterialCategory =
  | "Class notes"
  | "Slides"
  | "Assignments"
  | "Course handout"
  | "Previous year questions"
  | "Miscellaneous";

export interface Material {
  category: MaterialCategory;
  driveUrl: string; // Google Drive folder link
  count: number; // files in folder (display only)
}

export interface Course {
  id: string;
  code: string;
  name: string;
  section: string;
  term: string;
  teacherId: string;
  themeMode: "student" | "fixed";
  fixedThemeId?: string;
  color: string;
  icon: string;
  materials: Material[];
}

export interface RubricCriterion {
  id: string;
  name: string;
  description: string;
  maxScore: number;
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  rubric: RubricCriterion[];
  deadline: string; // ISO
  aiGrading: boolean;
  createdAt: string;
}

export interface CriterionResult {
  criterionId: string;
  score: number;
  remark: string;
  evidence: string[]; // verbatim quotes from the student's answer
  evidenceVerified?: boolean[]; // whether each quote was found in the answer
}

export interface AiGradeResult {
  criteria: CriterionResult[];
  overallFeedback: string;
  total: number;
  max: number;
  provider: string;
  model: string;
  gradedAt: string;
  injectionFlag?: boolean; // answer contained instructions aimed at the grader
}

export interface FinalGrade {
  criteria: CriterionResult[];
  feedback: string;
  total: number;
  max: number;
  publishedAt: string;
  gradedBy: "teacher" | "ai+teacher";
}

export interface Appeal {
  reason: string;
  criterionId?: string;
  createdAt: string;
  status: "open" | "resolved";
  response?: string;
  resolvedAt?: string;
  previousTotal?: number;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt: string;
  source: "text" | "upload" | "drive";
  text: string; // extracted / typed answer text (frozen at submission)
  fileName?: string;
  filePath?: string;
  driveFileId?: string;
  status: "submitted" | "ai_graded" | "published";
  aiResult?: AiGradeResult;
  final?: FinalGrade;
  appeal?: Appeal;
}

export interface DB {
  users: User[];
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  meta: { aiCalls: { date: string; count: number }; seededAt: string };
}
