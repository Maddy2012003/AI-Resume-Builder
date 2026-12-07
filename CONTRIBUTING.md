# Contributing to ResumeAI

First off, thank you for considering contributing to ResumeAI! It's people like you that make ResumeAI such a great tool.

## Code of Conduct

By participating in this project, you agree to maintain a welcoming, inclusive, and harassment-free environment for everyone.

## How Can I Contribute?

### Reporting Bugs

Before creating a bug report, please check existing issues to avoid duplicates.

When creating a bug report, include:
- **Clear title** describing the issue
- **Steps to reproduce** the behavior
- **Expected behavior** vs what actually happened
- **Screenshots** if applicable
- **Environment** (OS, browser, Node version, Python version)

### Suggesting Features

Feature requests are welcome! Please:
- Check if the feature is already in the [Roadmap](README.md#-roadmap)
- Open a [Discussion](../../discussions) to gauge interest
- Be specific about the use case and benefits

### Pull Requests

1. **Fork the repo** and create your branch from `main`
2. **Follow the code style** of the project
3. **Test your changes** thoroughly
4. **Update documentation** if needed
5. **Write a clear PR description**

## Development Setup

```bash
# Clone your fork
git clone https://github.com/vineetkukreti/resume-creator.git
cd resume-creator

# Backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install

# Run both (in separate terminals)
cd backend && uvicorn main:app --reload
cd frontend && npm run dev
```

## Project Structure

```
resume-creator/
├── backend/
│   ├── main.py          # FastAPI endpoints
│   ├── compiler.py      # LaTeX compilation
│   └── templates/       # Resume templates
│
└── frontend/
    └── src/
        ├── components/  # React components
        ├── constants/   # Agent definitions (agents.ts)
        ├── hooks/       # Custom hooks
        ├── lib/         # Utilities
        └── store/       # Zustand stores
```

## Adding a New Template

1. Create `backend/templates/yourtemplate.tex`
2. Use existing templates as reference
3. Restart backend — auto-discovered
4. Submit PR with preview image

## Adding a New AI Agent

1. Edit `frontend/src/constants/agents.ts`
2. Add your agent following the existing pattern:

```typescript
{
  id: 'your-agent',
  name: 'Your Agent Name',
  description: 'What this agent does',
  icon: YourIcon,
  color: '#hexcolor',
  systemPrompt: `Your agent's system prompt...`,
  suggestedPrompts: [
    'Example prompt 1',
    'Example prompt 2',
  ],
}
```

3. Add the type to `frontend/src/types/agent.ts`
4. Test thoroughly
5. Submit PR

## Commit Messages

Follow conventional commits:

```
feat: add new template for executives
fix: resolve PDF rendering on Safari
docs: update installation instructions
style: format code with prettier
refactor: simplify agent selection logic
test: add tests for compiler endpoint
```

## Getting Help

- **Questions?** Open a [Discussion](../../discussions)
- **Found a bug?** Open an [Issue](../../issues)
- **Want to chat?** Reach out on Twitter

## Recognition

Contributors will be recognized in:
- README contributors section
- Release notes
- Our eternal gratitude

Thank you for making ResumeAI better!
