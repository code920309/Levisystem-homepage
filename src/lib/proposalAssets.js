import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const PROPOSALS_DIR = path.join(ROOT, "design-proposals");
const FONTS_DIR = path.join(ROOT, "폰트");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".md": "text/markdown; charset=utf-8",
};

/**
 * Resolve a safe single-segment filename inside a base directory and return null on invalid names.
 */
function safePath(baseDir, rawName) {
  if (!rawName || typeof rawName !== "string") return null;
  const decoded = decodeURIComponent(rawName);
  if (decoded.includes("/") || decoded.includes("\\") || decoded.includes("..")) return null;
  const resolved = path.resolve(baseDir, decoded);
  if (!resolved.startsWith(path.resolve(baseDir) + path.sep)) return null;
  return resolved;
}

/**
 * Serve an HTML design proposal from `design-proposals/` with Next.js asset paths rewritten.
 */
export async function serveProposalHtml(fileName, { injectBase = false } = {}) {
  const filePath = safePath(PROPOSALS_DIR, fileName);
  if (!filePath || !filePath.endsWith(".html")) {
    return new Response("Not Found", { status: 404 });
  }
  try {
    let html = await fs.readFile(filePath, "utf8");
    html = html
      .replaceAll("../폰트/", "/proposal-fonts/")
      .replaceAll("../public/images/", "/images/");
    if (injectBase) {
      html = html.replace("<head>", '<head>\n  <base href="/proposals/" />');
    }
    return new Response(html, {
      status: 200,
      headers: { "Content-Type": MIME[".html"], "Cache-Control": "no-store" },
    });
  } catch {
    return new Response("Not Found", { status: 404 });
  }
}

/**
 * Serve a font or stylesheet file directly from the project `폰트/` directory.
 */
export async function serveFontAsset(fileName) {
  const filePath = safePath(FONTS_DIR, fileName);
  if (!filePath) return new Response("Not Found", { status: 404 });
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext];
  if (!contentType) return new Response("Forbidden", { status: 403 });
  try {
    const data = await fs.readFile(filePath);
    return new Response(data, {
      status: 200,
      headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=3600" },
    });
  } catch {
    return new Response("Not Found", { status: 404 });
  }
}
