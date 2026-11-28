import { describe, expect, it } from "vitest";
import { addDays, addMonthsClamped, diffDays, todayWib } from "../src/lib/domain/dates";
import { calculatePrice, pickUniqueCode } from "../src/lib/domain/pricing";
import { computeActivation, computeEndDate, daysLeft, dueReminders, nextLicenseStatus } from "../src/lib/domain/license";
import { checkSwap, nextSwapDate } from "../src/lib/domain/swap";
import { canTransition, initialStatus } from "../src/lib/domain/order-status";
import { checkUpload, normalizeWhatsapp, orderFormSchema, slugify } from "../src/lib/domain/validation";
import { allAccountsVerified, buildOrderNumber } from "../src/lib/domain/order-number";
import { parseBanks, parseDurations, parseEquity } from "../src/lib/domain/admin-parse";

describe("tanggal", () => {
  it("hari ini mengikuti WIB, bukan UTC", () => {
    // 27 Nov 2026 18:30 UTC = 28 Nov 2026 01:30 WIB
    expect(todayWib(new Date("2026-11-27T18:30:00Z"))).toBe("2026-11-28");
    expect(todayWib(new Date("2026-11-27T16:59:00Z"))).toBe("2026-11-27");
  });
  it("tambah hari melewati tahun", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(diffDays("2026-12-01", "2027-01-01")).toBe(31);
  });
  it("tambah bulan dipotong ke akhir bulan", () => {
    expect(addMonthsClamped("2027-01-31", 1)).toEqual({ date: "2027-02-28", clamped: true });
    expect(addMonthsClamped("2026-11-15", 3)).toEqual({ date: "2027-02-15", clamped: false });
  });
});

describe("harga", () => {
  const base = { priceIb: 200_000, priceNonIb: 300_000, discountPercent: 0 };
  it("harga × akun × bulan sesuai status IB", () => {
    expect(calculatePrice({ ...base, ibStatus: "UNDER_IB", months: 3, accounts: 2 }).subtotal).toBe(1_200_000);
    expect(calculatePrice({ ...base, ibStatus: "NON_IB", months: 1, accounts: 3 }).subtotal).toBe(900_000);
  });
  it("diskon durasi", () => {
    const r = calculatePrice({ ...base, ibStatus: "NON_IB", months: 12, accounts: 1, discountPercent: 15 });
    expect(r.gross).toBe(3_600_000);
    expect(r.discount).toBe(540_000);
    expect(r.subtotal).toBe(3_060_000);
  });
  it("menolak input tidak valid", () => {
    expect(() => calculatePrice({ ...base, ibStatus: "NON_IB", months: 0, accounts: 1 })).toThrow();
    expect(() => calculatePrice({ ...base, ibStatus: "NON_IB", months: 1, accounts: 0 })).toThrow();
  });
  it("kode unik tidak bentrok", () => {
    const taken = Array.from({ length: 998 }, (_, i) => i + 1); // 1..998 terpakai
    expect(pickUniqueCode(taken, () => 0)).toBe(999);
    const code = pickUniqueCode([5, 6, 7]);
    expect(code).toBeGreaterThanOrEqual(1);
    expect(code).toBeLessThanOrEqual(999);
    expect([5, 6, 7]).not.toContain(code);
  });
});

describe("lisensi", () => {
  it("tanggal berakhir bulan kalender", () => {
    expect(computeEndDate("2026-12-01", 1)).toBe("2026-12-31");
    expect(computeEndDate("2026-12-15", 3)).toBe("2027-03-14");
    expect(computeEndDate("2027-01-31", 1)).toBe("2027-02-28");
    expect(computeEndDate("2026-12-01", 12)).toBe("2027-11-30");
  });
  it("perpanjangan sebelum berakhir menyambung tanggal", () => {
    const r = computeActivation({
      today: "2027-01-03",
      months: 1,
      parent: { endsOn: "2026-12-31" },
      orderCreatedOn: "2026-12-28",
    });
    expect(r).toEqual({ startsOn: "2027-01-01", endsOn: "2027-01-31" });
  });
  it("perpanjangan setelah berakhir mulai dari hari aktivasi", () => {
    const r = computeActivation({
      today: "2027-01-10",
      months: 1,
      parent: { endsOn: "2026-12-31" },
      orderCreatedOn: "2027-01-05",
    });
    expect(r.startsOn).toBe("2027-01-10");
  });
  it("status Akan Berakhir H-7 dan Berakhir", () => {
    expect(nextLicenseStatus("ACTIVE", "2026-12-23", "2026-12-31")).toBeNull();
    expect(nextLicenseStatus("ACTIVE", "2026-12-24", "2026-12-31")).toBe("EXPIRING");
    expect(nextLicenseStatus("EXPIRING", "2026-12-31", "2026-12-31")).toBeNull();
    expect(nextLicenseStatus("EXPIRING", "2027-01-01", "2026-12-31")).toBe("ENDED");
    expect(nextLicenseStatus("ACTIVE", "2027-01-01", "2026-12-31")).toBe("ENDED");
    expect(daysLeft("2026-12-31", "2026-12-31")).toBe(1);
  });
  it("pengingat H-7 dan H-1 sekali saja", () => {
    expect(dueReminders("2026-12-24", "2026-12-31", { h7: false, h1: false })).toEqual(["H7"]);
    expect(dueReminders("2026-12-25", "2026-12-31", { h7: true, h1: false })).toEqual([]);
    expect(dueReminders("2026-12-30", "2026-12-31", { h7: true, h1: false })).toEqual(["H1"]);
    expect(dueReminders("2026-12-30", "2026-12-31", { h7: true, h1: true })).toEqual([]);
  });
});

