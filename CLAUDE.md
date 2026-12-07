# ResumeAI — Claude Code Configuration

## Project Overview

ResumeAI is an AI-powered resume creator. Split-panel interface: left side has an AI chat panel + LaTeX editor, right side has a live PDF preview (like Overleaf, but with AI agents).

## Architecture

```
resume-creator/
├── backend/          Python FastAPI — LaTeX compilation via pdflatex
│   ├── main.py       POST /compile, GET /templates
│   ├── compiler.py   Subprocess pdflatex wrapper
│   └── templates/    classic.tex, modern.tex, minimal.tex
│
└── frontend/         Vite + React 19 + TypeScript + Tailwind v4
    └── src/
        ├── components/   UI components (chat, editor, preview, layout)
        ├── constants/    10 AI agent definitions (agents.ts)
        ├── hooks/        useCompile, useAgentChat, useTemplates
        ├── lib/          anthropic.ts, pdfRenderer.ts, utils.ts
        ├── store/        useResumeStore, useAgentStore, useUIStore
        └── types/        agent.ts, chat.ts, resume.ts
```

## Development Setup

```bash
# Terminal 1 — Backend
cd backend && source venv/bin/activate && uvicorn main:app --reload

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Frontend: http://localhost:5173
Backend API: http://localhost:8000

## Key Patterns

- **AI agents** are defined in `frontend/src/constants/agents.ts` — each has an `id`, `name`, `systemPrompt`, `icon`, `color`, `suggestedPrompts`
- **LaTeX changes from AI** are detected via `<latex>...</latex>` tags in Claude's response — see `extractLatexFromResponse()` in `lib/anthropic.ts`
- **State** is split across 3 Zustand stores: `useResumeStore` (latex/pdf), `useAgentStore` (chat history), `useUIStore` (panels/tabs)
- **Auto-compile**: 1200ms debounce after any LaTeX edit — `hooks/useCompile.ts`
- **Templates**: Fetched from backend at startup — if no saved source, loads `classic.tex`

## Agent Protocol

All 10 AI agents inject the current LaTeX source as context. When they modify the resume:
1. They wrap the full modified LaTeX in `<latex>...</latex>` tags
2. Frontend detects these tags post-stream
3. `setLatexSource()` is called → triggers auto-compile → PDF updates

## Adding a New Template

1. Create `backend/templates/yourname.tex`
2. Restart backend — it auto-discovers `.tex` files in `templates/`
3. Template appears in TopBar dropdown automatically

## Adding a New AI Agent

1. Define agent in `frontend/src/constants/agents.ts` (follow existing pattern)
2. Add the `AgentId` type to `frontend/src/types/agent.ts`
3. The agent card appears automatically in the AgentSelector

## Environment Variables

```
VITE_ANTHROPIC_API_KEY=sk-ant-...   # Optional - falls back to localStorage
```

## Tech Stack

- **Frontend**: Vite 8, React 19, TypeScript, Tailwind CSS v4, Zustand, framer-motion
- **UI**: Custom shadcn/Radix UI components, lucide-react icons, Monaco Editor
- **AI**: @anthropic-ai/sdk (claude-opus-4-5), streaming via AsyncGenerator
- **PDF**: pdfjs-dist v5, canvas-based rendering
- **Backend**: FastAPI, uvicorn, pdflatex (system dependency)

---

## Multi-Agent Orchestration

**Automatic routing**: Describe what you want; Claude picks the best agent(s).
**Explicit**: Name agents when you need specific perspectives.

### Execution Modes

- **Parallel**: "Get feedback from A AND B AND C" — simultaneous
- **Sequential**: "First A, then B, then C" — chained
- **Hybrid**: "Analyze with A AND B, then optimize with C"

### Key Commands

| Command          | Purpose                          |
| ---------------- | -------------------------------- |
| `/full-polish`   | Grammar + Content + ATS + Format |
| `/job-match [JD]`| Score against job description    |
| `/quantify`      | Add metrics to bullets           |
| `/collaborate`   | Chain agents for discussion      |

### Agent Selection Guide

| Task           | Best Agent(s)                    |
| -------------- | -------------------------------- |
| Add metrics    | Achievement Quantifier           |
| Fix grammar    | Grammar Guardian                 |
| Improve writing| Content Polisher                 |
| Match job reqs | ATS Optimizer, Job Match Analyst |
| Career change  | Career Transition Guide          |
| Skill gaps     | Skills Mapper                    |

### Tips

- Be specific: "Optimize for PM at FAANG" beats "improve my resume"
- Ask for plans first on complex tasks
- Request checkpoints between agents
- Don't run 10 agents when 2-3 suffice
