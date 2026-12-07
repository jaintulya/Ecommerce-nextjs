export default function ProductDetailLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Top Bar Skeleton */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
        <div className="flex items-center gap-3">
          <div className="h-8 bg-zinc-200 rounded-lg w-20" />
          <div className="h-4 bg-zinc-200 rounded w-16" />
        </div>
        <div className="h-6 bg-zinc-200 rounded-full w-36" />
      </div>

      {/* Main Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Visual Artwork Skeleton */}
        <div className="lg:col-span-6 space-y-4">
          <div className="w-full h-80 sm:h-96 rounded-3xl bg-zinc-200 flex flex-col items-center justify-center p-8">
            <div className="w-32 h-32 rounded-2xl bg-zinc-300" />
            <div className="h-4 bg-zinc-300 rounded w-24 mt-4" />
          </div>
          <div className="h-10 bg-zinc-100 rounded-xl" />
        </div>

        {/* Right Column: Info & Actions Skeleton */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="h-3 bg-zinc-200 rounded w-32" />
            <div className="h-8 bg-zinc-300 rounded w-3/4" />
            <div className="h-4 bg-zinc-200 rounded w-48" />
            <div className="h-8 bg-zinc-200 rounded w-28 pt-2" />
            <div className="space-y-2 pt-2">
              <div className="h-3.5 bg-zinc-200 rounded w-full" />
              <div className="h-3.5 bg-zinc-200 rounded w-5/6" />
            </div>
          </div>

          <div className="border-t border-zinc-200 pt-6 space-y-5">
            {/* Variants skeleton */}
            <div className="space-y-2">
              <div className="h-3 bg-zinc-200 rounded w-28" />
              <div className="flex gap-2">
                <div className="h-10 bg-zinc-200 rounded-xl w-32" />
                <div className="h-10 bg-zinc-200 rounded-xl w-32" />
              </div>
            </div>

            {/* Quantity skeleton */}
            <div className="h-10 bg-zinc-200 rounded-xl w-36" />

            {/* Add to cart skeleton */}
            <div className="h-12 bg-zinc-300 rounded-xl w-full" />
          </div>

          {/* Accordion skeleton */}
          <div className="pt-4 space-y-3">
            <div className="h-12 bg-zinc-100 rounded-xl" />
            <div className="h-12 bg-zinc-100 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
