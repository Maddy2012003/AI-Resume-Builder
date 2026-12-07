<div align="center">

# ResumeAI

### Your personal team of resume experts, powered by AI.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Stars](https://img.shields.io/github/stars/anthropics/resume-creator?style=social)](https://github.com/anthropics/resume-creator)
[![Twitter](https://img.shields.io/twitter/follow/anthropicdotcom?style=social)](https://twitter.com/anthropicdotcom)

**Your resume gets 7 seconds. Make them count.**

<a href="demo/resumeai-demo-short-1080p.mp4">
  <img src="demo/resumeai-preview.gif" alt="ResumeAI Demo" width="700">
</a>

[**Watch Demo (27s)**](demo/resumeai-demo-short-1080p.mp4) | [**Full Demo (68s)**](demo/resumeai-demo-full-1080p.mp4) | [**Get Started**](#-quick-start)

---

**ResumeAI** is an open-source, AI-powered resume builder that combines the precision of LaTeX with the intelligence of 10 specialized AI agents. Think **Overleaf meets ChatGPT** — chat on the left, watch your professional PDF update in real-time on the right.

[Features](#-features) • [Demo](#-demo) • [Quick Start](#-quick-start) • [AI Agents](#-ai-agents) • [Contributing](#-contributing) • [Roadmap](#-roadmap)

</div>

---

## Why ResumeAI?

| Problem | ResumeAI Solution |
|---------|-------------------|
| Generic templates that all look the same | **Professional LaTeX templates** with full customization |
| ATS systems reject 75% of resumes | **ATS Optimizer agent** adds the right keywords |
| Hiring managers skim in 7 seconds | **Achievement Quantifier** turns duties into impact statements |
| No feedback on your resume | **10 AI agents** give expert-level feedback instantly |
| Expensive resume writing services ($200-500) | **100% free and open source** |

---

## Features

- **10 Specialized AI Agents** — Each agent is an expert in one area: grammar, ATS optimization, achievements, formatting, and more
- **Real-time PDF Preview** — See changes instantly as you type or chat
- **Professional LaTeX Editor** — Monaco editor with syntax highlighting and auto-complete
- **ATS-Optimized Output** — Beat the bots with keyword-rich, properly formatted resumes
- **Multiple Templates** — Classic, Modern, and Minimal styles (more coming!)
- **Privacy-First** — Your data stays on your machine. No server storage.
- **Streaming AI Responses** — Watch the AI think and respond in real-time

---

## Demo

<div align="center">

### See it in action

| Quick Demo (27s) | Full Demo (68s) |
|------------------|-----------------|
| [![Short Demo](demo/resumeai-preview.gif)](demo/resumeai-demo-short-1080p.mp4) | [Watch Full Demo](demo/resumeai-demo-full-1080p.mp4) |

</div>

---

## Quick Start

### Prerequisites

- **Node.js** 18+ ([download](https://nodejs.org/))
- **Python** 3.10+ ([download](https://python.org/))
- **pdflatex** — [TeX Live](https://tug.org/texlive/) (Linux/Mac) or [MiKTeX](https://miktex.org/) (Windows)
- **Claude API Key** — [Get one free](https://console.anthropic.com/)

### Installation

```bash
# Clone the repo
git clone https://github.com/vineetkukreti/resume-creator.git
cd resume-creator

# Backend setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend setup
cd ../frontend
npm install
```

### Run

```bash
# Terminal 1 - Start backend
cd backend && source venv/bin/activate && uvicorn main:app --reload

# Terminal 2 - Start frontend
cd frontend && npm run dev
```

Open **http://localhost:5173** and start building your resume!

---

## AI Agents

ResumeAI includes **10 specialized AI agents**, each an expert in their domain:

| Agent | What it does |
|-------|--------------|
| **Grammar Guardian** | Catches every grammar, spelling, and punctuation error |
| **ATS Optimizer** | Adds keywords to pass Applicant Tracking Systems |
| **Achievement Quantifier** | Transforms "managed team" into "Led 12-person team, increasing productivity 40%" |
| **Content Polisher** | Elevates language from good to great |
| **Skills Mapper** | Maps your skills to job requirements |
| **Career Transition Guide** | Reframes experience for career changes |
| **Job Match Analyst** | Scores your resume against specific job descriptions |
| **Resume Architect** | Optimizes structure, flow, and layout |
| **Industry Expert** | Domain-specific advice (tech, finance, healthcare, etc.) |
| **Format Stylist** | Typography, spacing, and visual polish |

### Multi-Agent Orchestration

Run multiple agents together for comprehensive improvements:

```
"Run Grammar Guardian AND ATS Optimizer on my resume"
"First analyze with Job Match, then optimize with ATS Optimizer"
```

---

## Architecture

```
resume-creator/
├── backend/              # Python FastAPI
│   ├── main.py           # API endpoints (/compile, /templates)
│   ├── compiler.py       # pdflatex subprocess wrapper
│   └── templates/        # LaTeX templates (classic, modern, minimal)
│
├── frontend/             # React 19 + TypeScript + Vite
│   └── src/
│       ├── components/   # UI (chat, editor, preview panels)
│       ├── constants/    # AI agent definitions
│       ├── hooks/        # useCompile, useAgentChat, useTemplates
│       ├── lib/          # Claude API, PDF renderer
│       └── store/        # Zustand state (resume, agents, UI)
│
└── demo/                 # Demo videos and GIFs
```

---

## Tech Stack

<div align="center">

| Frontend | Backend | AI |
|----------|---------|-----|
| React 19 | FastAPI | Claude API |
| TypeScript | Python 3.10+ | Streaming responses |
| Vite 8 | pdflatex | 10 specialized agents |
| Tailwind CSS v4 | uvicorn | Multi-agent orchestration |
| Monaco Editor | | |
| Zustand | | |
| Framer Motion | | |

</div>

---

## Contributing

We love contributions! ResumeAI is **100% open source** and we welcome contributors of all skill levels.

### Ways to Contribute

- **Report bugs** — Found an issue? [Open an issue](../../issues/new)
- **Suggest features** — Have an idea? [Start a discussion](../../discussions)
- **Submit PRs** — Code, docs, templates — all welcome!
- **Add templates** — Create new LaTeX resume templates
- **Add agents** — Design new specialized AI agents
- **Spread the word** — Star the repo, share on social media

### Quick Contribution Guide

```bash
# Fork and clone
git clone https://github.com/vineetkukreti/resume-creator.git

# Create a branch
git checkout -b feature/amazing-feature

# Make your changes, then commit
git commit -m "Add amazing feature"

# Push and create PR
git push origin feature/amazing-feature
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

---

## Roadmap

- [ ] **More templates** — Executive, Creative, Academic, Tech
- [ ] **Import from LinkedIn** — One-click profile import
- [ ] **Export formats** — PDF, DOCX, HTML, JSON
- [ ] **Cover letter generator** — Matching cover letters
- [ ] **Interview prep** — Practice questions based on your resume
- [ ] **Analytics dashboard** — Track applications and responses
- [ ] **Collaborative editing** — Share and get feedback
- [ ] **Mobile app** — Edit on the go

**Want to help build these?** Check our [issues](../../issues) or [start a discussion](../../discussions)!

---

## Star History

If you find ResumeAI useful, please consider giving it a star! It helps others discover the project.

<div align="center">

[![Star History Chart](https://api.star-history.com/svg?repos=vineetkukreti/resume-creator&type=Date)](https://star-history.com/#vineetkukreti/resume-creator&Date)

</div>

---

## Support

- **Issues**: [GitHub Issues](../../issues)
- **Discussions**: [GitHub Discussions](../../discussions)
- **Twitter**: [@YourHandle](https://twitter.com/YourHandle)

---

## License

MIT License — feel free to use this for personal or commercial projects.

See [LICENSE](LICENSE) for details.

---

<div align="center">

**Built with Claude Code**

If this helped you land your dream job, [let us know](../../discussions)!

<br>

**[Get Started](#-quick-start)** • **[Star this repo](../../stargazers)** • **[Contribute](#-contributing)**

</div>
