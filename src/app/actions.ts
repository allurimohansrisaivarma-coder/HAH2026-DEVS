"use server";

import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { gradeSubmission } from "@/lib/ai";
import { readDB, resetDB, updateDB, UPLOAD_DIR } from "@/lib/db";
import { extractText } from "@/lib/extract";
import { requireUser } from "@/lib/session";
import { THEMES } from "@/lib/themes";
import type { CriterionResult, RubricCriterion, Submission } from "@/lib/types";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export async function login(userId: string) {
  const user = readDB().users.find((u) => u.id === userId);
  if (!user) return;
  (await cookies()).set("uid", user.id, { httpOnly: true, sameSite: "lax", path: "/" });
  redirect(user.role === "teacher" ? "/teacher" : "/student");
}

export async function logout() {
  (await cookies()).delete("uid");
  redirect("/login");
}

export async function setTheme(themeId: string) {
  const me = await requireUser("student");
  const theme = THEMES.find((t) => t.id === themeId);
  if (!theme) return;
  updateDB((db) => {
    const u = db.users.find((x) => x.id === me.id)!;
    u.themeId = themeId;
    u.avatar = theme.emoji; // the avatar follows the league
  });
  revalidatePath("/", "layout");
}

export async function setPrivacy(formData: FormData) {
  const me = await requireUser("student");
  const nickname = String(formData.get("nickname") ?? "").trim().slice(0, 20);
  const show = formData.get("show") === "on";
  updateDB((db) => {
    const u = db.users.find((x) => x.id === me.id)!;
    if (nickname) u.nickname = nickname;
    u.showOnLeaderboard = show;
  });
  revalidatePath("/", "layout");
}

// ---------- Student: submit ----------

export type SubmitState = { error?: string; ok?: boolean };

function saveSubmission(sub: Omit<Submission, "id" | "status" | "submittedAt">) {
  updateDB((db) => {
    // Re-submitting before grading replaces the previous attempt
    db.submissions = db.submissions.filter(
      (s) => !(s.assignmentId === sub.assignmentId && s.studentId === sub.studentId && s.status === "submitted"),
    );
    db.submissions.push({ ...sub, id: `sub-${uid()}`, status: "submitted", submittedAt: new Date().toISOString() });
  });
}

/** Same rules for every submit path: enrolled, before the deadline, not graded yet. */
function submitBlocked(db: ReturnType<typeof readDB>, assignmentId: string, me: { id: string; courseIds: string[] }): string | null {
  const a = db.assignments.find((x) => x.id === assignmentId);
  if (!a || !me.courseIds.includes(a.courseId)) return "Assignment not found.";
  if (Date.now() > new Date(a.deadline).getTime()) return "The deadline has passed. This assignment is closed.";
  if (db.submissions.some((s) => s.assignmentId === a.id && s.studentId === me.id && s.status !== "submitted"))
    return "This assignment has already been graded.";
  return null;
}

export async function submitWork(_prev: SubmitState, formData: FormData): Promise<SubmitState> {
  const me = await requireUser("student");
  const assignmentId = String(formData.get("assignmentId"));
  const db = readDB();
  const a = db.assignments.find((x) => x.id === assignmentId);
  const blocked = submitBlocked(db, assignmentId, me);
  if (blocked || !a) return { error: blocked ?? "Assignment not found." };

  const typed = String(formData.get("text") ?? "").trim();
  const file = formData.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > 10 * 1024 * 1024) return { error: "File is larger than 10 MB." };
    const buf = Buffer.from(await file.arrayBuffer());
    const ext = path.extname(file.name) || ".bin";
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const stored = path.join(UPLOAD_DIR, `${a.id}-${me.id}-${Date.now()}${ext}`);
    fs.writeFileSync(stored, buf);
    let text = "";
    try {
      text = await extractText(buf, file.name, file.type);
    } catch {
      text = "";
    }
    saveSubmission({ assignmentId: a.id, studentId: me.id, source: "upload", text: [typed, text].filter(Boolean).join("\n\n"), fileName: file.name, filePath: path.relative(process.cwd(), stored) });
  } else if (typed) {
    saveSubmission({ assignmentId: a.id, studentId: me.id, source: "text", text: typed });
  } else {
    return { error: "Write your answer or attach a file." };
  }
  revalidatePath(`/student/assignments/${a.id}`);
  revalidatePath("/student");
  return { ok: true };
}

