/**
 * Data awal & contoh. Aman dijalankan berulang (upsert).
 *   npm run db:seed
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  // Broker
  const xm = await db.broker.upsert({
    where: { name: "XM" },
    create: { name: "XM", ibLink: "https://example.com/ganti-link-ib-xm", sortOrder: 1 },
    update: {},
  });
  const tmgm = await db.broker.upsert({
    where: { name: "TMGM" },
    create: { name: "TMGM", ibLink: "https://example.com/ganti-link-ib-tmgm", sortOrder: 2 },
    update: {},
  });

  // Produk EA (MT4 aktif, MT5 segera hadir)
  const eaMt4 = await db.product.upsert({
    where: { slug: "ea-miya-mt4" },
    create: {
      type: "EA",
      name: "EA Miya MT4",
      slug: "ea-miya-mt4",
      shortDesc: "Expert Advisor untuk MetaTrader 4, berjalan otomatis 24 jam.",
      body: "Deskripsi lengkap EA Miya MT4. Ganti teks ini dari panel admin.",
      status: "ACTIVE",
      sortOrder: 1,
      platform: "MT4",
      priceIb: 250_000,
      priceNonIb: 400_000,
      minCapital: 5_000_000,
      durations: {
        create: [
          { months: 1, discountPercent: 0 },
          { months: 3, discountPercent: 5 },
          { months: 6, discountPercent: 10 },
          { months: 12, discountPercent: 15 },
        ],
      },
      brokers: { create: [{ brokerId: xm.id }, { brokerId: tmgm.id }] },
    },
    update: {},
  });

  await db.product.upsert({
    where: { slug: "ea-miya-mt5" },
    create: {
      type: "EA",
      name: "EA Miya MT5",
      slug: "ea-miya-mt5",
      shortDesc: "Versi MetaTrader 5.",
      status: "COMING_SOON",
      sortOrder: 2,
      platform: "MT5",
      priceIb: 250_000,
      priceNonIb: 400_000,
      durations: { create: [{ months: 1 }, { months: 3, discountPercent: 5 }] },
    },
    update: {},
  });

  await db.product.upsert({
    where: { slug: "copytrade-xm" },
    create: {
      type: "COPYTRADE",
      name: "Copytrade XM",
      slug: "copytrade-xm",
      shortDesc: "Ikuti strategi kami langsung di platform copytrade XM.",
      body: "Penjelasan strategi copytrade. Ganti dari panel admin.",
      status: "ACTIVE",
      sortOrder: 3,
      brokerId: xm.id,
      copytradeLink: "https://example.com/ganti-link-strategi-xm",
      instructions: "1. Buka akun XM lewat link IB kami.\n2. Klik tombol Follow Strategi.\n3. Atur alokasi modal di platform XM.",
      feeNote: "Fee copytrade diatur oleh platform XM.",
    },
    update: {},
  });

  // Konten landing contoh
  if ((await db.faq.count()) === 0) {
    await db.faq.createMany({
      data: [
        { question: "Apa itu EA?", answer: "Expert Advisor adalah program trading otomatis yang berjalan di MetaTrader.", sortOrder: 1 },
        { question: "Bagaimana cara pembayaran?", answer: "Transfer bank manual. Setelah transfer, unggah bukti di member area.", sortOrder: 2 },
        { question: "Apakah bisa refund?", answer: "Semua pembelian EA bersifat final dan tidak dapat di-refund.", sortOrder: 3 },
        { question: "Apa bedanya harga Under IB dan Non-IB?", answer: "Akun yang dibuka lewat link IB kami mendapat harga khusus setelah diverifikasi.", sortOrder: 4 },
      ],
    });
  }

  if ((await db.performanceResult.count()) === 0) {
    await db.performanceResult.create({
      data: {
        productId: eaMt4.id,
        kind: "BACKTEST",
        title: "Backtest EURUSD 2023–2025",
        period: "Jan 2023 – Des 2025",
        profitPct: 142.5,
        maxDrawdown: 18.2,
        winRate: 64.3,
        profitFactor: 1.72,
        equityJson: [
          { t: "2023-01", v: 10000 }, { t: "2023-06", v: 11800 }, { t: "2023-12", v: 13400 },
          { t: "2024-06", v: 16100 }, { t: "2024-12", v: 18900 }, { t: "2025-06", v: 21700 }, { t: "2025-12", v: 24250 },
        ],
      },
    });
  }

  // Kategori artikel
  for (const [name, slug] of [
    ["Edukasi Forex", "edukasi-forex"],
    ["Update Produk", "update-produk"],
    ["Analisa", "analisa"],
  ]) {
    await db.category.upsert({ where: { slug }, create: { name, slug }, update: {} });
  }

  // Pengaturan awal
  await db.setting.upsert({ where: { key: "payDeadlineHours" }, create: { key: "payDeadlineHours", value: 24 }, update: {} });
  await db.setting.upsert({ where: { key: "banks" }, create: { key: "banks", value: [] }, update: {} });

  console.log("Seed selesai.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