describe("ganti akun", () => {
  const ok = {
    today: "2027-01-10",
    ibStatus: "UNDER_IB" as const,
    orderStatus: "ACTIVE" as const,
    activatedOn: "2026-12-01",
    lastSwapOn: null,
    hasPendingRequest: false,
  };
  it("contoh PRD: aktif 1 Des, ganti 10 Jan → berikutnya 10 Apr", () => {
    expect(nextSwapDate("2026-12-01", "2027-01-10")).toBe("2027-04-10");
  });
  it("penggantian pertama dihitung dari tanggal aktif", () => {
    expect(checkSwap(ok)).toEqual({ allowed: false, reason: "TOO_SOON", availableOn: "2027-03-01" });
    expect(checkSwap({ ...ok, today: "2027-03-01" })).toEqual({ allowed: true });
  });
  it("Non-IB, tidak aktif, atau ada pengajuan tertunda ditolak", () => {
    expect(checkSwap({ ...ok, today: "2027-04-01", ibStatus: "NON_IB" })).toMatchObject({ reason: "NOT_IB" });
    expect(checkSwap({ ...ok, today: "2027-04-01", orderStatus: "ENDED" })).toMatchObject({ reason: "NOT_ACTIVE" });
    expect(checkSwap({ ...ok, today: "2027-04-01", hasPendingRequest: true })).toMatchObject({ reason: "PENDING" });
  });
});

describe("status order", () => {
  it("transisi sah dan tidak sah", () => {
    expect(canTransition("UNPAID", "VERIFYING")).toBe(true);
    expect(canTransition("UNPAID", "ACTIVE")).toBe(false);
    expect(canTransition("ENDED", "ACTIVE")).toBe(false);
  });
  it("order Under IB menunggu verifikasi IB dulu", () => {
    expect(initialStatus("UNDER_IB", false)).toBe("VERIFYING_IB");
    expect(initialStatus("UNDER_IB", true)).toBe("UNPAID");
    expect(initialStatus("NON_IB", false)).toBe("UNPAID");
  });
});

describe("nomor order & verifikasi IB", () => {
  it("format nomor order", () => {
    const n = buildOrderNumber("2026-11-28", () => 0);
    expect(n).toBe("EA-20261128-22222");
    expect(buildOrderNumber("2026-11-28")).toMatch(/^EA-20261128-[2-9A-HJ-NP-Z]{5}$/);
  });
  it("semua akun harus terverifikasi", () => {
    expect(allAccountsVerified(["111", "222"], ["111", "222", "333"])).toBe(true);
    expect(allAccountsVerified(["111", "444"], ["111", "222"])).toBe(false);
    expect(allAccountsVerified([], ["111"])).toBe(false);
  });
});

describe("parser form admin", () => {
  it("durasi & diskon", () => {
    expect(parseDurations("1:0, 3:5\n12:15")).toEqual([
      { months: 1, discountPercent: 0 },
      { months: 3, discountPercent: 5 },
      { months: 12, discountPercent: 15 },
    ]);
    expect(parseDurations("6, 1")).toEqual([
      { months: 1, discountPercent: 0 },
      { months: 6, discountPercent: 0 },
    ]);
    expect(() => parseDurations("satu bulan")).toThrow();
    expect(() => parseDurations("")).toThrow();
  });
  it("equity", () => {
    expect(parseEquity("2025-01, 10000\n2025-02;10500.5\n")).toEqual([
      { t: "2025-01", v: 10000 },
      { t: "2025-02", v: 10500.5 },
    ]);
    expect(() => parseEquity("2025-01")).toThrow();
  });
  it("rekening", () => {
    expect(parseBanks("BCA | 123 456 | PT Contoh")).toEqual([{ bank: "BCA", number: "123 456", holder: "PT Contoh" }]);
    expect(() => parseBanks("BCA 123")).toThrow();
  });
});

describe("validasi", () => {
  it("WhatsApp dinormalisasi ke 62", () => {
    expect(normalizeWhatsapp("0812-3456-7890")).toBe("6281234567890");
    expect(normalizeWhatsapp("+62 812 3456 7890")).toBe("6281234567890");
    expect(normalizeWhatsapp("12345")).toBeNull();
  });
  it("form order menolak nomor akun ganda", () => {
    const r = orderFormSchema.safeParse({
      productId: "p",
      ibStatus: "NON_IB",
      months: 1,
      agree: true,
      accounts: [
        { accountNumber: "123456", server: "XM-Real 1" },
        { accountNumber: "123456", server: "XM-Real 2" },
      ],
    });
    expect(r.success).toBe(false);
  });
  it("upload dibatasi tipe & ukuran", () => {
    expect(checkUpload("proof", { name: "bukti.jpg", size: 1000, type: "image/jpeg" })).toBeNull();
    expect(checkUpload("proof", { name: "bukti.exe", size: 1000, type: "application/x-msdownload" })).not.toBeNull();
    expect(checkUpload("license", { name: "EA.ex4", size: 11 * 1024 * 1024, type: "" })).not.toBeNull();
  });
  it("slug", () => {
    expect(slugify("EA Miya MT4 — Versi 2!")).toBe("ea-miya-mt4-versi-2");
  });
});
