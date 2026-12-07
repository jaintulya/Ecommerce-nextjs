export default function ProductsLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Route Badge and Header Skeleton */}
      <div className="pb-6 border-b border-zinc-200">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-200 w-48 h-6 mb-3" />
        <div className="h-8 bg-zinc-200 rounded-lg w-64 mb-2" />
        <div className="h-4 bg-zinc-100 rounded-md w-96 max-w-full" />
      </div>

      {/* Query Bar Skeleton */}
      <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-xs space-y-4">
        <div className="h-3 bg-zinc-200 rounded w-40" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-100 space-y-2">
              <div className="h-2.5 bg-zinc-200 rounded w-16" />
              <div className="h-4 bg-zinc-200 rounded w-28" />
            </div>
          ))}
        </div>
      </div>

      {/* Catalog Grid Skeleton */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="h-6 bg-zinc-200 rounded w-36" />
          <div className="h-4 bg-zinc-100 rounded w-28" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-2xl p-5 bg-white border border-zinc-200/80 shadow-xs flex flex-col justify-between h-72"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-4 bg-zinc-100 rounded-full w-20" />
                  <div className="h-3 bg-zinc-100 rounded w-12" />
                </div>
                <div className="h-3 bg-zinc-100 rounded w-24" />
                <div className="h-5 bg-zinc-200 rounded w-3/4" />
                <div className="space-y-1.5">
                  <div className="h-3 bg-zinc-100 rounded w-full" />
                  <div className="h-3 bg-zinc-100 rounded w-5/6" />
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 flex items-center justify-between">
                <div className="h-6 bg-zinc-200 rounded w-20" />
                <div className="h-8 bg-zinc-200 rounded-lg w-28" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
