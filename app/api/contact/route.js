import { NextResponse } from "next/server";
import { Resend } from "resend";
import {
  contactIpLimiter,
  contactGlobalLimiter,
  checkRateLimit,
  RateLimitError,
} from "@/lib/rate-limit";

const MAX_BODY_BYTES = 8 * 1024;
const ALLOWED_TOPICS = new Set([
  "General Inquiry",
  "Resume & ATS Tools",
  "Voice Interviews & Roadmaps",
  "Feedback & Collaboration",
]);

function getTrustedClientIp(request) {
  const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelIp) return vercelIp;
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    // Use rightmost hop appended by the closest proxy rather than spoofable leftmost entry
    const hops = forwarded.split(",").map((h) => h.trim()).filter(Boolean);
    if (hops.length > 0) return hops[hops.length - 1];
  }
  return "unknown";
}

export async function POST(request) {
  const ip = getTrustedClientIp(request);

  try {
    await checkRateLimit(contactIpLimiter, ip, "contact form", "10 minutes");
    await checkRateLimit(contactGlobalLimiter, "global", "contact form daily", "day");
  } catch (err) {
    if (err instanceof RateLimitError) {
      return NextResponse.json(
        { error: err.message },
        { status: 429, headers: { "Retry-After": String(err.retryAfterSeconds ?? 60) } }
      );
    }
    console.error("[Contact Form] Rate limit check failed:", err?.name ?? "unknown");
    return NextResponse.json(
      { error: "Service temporarily unavailable. Please try again later." },
      { status: 503 }
    );
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { error: "Content-Type must be application/json." },
      { status: 415 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request payload too large." },
      { status: 413 }
    );
  }

  let body;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request payload too large." },
        { status: 413 }
      );
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Silent honeypot drop for automated bots
  if (typeof body?.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  try {
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const rawTopic = typeof body?.topic === "string" ? body.topic.trim() : "General Inquiry";
    const topic = ALLOWED_TOPICS.has(rawTopic) ? rawTopic : "General Inquiry";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    if (name.length > 120 || email.length > 254 || message.length > 1000) {
      return NextResponse.json(
        { error: "Input exceeds maximum allowed length." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address." },
        { status: 400 }
      );
    }

    if (!process.env.RESEND_API_KEY || !process.env.CONTACT_TO_EMAIL) {
      return NextResponse.json(
        { error: "Contact email service is not configured." },
        { status: 500 }
      );
    }

    const safeSubjectName = name.replace(/[\r\n\t\x00-\x1f\x7f]/g, " ").trim();
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL || "SensAI Contact <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO_EMAIL],
      replyTo: email,
      subject: `[SensAI ${topic}] Message from ${safeSubjectName}`,
      text: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}`,
    });

    if (error) {
      console.error("[Contact Form] Resend error:", error?.name ?? "unknown");
      return NextResponse.json(
        { error: "Failed to deliver message. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("[Contact Form] Send error:", err?.name ?? "unknown");
    return NextResponse.json(
      { error: "Failed to deliver message. Please try again." },
      { status: 502 }
    );
  }
}