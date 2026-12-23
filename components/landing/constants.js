"use client";

import {
  LayoutGrid,
  FileText,
  Sparkles,
  Mic,
  Edit3,
  Target,
} from "lucide-react";

export const PREVIEW_TABS = [
  {
    id: "insights",
    label: "Industry Insights",
    description: "Weekly salary bands, growth signals, and in-demand skills.",
    icon: LayoutGrid,
  },
  {
    id: "resume",
    label: "Resume Builder",
    description: "Live template switching with crisp A4 PDF and Markdown export.",
    icon: FileText,
  },
  {
    id: "analyzer",
    label: "Resume Analyzer",
    description: "ATS compatibility scoring with category-by-category fixes.",
    icon: Sparkles,
  },
  {
    id: "interview",
    label: "Interview Prep",
    description: "Live AI voice interviews with adaptive follow-up questions.",
    icon: Mic,
  },
  {
    id: "cover-letter",
    label: "Cover Letters",
    description: "Role-tailored drafts with instant profile fill and clean copy.",
    icon: Edit3,
  },
  {
    id: "roadmap",
    label: "Career Roadmap",
    description: "Interactive phase-by-phase skill graphs with tracked progress.",
    icon: Target,
  },
];

export const ROADMAP_NODES = {
  p1s1: {
    id: "p1s1",
    phase: "Phase 1 · Foundation",
    stepLabel: "Step 1",
    title: "Core Domain Fundamentals",
    done: true,
    topics: [
      "Key concepts & industry terminology",
      "Foundational frameworks & principles",
      "Standard workflows & daily practices",
      "Common pitfalls to avoid early",
    ],
    video: "Core Domain Fundamentals Walkthrough",
  },
  p1s2: {
    id: "p1s2",
    phase: "Phase 1 · Foundation",
    stepLabel: "Step 2",
    title: "Essential Tools & Workflows",
    done: false,
    topics: [
      "Primary industry software & tooling",
      "Collaboration & version control habits",
      "Automation & productivity shortcuts",
      "Documentation & quality checks",
    ],
    video: "Essential Tools & Workflow Guide",
  },
  p1s3: {
    id: "p1s3",
    phase: "Phase 1 · Foundation",
    stepLabel: "Step 3",
    title: "Industry Standards & Patterns",
    done: true,
    topics: [
      "Proven design & execution patterns",
      "Compliance, reliability & quality standards",
      "Evaluating trade-offs in real scenarios",
      "Peer review & feedback loops",
    ],
    video: "Industry Standards Explained",
  },
  p1s4: {
    id: "p1s4",
    phase: "Phase 1 · Foundation",
    stepLabel: "Step 4",
    title: "Hands-On Starter Projects",
    done: true,
    topics: [
      "Scoping a realistic end-to-end project",
      "Applying fundamentals under constraints",
      "Measuring results & documenting outcomes",
      "Publishing work for review",
    ],
    video: "Building Your First Portfolio Project",
  },
  p2s1: {
    id: "p2s1",
    phase: "Phase 2 · Growth & Mastery",
    stepLabel: "Step 1",
    title: "Applied Problem Solving",
    done: true,
    topics: [
      "Breaking down ambiguous requirements",
      "Data-backed decision making",
      "Debugging & root-cause analysis",
      "Cross-functional communication",
    ],
    video: "Structured Problem Solving Framework",
  },
  p2s2: {
    id: "p2s2",
    phase: "Phase 2 · Growth & Mastery",
    stepLabel: "Step 2",
    title: "Architecture & Best Practices",
    done: false,
    topics: [
      "Designing for scale & maintainability",
      "Performance tuning & bottleneck analysis",
      "Security, resilience & risk mitigation",
      "Long-term operational excellence",
    ],
    video: "Scaling Systems & Workflows",
  },
  p2s3: {
    id: "p2s3",
    phase: "Phase 2 · Growth & Mastery",
    stepLabel: "Step 3",
    title: "Portfolio & Case Studies",
    done: true,
    topics: [
      "Structuring high-impact case studies",
      "Highlighting measurable business impact",
      "Tailoring work samples to target roles",
      "Syncing verified skills to your profile",
    ],
    video: "How to Present High-Impact Case Studies",
  },
  p2s4: {
    id: "p2s4",
    phase: "Phase 2 · Growth & Mastery",
    stepLabel: "Step 4",
    title: "Interview & Role Readiness",
    done: false,
    topics: [
      "Role-specific technical & domain drills",
      "Structured behavioral storytelling",
      "Mock voice interviews with AI feedback",
      "Final resume & application polish",
    ],
    video: "Complete Interview Readiness Playbook",
  },
};

export const CARD_MOTION = {
  initial: { opacity: 0, y: 32, scale: 0.975 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, amount: 0.14 },
  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
};
