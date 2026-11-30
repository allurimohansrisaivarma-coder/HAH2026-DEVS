import { createAssignment } from "@/app/actions";
import { RubricEditor } from "@/components/RubricEditor";
import { Shell } from "@/components/Shell";
import { readDB } from "@/lib/db";
import { requireUser } from "@/lib/session";

export default async function NewAssignment({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const { course } = await searchParams;
  const me = await requireUser("teacher");
  const courses = readDB().courses.filter((c) => c.teacherId === me.id);
  const d = new Date(Date.now() + 7 * 86_400_000);
  d.setHours(23, 59, 0, 0);
  const defaultDeadline = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  return (
    <Shell user={me} active="/teacher/assignments/new">
      <h1 className="font-display text-2xl font-bold">New assignment</h1>
      <p className="text-sm text-muted">The rubric is what the AI grades against, so be specific.</p>
      <form action={createAssignment} className="card mt-5 max-w-3xl space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">
            Course & section
            <select name="courseId" defaultValue={course} className="input mt-1">
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name} · {c.section}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Deadline
            <input type="datetime-local" name="deadline" defaultValue={defaultDeadline} required className="input mt-1" />
          </label>
        </div>
        <label className="block text-sm font-semibold">
          Title
          <input name="title" required className="input mt-1" placeholder="e.g. Explain photosynthesis to a farmer" />
        </label>
        <label className="block text-sm font-semibold">
          Task description
          <textarea name="description" rows={3} className="input mt-1" placeholder="What should students do?" />
        </label>
        <div>
          <div className="mb-2 text-sm font-semibold">Rubric</div>
          <RubricEditor />
        </div>
        <label className="flex items-center gap-3 rounded-xl bg-brand-soft p-3 text-sm">
          <input type="checkbox" name="aiGrading" defaultChecked className="h-4 w-4" />
          <span>
            <b>✨ AI-assisted grading</b>: AI drafts scores, remarks and evidence. You approve every grade before students see it.
          </span>
        </label>
        <button className="btn btn-primary">Create assignment</button>
      </form>
    </Shell>
  );
}
