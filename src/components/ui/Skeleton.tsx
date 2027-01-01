export function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-slate-200/75 dark:bg-white/[0.08] ${className}`}
      aria-hidden="true"
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-2">
          <SkeletonBlock className="h-7 w-56" />
          <SkeletonBlock className="mt-2.5 h-4 w-72" />
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <SkeletonBlock className="h-16 rounded-2xl" />
            <SkeletonBlock className="h-16 rounded-2xl" />
            <SkeletonBlock className="h-16 rounded-2xl" />
            <SkeletonBlock className="h-16 rounded-2xl" />
          </div>
        </div>
        <div className="glass-panel flex items-center justify-between gap-4 rounded-3xl p-6">
          <div className="space-y-2">
            <SkeletonBlock className="h-5 w-28" />
            <SkeletonBlock className="h-4 w-20" />
          </div>
          <SkeletonBlock className="h-[116px] w-[116px] rounded-full" />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="glass-panel rounded-3xl p-6 space-y-3">
          <SkeletonBlock className="h-5 w-40" />
          <SkeletonBlock className="h-16 rounded-2xl" />
          <SkeletonBlock className="h-16 rounded-2xl" />
        </div>
        <div className="glass-panel rounded-3xl p-6 space-y-3">
          <SkeletonBlock className="h-5 w-40" />
          <SkeletonBlock className="h-14 rounded-2xl" />
          <SkeletonBlock className="h-14 rounded-2xl" />
          <SkeletonBlock className="h-14 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="glass-panel flex items-center gap-4 rounded-2xl p-4">
          <SkeletonBlock className="h-6 w-6 rounded-full" />
          <div className="flex-1 space-y-2">
            <SkeletonBlock className="h-4 w-3/5" />
            <SkeletonBlock className="h-3 w-2/5" />
          </div>
          <SkeletonBlock className="h-8 w-16 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

export function NotesSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="glass-panel space-y-3 rounded-2xl p-5">
          <SkeletonBlock className="h-5 w-2/3" />
          <SkeletonBlock className="h-3 w-1/3" />
          <SkeletonBlock className="h-16 w-full" />
        </div>
      ))}
    </div>
  );
}
