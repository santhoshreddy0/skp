import { NextRequest, NextResponse } from "next/server";

/**
 * Custom API route handler for /api/careerpathing/paths
 *
 * The recommendation-engine can take up to ~3-4 minutes to respond.
 * Next.js rewrite proxies have a short default timeout (~60 s) which
 * causes "socket hang up" / ECONNRESET before the backend can reply.
 *
 * This route handler replaces the rewrite proxy with a manual fetch
 * that uses a 5-minute AbortController timeout so the connection
 * stays alive for the full duration.
 */

const BACKEND_URL = process.env.INTERNAL_API_URL || "http://127.0.0.1:8000";

// Allow up to 5 minutes for serverless / edge environments
export const maxDuration = 300;

// Disable static generation — this must always run dynamically
export const dynamic = "force-dynamic";

async function proxyToBackend(req: NextRequest) {
  const qs = req.nextUrl.search; // includes leading "?"
  const targetUrl = `${BACKEND_URL}/careerpathing/paths${qs}`;

  console.log("[careerpathing proxy] Forwarding to:", targetUrl);

  // 5-minute timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5 * 60 * 1000);

  try {
    // Forward essential headers (cookies, content-type, etc.)
    const headers = new Headers();
    const cookie = req.headers.get("cookie");
    if (cookie) headers.set("cookie", cookie);
    const contentType = req.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    const authorization = req.headers.get("authorization");
    if (authorization) headers.set("authorization", authorization);

    const fetchOptions: RequestInit = {
      method: req.method,
      headers,
      signal: controller.signal,
    };

    // Forward body for non-GET/HEAD requests
    if (req.method !== "GET" && req.method !== "HEAD") {
      fetchOptions.body = await req.arrayBuffer();
    }

    const backendRes = await fetch(targetUrl, fetchOptions);

    console.log("[careerpathing proxy] Backend responded:", backendRes.status);

    // Stream the backend response back to the client
    const responseHeaders = new Headers();
    backendRes.headers.forEach((value, key) => {
      // Skip hop-by-hop headers
      if (
        !["transfer-encoding", "connection", "keep-alive"].includes(
          key.toLowerCase(),
        )
      ) {
        responseHeaders.set(key, value);
      }
    });

    return new NextResponse(backendRes.body, {
      status: backendRes.status,
      statusText: backendRes.statusText,
      headers: responseHeaders,
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") {
      console.error("[careerpathing proxy] Timed out after 5 minutes");
      return NextResponse.json(
        { detail: "Backend request timed out after 5 minutes" },
        { status: 504 },
      );
    }
    console.error("[careerpathing proxy] Unexpected error:", err);
    return NextResponse.json(
      { detail: "Failed to reach backend service" },
      { status: 502 },
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export const GET = proxyToBackend;
export const POST = proxyToBackend;
