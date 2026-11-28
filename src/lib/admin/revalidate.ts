import "server-only";
import { revalidatePath } from "next/cache";

/** Perbarui cache halaman publik setelah admin mengubah produk/konten. */
export function revalidatePublic(extra: string[] = []) {
  revalidatePath("/");
  revalidatePath("/produk");
  revalidatePath("/produk/[slug]", "page");
  revalidatePath("/copytrade/[slug]", "page");
  revalidatePath("/sitemap.xml");
  for (const p of extra) revalidatePath(p);
}
