import { setPrivacy } from "@/app/actions";
import { Shell } from "@/components/Shell";
import { ThemePicker } from "@/components/ThemePicker";
import { requireUser } from "@/lib/session";

export default async function Profile() {
  const me = await requireUser("student");
  return (
    <Shell user={me} active="/student/profile">
      <h1 className="font-display text-2xl font-bold">Pick your league</h1>
      <p className="text-sm text-muted">Same grades, your style. Your teacher may set one theme for a whole class.</p>
      <div className="mt-5">
        <ThemePicker current={me.themeId} />
      </div>

      <form action={setPrivacy} className="card mt-6 max-w-xl space-y-4 p-5">
        <h2 className="font-display font-bold">Privacy</h2>
        <label className="block text-sm font-semibold">
          Leaderboard nickname
          <input name="nickname" defaultValue={me.nickname} className="input mt-1" maxLength={20} />
        </label>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" name="show" defaultChecked={me.showOnLeaderboard} className="h-4 w-4" />
          Show me on class leaderboards (otherwise you appear as “Private player”)
        </label>
        <p className="text-xs text-muted">Classmates only ever see nicknames. Real names and marks are visible only to you and your teachers.</p>
        <button className="btn btn-primary">Save</button>
      </form>
    </Shell>
  );
}
