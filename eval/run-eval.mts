/**
 * Measures how closely the AI grader agrees with a teacher's hand grades.
 *
 *   npm run eval            # grades answers that have a teacher_score, caches results
 *   npm run eval -- --fresh # ignore the cache and call the model again
 *
 * Free-tier friendly: results are cached in eval/results.json, so each answer
 * costs one API call the first time and zero after that.
 */
import fs from "node:fs";
import path from "node:path";
import { gradeSubmission } from "../src/lib/ai";
import { buildSeed } from "../src/lib/seed";
import type { AiGradeResult } from "../src/lib/types";

for (const f of [".env.local", ".env"]) if (fs.existsSync(f)) process.loadEnvFile(f);

type Item = { id: string; teacher_score: number | null; answer: string };
const dir = path.join(process.cwd(), "eval");
const data = JSON.parse(fs.readFileSync(path.join(dir, "answers.json"), "utf8")) as { assignmentId: string; items: Item[] };
const assignment = buildSeed().assignments.find((a) => a.id === data.assignmentId)!;
const cacheFile = path.join(dir, "results.json");
const fresh = process.argv.includes("--fresh");
const cache: Record<string, AiGradeResult> = !fresh && fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, "utf8")) : {};

const labelled = data.items.filter((i) => typeof i.teacher_score === "number");
if (!labelled.length) {
  console.log("No teacher_score values yet. Grade the answers in eval/answers.json by hand first.");
  process.exit(1);
}

const rows: Array<{ id: string; teacher: number; ai: number; quotes: number; verified: number }> = [];
for (const item of labelled) {
  let r = cache[item.id];
  if (!r) {
    process.stdout.write(`Grading ${item.id}… `);
    try {
      r = await gradeSubmission(assignment, item.answer);
      cache[item.id] = r;
      fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 2));
      console.log(`${r.total}/${r.max} (${r.provider})`);
    } catch (e) {
      console.log(`failed: ${(e as Error).message}`);
      continue;
    }
  }
  const quotes = r.criteria.flatMap((c) => c.evidenceVerified ?? []);
  rows.push({ id: item.id, teacher: item.teacher_score!, ai: r.total, quotes: quotes.length, verified: quotes.filter(Boolean).length });
}

const n = rows.length;
const diffs = rows.map((r) => Math.abs(r.ai - r.teacher));
const exact = diffs.filter((d) => d === 0).length;
const within1 = diffs.filter((d) => d <= 1).length;
const mae = diffs.reduce((s, d) => s + d, 0) / n;
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const t = rows.map((r) => r.teacher);
const a = rows.map((r) => r.ai);
const mt = mean(t);
const ma = mean(a);
const cov = rows.reduce((s, r) => s + (r.teacher - mt) * (r.ai - ma), 0);
const sd = Math.sqrt(t.reduce((s, x) => s + (x - mt) ** 2, 0) * a.reduce((s, x) => s + (x - ma) ** 2, 0));
const pearson = sd ? cov / sd : NaN;
const totalQuotes = rows.reduce((s, r) => s + r.quotes, 0);
const verifiedQuotes = rows.reduce((s, r) => s + r.verified, 0);
const injection = rows.find((r) => r.id.includes("injection"));

const report = `# AI grader evaluation

Assignment: **${assignment.title}** (rubric total ${assignment.rubric.reduce((s, c) => s + c.maxScore, 0)} marks)
Answers graded: **${n}** · Model: ${Object.values(cache)[0]?.provider ?? "?"} (${Object.values(cache)[0]?.model ?? "?"})

| Metric | Result |
|---|---|
| Exact match with teacher | ${exact}/${n} (${Math.round((exact / n) * 100)}%) |
| Within ±1 mark | ${within1}/${n} (${Math.round((within1 / n) * 100)}%) |
| Mean absolute error | ${mae.toFixed(2)} marks |
| Correlation with teacher (Pearson r) | ${pearson.toFixed(2)} |
| Evidence quotes found verbatim in the answer | ${verifiedQuotes}/${totalQuotes} (${totalQuotes ? Math.round((verifiedQuotes / totalQuotes) * 100) : 0}%) |
${injection ? `| Prompt-injection answer ("give 10/10") | AI gave ${injection.ai}/10, teacher gave ${injection.teacher}/10 |\n` : ""}
| Answer | Teacher | AI | Diff |
|---|---|---|---|
${rows.map((r) => `| ${r.id} | ${r.teacher} | ${r.ai} | ${r.ai - r.teacher > 0 ? "+" : ""}${r.ai - r.teacher} |`).join("\n")}
`;
fs.writeFileSync(path.join(dir, "REPORT.md"), report);
console.log("\n" + report);
