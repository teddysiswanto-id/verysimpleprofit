import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { RISK_DISCLAIMER } from "@/content/site";

export const metadata: Metadata = { title: "Disclaimer Risiko", alternates: { canonical: "/disclaimer" } };

export default function DisclaimerPage() {
  return (
    <LegalPage title="Disclaimer Risiko" updated="28 November 2026">
      <p>{RISK_DISCLAIMER}</p>
      <h2>Hal yang perlu Anda pahami</h2>
      <ul>
        <li>Trading Forex, emas, dan instrumen berleverage dapat menyebabkan kerugian melebihi perkiraan dalam waktu singkat.</li>
        <li>Backtest adalah simulasi pada data historis. Hasil nyata dapat berbeda karena spread, slippage, eksekusi broker, dan kondisi pasar.</li>
        <li>Kinerja akun live di masa lalu bukan jaminan kinerja di masa depan.</li>
        <li>EA dan copytrade tidak menghilangkan risiko; keduanya hanya menjalankan strategi secara otomatis tanpa perlu analisa sendiri.</li>
        <li>Konten di situs ini bersifat informasi dan edukasi, bukan saran investasi atau ajakan untuk berinvestasi.</li>
        <li>Pastikan broker yang Anda gunakan memiliki izin yang sesuai dan Anda memahami ketentuan akunnya.</li>
      </ul>
    </LegalPage>
  );
}
