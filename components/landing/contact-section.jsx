"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Send, CheckCircle2, AlertCircle } from "lucide-react";

export default function ContactSection() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "General Inquiry",
    message: "",
  });
  const [status, setStatus] = useState({ type: "idle", text: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus({
        type: "error",
        text: "Please fill in your name, email address, and message.",
      });
      return;
    }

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
          text: data.error || "Could not send message. Please try again.",
        });
        return;
      }

      setForm({ name: "", email: "", topic: "General Inquiry", message: "" });
      setStatus({
        type: "success",
        text: "Message sent. Thanks for reaching out to SensAI.",
      });
    } catch {
      setStatus({
        type: "error",
        text: "Network error while sending your message. Please try again.",
      });
    }
  };

  return (
    <section
      id="contact"
      className="overflow-x-clip border-t border-white/[0.08] py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
              Contact
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#FAFAFA] sm:text-4xl">
              Get in touch with SensAI.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Questions about career roadmaps, ATS resume tools, voice interview
              practice, or partnerships? Send a note directly and we will follow up.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5 rounded-xl border border-white/[0.08] bg-[#141416] p-4">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA]" />
                <div>
                  <p className="text-xs font-medium text-[#A1A1AA]">Email</p>
                  <p className="mt-0.5 text-sm font-medium text-[#FAFAFA]">
                    sensai.career@gmail.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-white/[0.08] bg-[#141416] p-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA]" />
                <div>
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
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-6 text-neutral-900 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-8 lg:col-span-7"
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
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
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="mt-2 w-full rounded-lg border border-neutral-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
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
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-lg border border-neutral-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-xs font-medium text-neutral-700"
                >
                  Topic
                </label>
                <select
                  id="contact-topic"
                  name="topic"
                  value={form.topic}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-lg border border-neutral-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-neutral-900 focus:border-neutral-900 focus:bg-white focus:outline-none"
                >
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Resume & ATS Tools">Resume &amp; ATS Tools</option>
                  <option value="Voice Interviews & Roadmaps">
                    Voice Interviews &amp; Roadmaps
                  </option>
                  <option value="Feedback & Collaboration">
                    Feedback &amp; Collaboration
                  </option>
                </select>
              </div>

              <div>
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
                  value={form.message}
                  onChange={handleChange}
                  placeholder="How can we help?"
                  className="mt-2 w-full rounded-lg border border-neutral-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:outline-none"
                />
              </div>

              {status.type === "error" && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{status.text}</span>
                </div>
              )}

              {status.type === "success" && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{status.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status.type === "submitting"}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {status.type === "submitting" ? "Sending..." : "Send Message"}
                </span>
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}