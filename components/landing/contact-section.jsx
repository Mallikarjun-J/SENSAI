"use client";

import { useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Mail, MapPin, Send, CheckCircle2, AlertCircle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CONTACT_TOPICS = [
  "General Inquiry",
  "Resume & ATS Tools",
  "Voice Interviews & Roadmaps",
  "Feedback & Collaboration",
];

export default function ContactSection() {
  const sectionRef = useRef(null);
  const submittingRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "General Inquiry",
    message: "",
    website: "",
  });
  const [status, setStatus] = useState({ type: "idle", text: "" });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start 22%"],
  });
  const sectionOpacity = useTransform(
    scrollYProgress,
    [0, 0.75, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.05, 0.92, 1]
  );
  const sectionY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [52, 0]
  );
  const sectionScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [0.965, 1]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus({
        type: "error",
        text: "Please fill in your name, email address, and message.",
      });
      return;
    }

    submittingRef.current = true;
    setStatus({ type: "submitting", text: "" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setStatus({
          type: "error",
          text:
            typeof data?.error === "string" && data.error
              ? data.error
              : "Could not send message. Please try again.",
        });
        return;
      }

      setForm({
        name: "",
        email: "",
        topic: "General Inquiry",
        message: "",
        website: "",
      });
      setStatus({
        type: "success",
        text: "Message sent. Thanks for reaching out to SensAI.",
      });
    } catch {
      setStatus({
        type: "error",
        text: "Network error while sending your message. Please try again.",
      });
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative scroll-mt-20 overflow-x-clip bg-[#0A0A0A] py-16 sm:py-20 md:py-24 lg:min-h-[132svh] lg:scroll-mt-0 lg:snap-start lg:py-0"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_45%_at_72%_50%,rgba(255,255,255,0.025),transparent_72%)]"
      />
      <div className="relative z-10 lg:sticky lg:top-0 lg:flex lg:min-h-[100svh] lg:items-center lg:pt-14">
        <motion.div
          style={{ opacity: sectionOpacity, y: sectionY, scale: sectionScale }}
          className="mx-auto w-full max-w-[1480px] transform-gpu px-4 will-change-transform sm:px-6 lg:px-10"
        >
        <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:items-start lg:gap-12 xl:gap-16">
          {/* Left Column: Contact Info */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 lg:col-span-5"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
              Contact
            </p>
            <h2 className="text-balance mt-3 text-2xl font-semibold leading-tight tracking-[-0.03em] text-[#FAFAFA] sm:text-3xl lg:text-4xl">
              Get in touch with SensAI.
            </h2>
            <p className="text-pretty mt-3 max-w-xl text-sm leading-relaxed text-[#A1A1AA] sm:mt-4 sm:text-base">
              Questions about career roadmaps, ATS resume tools, voice interview
              practice, or partnerships? Send a note directly and we will follow up.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-1">
              <div className="flex min-w-0 items-start gap-3.5 rounded-xl border border-white/[0.08] bg-[#141416] p-4">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA]" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#A1A1AA]">Email</p>
                  <p className="mt-0.5 break-all text-sm font-medium text-[#FAFAFA] sm:break-words">
                    sensai.career@gmail.com
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-3.5 rounded-xl border border-white/[0.08] bg-[#141416] p-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA]" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#A1A1AA]">Location</p>
                  <p className="mt-0.5 text-sm font-medium text-[#FAFAFA]">
                    Bengaluru, India
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: White Contact Form Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 30, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative min-w-0 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-5 text-neutral-900 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-7 lg:col-span-7 lg:p-8"
          >
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              {/* Honeypot field for automated bots */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                <div className="min-w-0">
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-neutral-700"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={120}
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="mt-2 w-full rounded-lg border border-neutral-200 bg-[#F7F8FA] px-3.5 py-2.5 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-neutral-700"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-lg border border-neutral-200 bg-[#F7F8FA] px-3.5 py-2.5 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="contact-topic"
                  className="block text-xs font-medium text-neutral-700"
                >
                  Topic
                </label>
                <Select
                  value={form.topic}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, topic: value }))
                  }
                >
                  <SelectTrigger
                    id="contact-topic"
                    className="mt-2 w-full rounded-lg border border-neutral-200 bg-[#F7F8FA] px-3.5 py-2.5 text-base text-neutral-900 shadow-none transition-colors hover:border-neutral-900 hover:bg-white focus-visible:border-neutral-900 focus-visible:bg-white focus-visible:ring-0 data-[size=default]:h-[42px] data-[state=open]:border-neutral-900 data-[state=open]:bg-white dark:bg-[#F7F8FA] dark:hover:border-neutral-900 dark:hover:bg-white dark:data-[state=open]:bg-white sm:text-sm [&_svg:not([class*='text-'])]:text-neutral-500 cursor-pointer"
                  >
                    <SelectValue placeholder="Select a topic" />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    sideOffset={6}
                    className="w-[var(--radix-select-trigger-width)] rounded-lg border border-neutral-200 bg-white p-0 text-neutral-900 shadow-[0_16px_40px_rgba(0,0,0,0.18)]"
                  >
                    {CONTACT_TOPICS.map((topic) => (
                      <SelectItem
                        key={topic}
                        value={topic}
                        className="cursor-pointer rounded-md py-2 pr-8 pl-3 text-sm text-neutral-700 transition-colors hover:bg-neutral-900 hover:text-white focus:bg-neutral-900 focus:text-white focus:[&_svg]:text-white data-[highlighted]:bg-neutral-900 data-[highlighted]:text-white data-[highlighted]:[&_svg]:text-white data-[state=checked]:font-medium"
                      >
                        {topic}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-neutral-700"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  maxLength={1000}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="How can we help?"
                  className="mt-2 w-full resize-y rounded-lg border border-neutral-200 bg-[#F7F8FA] px-3.5 py-2.5 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>

              {status.type === "error" && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{status.text}</span>
                </div>
              )}

              {status.type === "success" && (
                <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{status.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status.type === "submitting"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 cursor-pointer sm:w-auto"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {status.type === "submitting" ? "Sending..." : "Send Message"}
                </span>
              </button>
            </form>
          </motion.div>
        </div>
        </motion.div>
      </div>
    </section>
  );
}