import "server-only";
import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "./env";

let client: S3Client | undefined;

function s3(): S3Client {
  const e = env();
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${e.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: e.R2_ACCESS_KEY_ID, secretAccessKey: e.R2_SECRET_ACCESS_KEY },
  });
  return client;
}

export type Bucket = "private" | "public";

function bucketName(b: Bucket): string {
  return b === "private" ? env().R2_PRIVATE_BUCKET : env().R2_PUBLIC_BUCKET;
}

function extOf(name: string): string {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i).toLowerCase().replace(/[^.a-z0-9]/g, "") : "";
}

/**
 * Simpan file. Nama file asli tidak dipakai sebagai key (diganti UUID) agar tidak bisa ditebak.
 * @param folder mis. "proofs", "licenses/<orderId>", "images"
 */
export async function putFile(bucket: Bucket, folder: string, file: File): Promise<string> {
  const key = `${folder}/${randomUUID()}${extOf(file.name)}`;
  await s3().send(
    new PutObjectCommand({
      Bucket: bucketName(bucket),
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type || "application/octet-stream",
    }),
  );
  return key;
}

/** URL publik (gambar produk/artikel). */
export function publicUrl(key: string): string {
  return `${env().R2_PUBLIC_URL.replace(/\/$/, "")}/${key}`;
}

/** Link unduh sementara untuk file privat (default 10 menit). Panggil hanya setelah cek hak akses. */
export async function signedDownloadUrl(key: string, downloadName: string, seconds = 600): Promise<string> {
  return getSignedUrl(
    s3(),
    new GetObjectCommand({
      Bucket: bucketName("private"),
      Key: key,
      ResponseContentDisposition: `attachment; filename="${downloadName.replace(/["\\\r\n]/g, "")}"`,
    }),
    { expiresIn: seconds },
  );
}

/** Link lihat sementara (inline), mis. bukti transfer di panel admin. */
export async function signedViewUrl(key: string, seconds = 300): Promise<string> {
  return getSignedUrl(s3(), new GetObjectCommand({ Bucket: bucketName("private"), Key: key }), { expiresIn: seconds });
}

export async function deleteFile(bucket: Bucket, key: string): Promise<void> {
  await s3().send(new DeleteObjectCommand({ Bucket: bucketName(bucket), Key: key }));
}
