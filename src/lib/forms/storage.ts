import "server-only";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { AwsClient } from "aws4fetch";
import { isCvKey } from "@/lib/forms/cv";

export type StoredFile = { size: number; contentType: string };

/**
 * Private CV storage. Files are never public: the team opens them through
 * /admin/cv/[id], which is behind admin auth.
 */
export interface CvStorage {
  /**
   * A short-lived presigned PUT URL for uploading straight from the browser
   * (keeps large files off the server, which matters on Vercel's 4.5 MB body
   * limit), or null when files must be sent through the server action.
   */
  createUpload(key: string, contentType: string): Promise<{ url: string } | null>;
  put(key: string, bytes: Uint8Array<ArrayBuffer>, contentType: string): Promise<void>;
  /** Size, type and the first bytes (for content sniffing), or null if missing. */
  inspect(key: string): Promise<(StoredFile & { head: Uint8Array }) | null>;
  get(key: string): Promise<(StoredFile & { body: BodyInit }) | null>;
  delete(key: string): Promise<void>;
}

function assertKey(key: string) {
  if (!isCvKey(key)) throw new Error(`Invalid storage key: ${key}`);
}

/**
 * S3-compatible storage (AWS S3, Cloudflare R2, Backblaze B2…) via signed
 * requests. The bucket must be private and allow CORS PUT from the site origin.
 */
export function s3Storage(cfg: {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}): CvStorage {
  const aws = new AwsClient({
    accessKeyId: cfg.accessKeyId,
    secretAccessKey: cfg.secretAccessKey,
    region: cfg.region,
    service: "s3",
  });
  const objectUrl = (key: string) =>
    `${cfg.endpoint.replace(/\/$/, "")}/${cfg.bucket}/${key.split("/").map(encodeURIComponent).join("/")}`;

  const meta = (res: Response): StoredFile => ({
    size: Number(res.headers.get("content-length") ?? 0),
    contentType: res.headers.get("content-type") ?? "application/octet-stream",
  });

  return {
    async createUpload(key, contentType) {
      assertKey(key);
      const url = new URL(objectUrl(key));
      url.searchParams.set("X-Amz-Expires", "600");
      const signed = await aws.sign(url.toString(), {
        method: "PUT",
        headers: { "content-type": contentType },
        aws: { signQuery: true, allHeaders: true },
      });
      return { url: signed.url };
    },
    async put(key, bytes, contentType) {
      assertKey(key);
      const res = await aws.fetch(objectUrl(key), {
        method: "PUT",
        body: bytes,
        headers: { "content-type": contentType },
      });
      if (!res.ok) throw new Error(`S3 PUT failed: ${res.status}`);
    },
    async inspect(key) {
      assertKey(key);
      const headRes = await aws.fetch(objectUrl(key), { method: "HEAD" });
      if (headRes.status === 404) return null;
      if (!headRes.ok) throw new Error(`S3 HEAD failed: ${headRes.status}`);
      const range = await aws.fetch(objectUrl(key), { headers: { range: "bytes=0-15" } });
      if (!range.ok) throw new Error(`S3 GET failed: ${range.status}`);
      return { ...meta(headRes), head: new Uint8Array(await range.arrayBuffer()) };
    },
    async get(key) {
      assertKey(key);
      const res = await aws.fetch(objectUrl(key));
      if (res.status === 404) return null;
      if (!res.ok || !res.body) throw new Error(`S3 GET failed: ${res.status}`);
      return { ...meta(res), body: res.body };
    },
    async delete(key) {
      assertKey(key);
      await aws.fetch(objectUrl(key), { method: "DELETE" });
    },
  };
}

/**
 * Local-disk storage for development (and self-hosting): files go to
 * `.uploads/` (gitignored) and pass through the server action.
 */
export function diskStorage(root = path.join(process.cwd(), ".uploads")): CvStorage {
  const file = (key: string) => {
    assertKey(key);
    return path.join(root, ...key.split("/"));
  };
  const typeFile = (key: string) => `${file(key)}.type`;
  return {
    createUpload: async () => null,
    async put(key, bytes, contentType) {
      await mkdir(path.dirname(file(key)), { recursive: true });
      await writeFile(file(key), bytes);
      await writeFile(typeFile(key), contentType);
    },
    async inspect(key) {
      const bytes = await readFile(file(key)).catch(() => null);
      if (!bytes) return null;
      const contentType = await readFile(typeFile(key), "utf8").catch(() => "");
      return { size: bytes.byteLength, contentType, head: new Uint8Array(bytes.subarray(0, 16)) };
    },
    async get(key) {
      const info = await stat(file(key)).catch(() => null);
      if (!info) return null;
      const bytes = await readFile(file(key));
      const contentType = await readFile(typeFile(key), "utf8").catch(
        () => "application/octet-stream",
      );
      return { size: info.size, contentType, body: new Uint8Array(bytes) };
    },
    async delete(key) {
      await rm(file(key), { force: true });
      await rm(typeFile(key), { force: true });
    },
  };
}

/**
 * S3 when S3_BUCKET and its credentials are set. Otherwise local disk outside
 * production; in production uploads fail loudly rather than landing on an
 * ephemeral serverless disk.
 */
export function getCvStorage(): CvStorage {
  const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
  if (S3_BUCKET && S3_ENDPOINT && S3_ACCESS_KEY_ID && S3_SECRET_ACCESS_KEY) {
    return s3Storage({
      endpoint: S3_ENDPOINT,
      region: S3_REGION || "auto",
      bucket: S3_BUCKET,
      accessKeyId: S3_ACCESS_KEY_ID,
      secretAccessKey: S3_SECRET_ACCESS_KEY,
    });
  }
  if (process.env.NODE_ENV === "production" && process.env.CV_STORAGE !== "local") {
    throw new Error("CV storage is not configured: set the S3_* variables (see .env.example).");
  }
  return diskStorage();
}
