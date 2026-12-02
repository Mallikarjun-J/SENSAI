# SensAI — AI-Powered Career Acceleration & Interview Readiness Platform

**SensAI** is an end-to-end, AI-powered career acceleration and interview readiness platform. It combines a real-time, sub-second **WebRTC voice mock interviewer**, a **zero-OCR multimodal ATS resume analyzer**, a live **A4 resume builder**, an **interactive graph-based career roadmap**, and automated **weekly market intelligence**.

## Key Features

| Module | Underlying Stack / AI | Core Capabilities |
| ----- | ----- | ----- |
| **1. Real-Time Voice Mock Interviewer** | LiveKit WebRTC, Python Agent, Silero VAD, Deepgram Nova-3, GPT-4.1-mini, Cartesia Sonic-3, Google Gemini | Sub-second (`< 800ms`) conversational voice interviews with live captions, strict evaluator guardrails, regex-driven auto-termination, and 5-category rubric grading with question-level citations. |
| **2. Multimodal ATS Resume Analyzer** | Google Gemini, UploadThing | Zero-OCR native PDF binary ingestion. Evaluates layout, ATS parsability, tone, measurable impact, and skills alignment against a target JD. Includes reverse-parsing to import PDFs directly into the builder. |
| **3. High-Fidelity ATS Resume Builder** | React 19, Zod, Google Gemini | 8-step Zod-validated builder with 4 templates (*Classic, Modern, Minimal, Photo*), AI bullet/summary enhancers, Markdown export, and zero-server-cost pixel-perfect A4 client-side printing. |
| **4. Interactive Career Roadmap** | `@xyflow/react`, Google Gemini | Deterministic DAG canvas with custom Bezier curves, automated YouTube tutorial scraping, on-demand AI study guides, and AI skill normalization that syncs completed milestones to the user's profile. |
| **5. Industry Insights & Market Intelligence** | Google Gemini, Inngest Cron, Recharts | Cache-aside industry analytics (salary distributions, growth rates, demand levels, top skills) automatically refreshed every Sunday at midnight via Inngest background jobs. |
| **6. Adaptive Technical Quizzes** | Google Gemini, Recharts | Role- and skill-tailored 10-question MCQs with historical performance tracking and targeted AI remediation tips for missed concepts. |
| **7. Job-Tailored AI Cover Letters** | Google Gemini, `@uiw/react-md-editor` | Generates grounded, 400-word markdown cover letters intersecting the candidate's profile with the target job description. |

## System Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend Layer (Next.js 16 App Router + React 19)"]
        UI["Modern UI (Tailwind v4 + Radix UI + Lucide)"]
        Canvas["ReactFlow Graph Canvas (@xyflow/react)"]
        LKClient["LiveKit WebRTC Client (Audio + Video Streams)"]
        PrintEngine["A4 Print Engine (DOM Clone + Inline DPI Math)"]
    end

    subgraph AuthLayer["Security & Identity"]
        Clerk["Clerk Auth (JWT Session Tokens)"]
        Proxy["Edge Middleware (Route Protection & Redirection)"]
    end

    subgraph Server["Application Server (Next.js Server Actions & API Routes)"]
        Actions["Server Actions (Zod-Validated, Scoped Queries)"]
        TokenAPI["LiveKit Token & Dispatch Service"]
        PDFParser["Native Multimodal PDF Pipeline"]
        InngestCron["Inngest Background Workflow Engine"]
    end

    subgraph VoiceAgent["Voice Microservice (Python LiveKit Agent)"]
        Silero["Silero VAD (Local Proc Prewarmed)"]
        Deepgram["Deepgram Nova-3 (Streaming STT)"]
        Brain["OpenAI GPT-4.1-mini (Dialogue Engine)"]
        Cartesia["Cartesia Sonic-3 (Ultra-Low Latency TTS)"]
    end

    subgraph AIPlatform["AI Fleet (Google Gemini & OpenAI)"]
        GeminiCore["Google Gemini (Rubrics, Quiz, Roadmap, Insights)"]
        GeminiMultimodal["Google Gemini Multimodal (PDF Ingestion & Micro-enhancements)"]
    end

    subgraph DataStorage["Persistence & Object Storage"]
        PrismaORM["Prisma 7 (pg Adapter + Connection Pooling)"]
        NeonDB[(Neon PostgreSQL Serverless)]
        UploadThing["UploadThing CDN (Resume PDF Storage)"]
    end

    UI --> Clerk
    Clerk --> Proxy
    Proxy --> Actions
    Actions --> PrismaORM
    PrismaORM --> NeonDB
    Actions --> AIPlatform
    Actions --> UploadThing
    
    LKClient <-->|WebRTC Audio/Video| TokenAPI
    TokenAPI -->|AgentDispatchClient| VoiceAgent
    VoiceAgent <--> Silero
    VoiceAgent <--> Deepgram
    VoiceAgent <--> Brain
    VoiceAgent <--> Cartesia
    
    InngestCron -->|Scheduled Cron 0 0 * * 0| GeminiCore
    InngestCron --> PrismaORM
