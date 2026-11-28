/**
 * Menampilkan teks panjang dari admin (deskripsi produk, instruksi) sebagai paragraf.
 * Sengaja teks biasa (bukan HTML) agar aman dari XSS; editor visual untuk artikel dibuat terpisah di M12.
 */
export function RichText({ text, className = "" }: { text: string | null | undefined; className?: string }) {
  if (!text?.trim()) return null;
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <div className={`space-y-4 text-sm leading-relaxed text-slate-700 sm:text-base ${className}`}>
      {blocks.map((b, i) => (
        <p key={i} className="whitespace-pre-line">
          {b}
        </p>
      ))}
    </div>
  );
}
