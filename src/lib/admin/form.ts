import "server-only";
import { checkUpload } from "../domain/validation";
import { publicUrl, putFile } from "../storage";

/** Helper membaca FormData di server action admin. */
export const f = {
  str(form: FormData, key: string, max = 10_000): string {
    return String(form.get(key) ?? "").trim().slice(0, max);
  },
  opt(form: FormData, key: string, max = 10_000): string | null {
    const v = f.str(form, key, max);
    return v === "" ? null : v;
  },
  int(form: FormData, key: string): number | null {
    const raw = f.str(form, key).replace(/[.\s]/g, "").replace(",", ".");
    if (raw === "") return null;
    const n = Number(raw);
    return Number.isFinite(n) ? Math.round(n) : null;
  },
  num(form: FormData, key: string): number | null {
    const raw = f.str(form, key).replace(",", ".");
    if (raw === "") return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  },
  bool(form: FormData, key: string): boolean {
    return form.get(key) === "on" || form.get(key) === "true";
  },
};

export type ActionState = { ok?: boolean; message?: string; error?: string };

/**
 * Gambar: jika ada file diunggah → simpan di R2 publik; jika tidak → pakai URL dari input teks.
 */
export async function imageFromForm(form: FormData, fileKey: string, urlKey: string): Promise<string | null> {
  const file = form.get(fileKey);
  if (file instanceof File && file.size > 0) {
    const problem = checkUpload("image", file);
    if (problem) throw new Error(problem);
    return publicUrl(await putFile("public", "images", file));
  }
  const url = f.opt(form, urlKey, 1000);
  if (url && !/^https?:\/\//.test(url)) throw new Error("URL gambar harus diawali http:// atau https://");
  return url;
}
