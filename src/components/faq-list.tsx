export function FaqList({ items }: { items: { id: string; question: string; answer: string }[] }) {
  if (!items.length) return <p className="text-sm text-muted">FAQ belum tersedia.</p>;
  return (
    <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
      {items.map((f) => (
        <details key={f.id} className="group p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
            {f.question}
            <span aria-hidden className="text-xl text-muted transition group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}
