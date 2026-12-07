export default function AccountLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-zinc-200 rounded w-56" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="h-28 bg-zinc-100 rounded-2xl" />
        <div className="h-28 bg-zinc-100 rounded-2xl" />
        <div className="h-28 bg-zinc-100 rounded-2xl" />
      </div>
      <div className="h-64 bg-zinc-100 rounded-2xl" />
    </div>
  );
}
