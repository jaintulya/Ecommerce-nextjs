export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-slate-200 rounded w-64" />
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="h-24 bg-white rounded-2xl border border-slate-200" />
        ))}
      </div>
      <div className="h-80 bg-white rounded-2xl border border-slate-200" />
    </div>
  );
}
