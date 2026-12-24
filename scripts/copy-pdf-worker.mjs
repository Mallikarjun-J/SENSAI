import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(rootDir, "node_modules", "pdfjs-dist", "build", "pdf.worker.min.mjs");
const dest = path.join(rootDir, "public", "pdf.worker.min.mjs");

if (!fs.existsSync(src)) {
  console.error("[copy-pdf-worker] Source worker not found:", src);
  process.exit(1);
}

fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.copyFileSync(src, dest);
console.log("[copy-pdf-worker] Synced pdf.worker.min.mjs -> public/pdf.worker.min.mjs");
