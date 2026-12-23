"use client";

export function SkeletonDashboard() {
  return (
    <div className="space-y-6" aria-label="성적 데이터 불러오는 중">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3"
          >
            <div className="flex justify-between items-center">
              <div className="h-4 w-20 rounded-md animate-shimmer" />
              <div className="h-9 w-9 rounded-xl animate-shimmer" />
            </div>
            <div className="h-8 w-24 rounded-md animate-shimmer" />
            <div className="h-2 w-full rounded-full animate-shimmer" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="h-6 w-40 rounded-md animate-shimmer" />
          <div className="h-[260px] w-full rounded-xl animate-shimmer" />
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="h-6 w-36 rounded-md animate-shimmer" />
          <div className="h-11 w-full rounded-xl animate-shimmer" />
          <div className="h-11 w-full rounded-xl animate-shimmer" />
          <div className="h-24 w-full rounded-xl animate-shimmer" />
        </div>
      </div>
    </div>
  );
}
