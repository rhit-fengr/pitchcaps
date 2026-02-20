# PitchCaps Developer Guide

## Quick Start

```bash
# Install dependencies
pnpm install -w

# Run linter
pnpm -w lint

# Build all packages
pnpm -w build
```

## Workspace Structure

```
/apps
  /desktop              # Electron + React + TypeScript app
  /asr-service          # Python faster-whisper WebSocket server
/packages
  /shared               # Shared TypeScript types and utilities
/docs                   # Documentation
```

## Development Workflows

### Desktop App
```bash
pnpm --filter @pitchcaps/desktop dev
```
Starts Electron app with hot reload (requires ASR service running separately).

### ASR Service
```bash
cd apps/asr-service
python -m venv venv
source venv/Scripts/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m src.server
```
Runs WebSocket server on `127.0.0.1:8000` (configurable).

### Shared Package
```bash
pnpm --filter @pitchcaps/shared build
```
Builds TypeScript types for use by other packages.

## Configuration

- **pnpm-workspace.yaml** - Workspace declaration
- **tsconfig.json** - Root TypeScript config (extended by each package)
- **.eslintrc.json** - ESLint rules (TypeScript + React + Prettier)
- **.prettierrc.json** - Code formatting (100 char width, CRLF for Windows)
- **.editorconfig** - Editor settings (CRLF for TypeScript, LF for Python)
- **.gitignore** - Git ignore patterns (node_modules, Python venv, build outputs)

## Linting & Formatting

```bash
# Check all code
pnpm -w lint

# Auto-fix issues
pnpm -w lint:fix

# Format code
pnpm -w format
```

## Architecture

See [README.md](./README.md) for Phase 1 specification, data models, and implementation roadmap.

Detailed AI agent instructions: [.github/copilot-instructions.md](.github/copilot-instructions.md)
