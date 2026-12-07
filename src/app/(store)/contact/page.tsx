import ContactForm from "@/components/ContactForm";

export default function ContactPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="mb-8 pb-6 border-b border-zinc-200">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-800 text-xs font-semibold mb-3 border border-zinc-200">
          <span>Route: /contact</span>
          <span>•</span>
          <span className="font-mono text-emerald-700">Static Rendering</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
          Contact Concierge
        </h1>
        <p className="text-sm text-zinc-600 mt-2">
          Need assistance with an order, warranty claim, or return? Reach our team below.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-xs">
        <ContactForm />
      </div>
    </div>
  );
}
