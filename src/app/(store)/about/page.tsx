import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-10">
      <div className="pb-6 border-b border-zinc-200">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-800 text-xs font-semibold mb-3 border border-zinc-200">
          <span>Route: /about</span>
          <span>•</span>
          <span className="font-mono text-emerald-700">Static Rendering</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
          About NovaMarket Atelier
        </h1>
        <p className="text-sm text-zinc-600 mt-2">
          Curated hardware, audiophile acoustics, and minimal living tools engineered for longevity.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-2">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center text-lg font-bold">
            🌿
          </div>
          <h3 className="text-base font-bold text-zinc-900">Sustainable Origin</h3>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Every component is sourced from certified manufacturers adhering to carbon-neutral assembly.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-2">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center text-lg font-bold">
            ⚖️
          </div>
          <h3 className="text-base font-bold text-zinc-900">Proven Longevity</h3>
          <p className="text-xs text-zinc-600 leading-relaxed">
            All 6,100+ catalog articles undergo stress evaluation and are backed by 2-year warranties.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-2">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center text-lg font-bold">
            ⚡
          </div>
          <h3 className="text-base font-bold text-zinc-900">Pay on Delivery</h3>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Transparent Cash on Delivery ordering with 7-day hassle-free returns and real-time order tracking.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-xs space-y-4">
        <h2 className="text-lg font-bold text-zinc-950">Our Crafting Philosophy</h2>
        <p className="text-sm text-zinc-600 leading-relaxed">
          We believe in items that develop character through daily touch rather than obsolescence. From beryllium acoustic drivers to Grade 5 titanium horology cases, each item is refined until nothing extraneous remains.
        </p>
        <div className="pt-2">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-950 hover:underline"
          >
            <span>Explore our full catalog</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
