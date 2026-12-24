import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import {
  contactIpLimiter,
  contactGlobalLimiter,
  checkRateLimit,
  RateLimitError,
} from "@/lib/rate-limit";
import {
  getFirstHeaderIp,
  getMediaType,
  InvalidContentLengthError,
  PayloadTooLargeError,
  readBoundedJson,
} from "@/lib/server/read-body";

const MAX_BODY_BYTES = 8 * 1024;
const ALLOWED_TRUSTED_IP_HEADERS = new Set([
  "x-vercel-forwarded-for",
  "cf-connecting-ip",
  "x-real-ip",
]);
const rawTrustedIpHeader = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase() || "";
const TRUSTED_IP_HEADER = ALLOWED_TRUSTED_IP_HEADERS.has(rawTrustedIpHeader)
  ? rawTrustedIpHeader
  : "x-vercel-forwarded-for";
const ALLOWED_TOPICS = new Set([
  "General Inquiry",
  "Resume & ATS Tools",
  "Voice Interviews & Roadmaps",
  "Feedback & Collaboration",
]);
const UNSAFE_SUBJECT_CHARS_RE = /[\r\n\t\x00-\x1f\x7f\u0080-\u009f\u00ad\u061c\u200b-\u200f\u2028\u2029\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g;

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name, email, and message are required.").max(120),
  email: z
    .email("Invalid email address.")
    .max(254)
    .refine(
      (v) => !/[\x00-\x1f\x7f,;<>]/.test(v),
      { message: "Invalid email address." }
    ),
  topic: z.string().trim().max(80).optional().default("General Inquiry"),
  message: z.string().trim().min(1, "Name, email, and message are required.").max(1000),
});

function getTrustedClientIp(request) {
  return getFirstHeaderIp(
    request.headers.get(TRUSTED_IP_HEADER),
    (candidate) => isIP(candidate) !== 0
  );
}

export async function POST(request) {
  const ip = getTrustedClientIp(request);

  try {
    await checkRateLimit(contactIpLimiter, ip, "contact form", "10 minutes");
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

  if (getMediaType(request) !== "application/json") {
    return NextResponse.json(
      { error: "Content-Type must be application/json." },
      { status: 415 }
    );
  }

  let body;
  try {
    body = await readBoundedJson(request, MAX_BODY_BYTES);
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: "Request payload too large." }, { status: 413 });
    }
    if (err instanceof InvalidContentLengthError) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Silent honeypot drop for automated bots (before validation and global quota)
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const parsed = contactSchema.safeParse({
    name: typeof body.name === "string" ? body.name : "",
    email: typeof body.email === "string" ? body.email.trim() : "",
    topic: typeof body.topic === "string" ? body.topic : "General Inquiry",
    message: typeof body.message === "string" ? body.message : "",
  });

  if (!parsed.success) {
    const firstMsg = parsed.error.issues[0]?.message || "Invalid input.";
    return NextResponse.json({ error: firstMsg }, { status: 400 });
  }

  const { name, email, message } = parsed.data;
  const topic = ALLOWED_TOPICS.has(parsed.data.topic) ? parsed.data.topic : "General Inquiry";
  const safeName = name.replace(UNSAFE_SUBJECT_CHARS_RE, " ").trim();
  if (!/\S/.test(safeName)) {
    return NextResponse.json(
      { error: "Name, email, and message are required." },
      { status: 400 }
    );
  }

  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_TO_EMAIL) {
    return NextResponse.json(
      { error: "Contact email service is not configured." },
      { status: 500 }
    );
  }

  try {
    await checkRateLimit(contactGlobalLimiter, "global", "contact form daily", "day");
  } catch (err) {
    if (err instanceof RateLimitError) {
      return NextResponse.json(
        { error: err.message },
        { status: 429, headers: { "Retry-After": String(err.retryAfterSeconds ?? 60) } }
      );
    }
    console.error("[Contact Form] Global rate limit check failed:", err?.name ?? "unknown");
    return NextResponse.json(
      { error: "Service temporarily unavailable. Please try again later." },
      { status: 503 }
    );
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL || "SensAI Contact <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO_EMAIL],
      replyTo: email,
      subject: `[SensAI ${topic}] Message from ${safeName}`,
      text: `Name: ${safeName}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}`,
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