/** Google Drive: freeze a copy of the picked file at submission time. */
export async function submitFromDrive(assignmentId: string, fileId: string, fileName: string, mimeType: string, accessToken: string): Promise<SubmitState> {
  const me = await requireUser("student");
  const db = readDB();
  const a = db.assignments.find((x) => x.id === assignmentId);
  const blocked = submitBlocked(db, assignmentId, me);
  if (blocked || !a) return { error: blocked ?? "Assignment not found." };
  if (!/^[\w-]+$/.test(fileId)) return { error: "Invalid file." };

  const isGoogleDoc = mimeType === "application/vnd.google-apps.document";
  const url = isGoogleDoc
    ? `https://www.googleapis.com/drive/v3/files/${fileId}/export?mimeType=text/plain`
    : `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
  const res = await fetch(url, { headers: { authorization: `Bearer ${accessToken}` } });
  if (!res.ok) return { error: `Could not read the file from Google Drive (${res.status}).` };
  const buf = Buffer.from(await res.arrayBuffer());
  const name = isGoogleDoc ? `${fileName}.txt` : fileName;
  const ext = path.extname(name) || ".bin";
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const stored = path.join(UPLOAD_DIR, `${a.id}-${me.id}-${Date.now()}${ext}`);
  fs.writeFileSync(stored, buf);
  let text = "";
  try {
    text = await extractText(buf, name, isGoogleDoc ? "text/plain" : mimeType);
  } catch {
    text = "";
  }
  saveSubmission({ assignmentId: a.id, studentId: me.id, source: "drive", text, fileName, filePath: path.relative(process.cwd(), stored), driveFileId: fileId });
  revalidatePath(`/student/assignments/${a.id}`);
  revalidatePath("/student");
  return { ok: true };
}

export async function raiseAppeal(formData: FormData) {
  const me = await requireUser("student");
  const submissionId = String(formData.get("submissionId"));
  const reason = String(formData.get("reason") ?? "").trim();
  const criterionId = String(formData.get("criterionId") ?? "") || undefined;
  if (!reason) return;
  updateDB((db) => {
    const s = db.submissions.find((x) => x.id === submissionId && x.studentId === me.id);
    if (!s || s.status !== "published" || s.appeal?.status === "open") return;
    s.appeal = { reason, criterionId, createdAt: new Date().toISOString(), status: "open" };
  });
  revalidatePath("/", "layout");
}

// ---------- Teacher ----------

async function teacherOwns(submissionId: string) {
  const me = await requireUser("teacher");
  const db = readDB();
  const s = db.submissions.find((x) => x.id === submissionId);
  const a = s && db.assignments.find((x) => x.id === s.assignmentId);
  const c = a && db.courses.find((x) => x.id === a.courseId);
  if (!s || !a || !c || c.teacherId !== me.id) throw new Error("Not allowed");
  return { me, s, a };
}

export type GradeState = { error?: string };

export async function gradeWithAI(submissionId: string): Promise<GradeState> {
  const { s, a } = await teacherOwns(submissionId);
  if (!process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY)
    return { error: "No AI key configured. Add GEMINI_API_KEY or GROQ_API_KEY to .env and restart." };
  const limit = Number(process.env.AI_DAILY_LIMIT || 20);
  const { aiCalls } = readDB().meta;
  if (aiCalls.date === new Date().toISOString().slice(0, 10) && aiCalls.count >= limit)
    return { error: `Daily AI limit reached (${limit}). Grade this one by hand, or try again tomorrow.` };
  try {
    const result = await gradeSubmission(a, s.text);
    updateDB((db) => {
      const today = new Date().toISOString().slice(0, 10);
      if (db.meta.aiCalls.date !== today) db.meta.aiCalls = { date: today, count: 0 };
      db.meta.aiCalls.count += 1;
      const sub = db.submissions.find((x) => x.id === submissionId)!;
      sub.aiResult = result;
      if (sub.status === "submitted") sub.status = "ai_graded";
    });
  } catch (e) {
    updateDB((db) => {
      const today = new Date().toISOString().slice(0, 10);
      if (db.meta.aiCalls.date !== today) db.meta.aiCalls = { date: today, count: 0 };
      db.meta.aiCalls.count += 1;
    });
    return { error: (e as Error).message };
  }
  revalidatePath(`/teacher/review/${submissionId}`);
  revalidatePath(`/teacher/assignments/${a.id}`);
  return {};
}

function readCriteria(formData: FormData, rubric: RubricCriterion[], base?: CriterionResult[]): CriterionResult[] {
  return rubric.map((c) => {
    const prev = base?.find((x) => x.criterionId === c.id);
    const raw = Number(formData.get(`score_${c.id}`));
    return {
      criterionId: c.id,
      score: Number.isFinite(raw) ? Math.max(0, Math.min(c.maxScore, Math.round(raw))) : prev?.score ?? 0,
      remark: String(formData.get(`remark_${c.id}`) ?? prev?.remark ?? ""),
      evidence: prev?.evidence ?? [],
      evidenceVerified: prev?.evidenceVerified,
    };
  });
}

export async function publishGrade(formData: FormData) {
  const submissionId = String(formData.get("submissionId"));
  const { s, a } = await teacherOwns(submissionId);
  const criteria = readCriteria(formData, a.rubric, s.aiResult?.criteria);
  updateDB((db) => {
    const sub = db.submissions.find((x) => x.id === submissionId)!;
    sub.final = {
      criteria,
      feedback: String(formData.get("feedback") ?? ""),
      total: criteria.reduce((t, c) => t + c.score, 0),
      max: a.rubric.reduce((t, c) => t + c.maxScore, 0),
      publishedAt: new Date().toISOString(),
      gradedBy: s.aiResult ? "ai+teacher" : "teacher",
    };
    sub.status = "published";
  });
  revalidatePath("/", "layout");
  redirect(`/teacher/assignments/${a.id}?published=${submissionId}`);
}

export async function resolveAppeal(formData: FormData) {
  const submissionId = String(formData.get("submissionId"));
  const { s, a } = await teacherOwns(submissionId);
  if (!s.final || !s.appeal) return;
  const criteria = readCriteria(formData, a.rubric, s.final.criteria);
  updateDB((db) => {
    const sub = db.submissions.find((x) => x.id === submissionId)!;
    const previousTotal = sub.final!.total;
    sub.final = { ...sub.final!, criteria, total: criteria.reduce((t, c) => t + c.score, 0) };
    sub.appeal = {
      ...sub.appeal!,
      status: "resolved",
      response: String(formData.get("response") ?? ""),
      resolvedAt: new Date().toISOString(),
      previousTotal,
    };
  });
  revalidatePath("/", "layout");
  redirect("/teacher/appeals");
}

export async function createAssignment(formData: FormData) {
  const me = await requireUser("teacher");
  const courseId = String(formData.get("courseId"));
  const db = readDB();
  const course = db.courses.find((c) => c.id === courseId && c.teacherId === me.id);
  if (!course) return;
  const names = formData.getAll("c_name").map(String);
  const descs = formData.getAll("c_desc").map(String);
  const maxes = formData.getAll("c_max").map(Number);
  const rubric: RubricCriterion[] = names
    .map((n, i) => ({ id: `c${i + 1}`, name: n.trim(), description: (descs[i] ?? "").trim(), maxScore: Math.max(1, Math.round(maxes[i] || 1)) }))
    .filter((c) => c.name);
  const deadline = new Date(String(formData.get("deadline")));
  if (!rubric.length || Number.isNaN(deadline.getTime())) return;
  const id = `${courseId}-${uid()}`;
  updateDB((d) => {
    d.assignments.push({
      id,
      courseId,
      title: String(formData.get("title") ?? "Untitled").trim(),
      description: String(formData.get("description") ?? "").trim(),
      rubric,
      deadline: deadline.toISOString(),
      aiGrading: formData.get("aiGrading") === "on",
      createdAt: new Date().toISOString(),
    });
  });
  revalidatePath("/", "layout");
  redirect(`/teacher/assignments/${id}`);
}

export async function setCourseTheme(formData: FormData) {
  const me = await requireUser("teacher");
  const courseId = String(formData.get("courseId"));
  const mode = formData.get("mode") === "fixed" ? "fixed" : "student";
  const themeId = String(formData.get("themeId") ?? "");
  updateDB((db) => {
    const c = db.courses.find((x) => x.id === courseId && x.teacherId === me.id);
    if (!c) return;
    c.themeMode = mode;
    c.fixedThemeId = mode === "fixed" && THEMES.some((t) => t.id === themeId) ? themeId : undefined;
  });
  revalidatePath("/", "layout");
}

export async function updateMaterials(formData: FormData) {
  const me = await requireUser("teacher");
  const courseId = String(formData.get("courseId"));
  updateDB((db) => {
    const c = db.courses.find((x) => x.id === courseId && x.teacherId === me.id);
    if (!c) return;
    for (const m of c.materials) {
      const url = String(formData.get(`url_${m.category}`) ?? "").trim();
      if (url.startsWith("https://drive.google.com/")) m.driveUrl = url;
    }
  });
  revalidatePath("/", "layout");
}

export async function resetDemo() {
  await requireUser();
  resetDB();
  revalidatePath("/", "layout");
  redirect("/login");
}
