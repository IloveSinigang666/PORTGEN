import { NextResponse, type NextRequest } from "next/server";

/**
 * CORS image proxy (plan §10.6). WebGL cannot upload a cross-origin image as
 * a texture unless the host sends CORS headers — most don't. This route
 * re-serves validated images with permissive CORS so effects like
 * `image-displacement` work in the editor preview.
 *
 * Exports do NOT depend on this route (the exported file must live anywhere):
 * at export time each image is taint-checked and downgraded if needed.
 */

const MAX_BYTES = 8 * 1024 * 1024;

function isAllowedUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    if (url.hostname === "localhost" || /^127\.|^\[::1\]/.test(url.hostname)) return null;
    // block private ranges by literal host (SSRF basics)
    if (/^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/.test(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const source = request.nextUrl.searchParams.get("src");
  if (!source) {
    return NextResponse.json({ error: "Missing src" }, { status: 400 });
  }

  const url = isAllowedUrl(source);
  if (!url) {
    return NextResponse.json({ error: "Unsupported URL" }, { status: 400 });
  }

  try {
    const upstream = await fetch(url, {
      signal: AbortSignal.timeout(10_000),
      headers: { "user-agent": "pf-image-proxy/1.0" },
    });

    const type = upstream.headers.get("content-type") ?? "";
    if (!upstream.ok || !type.startsWith("image/")) {
      return NextResponse.json({ error: "Not an image" }, { status: 415 });
    }

    const buffer = await upstream.arrayBuffer();
    if (buffer.byteLength > MAX_BYTES) {
      return NextResponse.json({ error: "Image too large" }, { status: 413 });
    }

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "content-type": type,
        "cache-control": "public, max-age=86400, s-maxage=604800",
        "access-control-allow-origin": "*",
      },
    });
  } catch {
    return NextResponse.json({ error: "Upstream failed" }, { status: 502 });
  }
}