```

## Tech Stack

* **Framework & Runtime:** Next.js 16 (App Router, Server Actions), React 19 (with React Compiler)
* **Styling & UI:** Tailwind CSS v4, Radix UI, Lucide Icons, Recharts, `@xyflow/react`
* **Authentication:** Clerk (Edge Middleware protection + server-authoritative session extraction)
* **Database & ORM:** Neon Serverless PostgreSQL, Prisma 7 (`@prisma/adapter-pg`)
* **Background Jobs:** Inngest (Durable weekly cron workflows)
* **Real-Time Voice:** LiveKit WebRTC (`livekit-client`, `livekit-server-sdk`), Python `livekit-agents` daemon (Silero VAD, Deepgram Nova-3, GPT-4.1-mini, Cartesia Sonic-3)
* **AI Providers & Models:** Google Gemini, OpenAI (`gpt-4.1-mini`)
* **File Storage:** UploadThing (4MB PDF limit + `UTApi` deterministic cleanup)

## Security & Architectural Guardrails

* **Edge Route Protection:** All private routes (`/dashboard`, `/resume`, `/resume-analyzer`, `/career-roadmap`, `/interview`, `/ai-cover-letter`, `/onboarding`) are protected at the edge via Clerk middleware (`proxy.js`).
* **Strict IDOR Prevention:** Every Server Action and API route scopes database queries to the server-authenticated `userId` derived from Clerk's session claims.
* **Server-Authoritative WebRTC Tokens:** `/api/livekit/token` ignores client-supplied identity payloads and stamps LiveKit JWTs and agent dispatch metadata strictly with verified database user records.
* **Atomic Account Deletion:** Account deletion purges UploadThing CDN assets via `UTApi`, cleans up relational records in PostgreSQL (with `onDelete: Cascade`), and deletes the Clerk identity.
* **Fair-Usage Quotas:** Built-in Server Action limits prevent API abuse (`5` Resumes, `5` Resume Analyses, `7` Quizzes, `7` Voice Interviews, `2` Career Roadmaps per user).

## Getting Started

### Prerequisites

* **Node.js** `20+` and **npm** / **pnpm**
* **Python** `3.10+` (for the LiveKit Voice Agent microservice)
* Accounts & API keys for: **Clerk**, **Neon PostgreSQL**, **Google Gemini**, **OpenAI**, **Deepgram**, **Cartesia**, **LiveKit Cloud**, **UploadThing**, and **Inngest**.

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/sensai.git
cd sensai
```

### 2. Install Frontend & Backend Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Database (Neon PostgreSQL)
DATABASE_URL="postgresql://..."

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL="/onboarding"
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL="/onboarding"

# Google Gemini AI
GEMINI_API_KEY="AIza..."

# UploadThing
UPLOADTHING_TOKEN="..."

# LiveKit WebRTC
LIVEKIT_API_KEY="..."
LIVEKIT_API_SECRET="..."
LIVEKIT_URL="wss://your-project.livekit.cloud"
NEXT_PUBLIC_LIVEKIT_URL="wss://your-project.livekit.cloud"

# Inngest
INNGEST_EVENT_KEY="..."
INNGEST_SIGNING_KEY="..."
```

### 4. Push Database Schema

```bash
npx prisma generate
npx prisma db push
```

### 5. Run the Next.js Application

```bash
npm run dev
```

Open <http://localhost:3000> in your browser.

### 6. Run the Python LiveKit Voice Agent

In a separate terminal, navigate to the `livekit-agent` directory and start the voice worker:

```bash
cd livekit-agent
python -m venv venv

# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file inside `livekit-agent/` with:

```env
LIVEKIT_URL="wss://your-project.livekit.cloud"
LIVEKIT_API_KEY="..."
LIVEKIT_API_SECRET="..."
OPENAI_API_KEY="sk-..."
DEEPGRAM_API_KEY="..."
CARTESIA_API_KEY="..."
```

Start the agent daemon:

```bash
python agent.py dev
```

### 7. (Optional) Run Inngest Dev Server Locally

To test weekly industry insights cron jobs locally:

```bash
npx inngest-cli@latest dev
```

## Project Structure

```text
sensai/
├── actions/                  # Next.js Server Actions (dashboard, resume, interview, roadmap, cover-letter, user)
├── app/
│   ├── (auth)/               # Clerk Sign-In & Sign-Up routes
│   ├── (main)/               # Protected application modules (dashboard, resume, resume-analyzer, career-roadmap, interview, ai-cover-letter)
│   └── api/                  # API routes (livekit/token, parse-resume-pdf, uploadthing, inngest, roadmap/instructions)
├── components/               # Shared UI components & Radix primitives
├── lib/                      # Prisma client, Clerk sync, Inngest functions, AI helpers, Markdown generator
├── livekit-agent/            # Python LiveKit Voice Agent microservice (agent.py)
├── prisma/                   # PostgreSQL schema (schema.prisma)
└── proxy.js                  # Clerk Edge Middleware route protection
```

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
