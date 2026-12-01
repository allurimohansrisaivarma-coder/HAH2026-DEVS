/* Shown instantly while a page streams in, so navigation never feels frozen. */
export function PageSkeleton() {
  return (
    <div className="min-h-dvh" aria-busy="true" aria-label="Loading">
      <div className="h-16 border-b border-line bg-white/80" />
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <div className="skeleton h-8 w-64" />
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <div className="skeleton h-44" />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="skeleton h-28" />
              <div className="skeleton h-28" />
              <div className="skeleton h-28" />
              <div className="skeleton h-28" />
            </div>
          </div>
          <div className="space-y-5">
            <div className="skeleton h-56" />
            <div className="skeleton h-40" />
          </div>
        </div>
      </div>
    </div>
  );
}
