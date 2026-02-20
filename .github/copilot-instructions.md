# PitchCaps AI Agent Instructions

## Project Overview
PitchCaps is a **Windows desktop MVP** for real-time live captions using local ASR (Automatic Speech Recognition). The architecture spans three main areas:

- **Desktop**: Electron + React + TypeScript (microphone capture, UI, session management)
- **ASR Service**: Python faster-whisper WebSocket server (local speech-to-text)
- **Shared Packages**: TypeScript types, schemas, and utilities

This is a **greenfield Phase 1 project** — the codebase does not yet exist. Follow the architectural decisions documented in [README.md](../README.md).

## Architecture Essentials

### Core Data Model
Three foundational types (defined in `/packages/shared/src/schema`):

1. **Session**: `{ id, startedAt, endedAt, source: "mic", language, settingsSnapshot }`
2. **Segment**: `{ sessionId, tStartMs, tEndMs, text, isFinal, lang?, translation?, confidence? }`
3. **Export**: TXT format `[mm:ss] text` or JSON with full session + segments

**Critical principle**: Only final segments are persisted to SQLite; partial transcripts update the UI only.

### Cross-Component Communication

**Desktop ↔ ASR Service**: WebSocket protocol (see Protocol section below)
- Client sends: audio chunks (16-bit PCM, 16kHz mono), config messages
- Server returns: `transcript.partial` (real-time) and `transcript.final` (when speech ends)

**Desktop internal**: Zustand or Redux for state management; events flow from mic capture → websocket client → store → UI

### WebSocket Message Protocol
```
Client → Server:
  { "type": "config", "language": "auto|en|zh", "sample_rate": 16000 }
  (binary audio frames: PCM16 little-endian)

Server → Client:
  { "type": "transcript.partial", "text": "...", "tStartMs": 0, "tEndMs": 500, "isFinal": false }
  { "type": "transcript.final", "text": "...", "tStartMs": 0, "tEndMs": 500, "isFinal": true }
  { "type": "error", "message": "...", "code": "..." }
```
Audio Chunk Contract (MVP):

Sample format: PCM16 LE

Channels: mono

Sample rate: 16000 Hz

Chunk duration: 200ms (3200 samples, 6400 bytes)

Client sends chunks sequentially; server assumes ordered delivery

Time base: tStartMs/tEndMs are relative to session start (0ms)

## Repository Structure (WIP)
```
/apps/desktop               # Electron + React + TS
/apps/asr-service          # Python faster-whisper WebSocket service
/packages/shared           # TS types, schemas, utilities
/docs                      # Architecture docs
.github/workflows/ci.yml   # Windows CI (lint + build)
```

## Developer Workflows

### Setup
```bash
# Install dependencies (pnpm monorepo)
pnpm install -w

# Develop (both services together)
pnpm --filter desktop dev      # Terminal 1: Electron app
python -m asr_service         # Terminal 2: ASR WebSocket (from /apps/asr-service)

# Build
pnpm -w build                 # Builds all packages
```

### Testing & Validation
- **Lint**: `pnpm -w lint` (ESLint + Prettier)
- **Manual acceptance**: [See verification checklist in README.md](../README.md#F)

### Windows-Specific Concerns
- ASR service must run as subprocess (Electron will auto-launch in dev, manual for now)
- Audio capture via WebAudio API (standard browser API, works cross-platform)
- Database: `better-sqlite3` or `sqlite3` (blocking I/O, acceptable for session writes)
- Export: Use Windows file dialogs for save paths

## Project-Specific Patterns & Conventions

### Phase 1 Constraints
- **Translation**: Mock-only (returns `[EN] text` or `[ZH] text`); no real API calls
- **System audio loopback**: Explicitly deferred to Phase 1.5/2
- **Speaker diarization**: Out of scope
- **ASR model**: Start with `small` (8GB VRAM equiv.), `int8` compute for CPU

### Configuration Defaults (ASR Service)
```python
model = "small"
compute_type = "int8"  # CPU-safe on Windows
language = "auto"      # User can override to "en" or "zh"
beam_size = 1–3       # Lower latency over accuracy in Phase 1
```

### UI Component Organization (Desktop)
- **Main window**: Session controls (Start/Pause/Stop) + live transcript list + Export button + Overlay toggle
- **Overlay**: Frameless, always-on-top, transparent background; displays last 2–3 lines
- **Settings overlay**: Font size, opacity, max lines — stored in settings snapshot on session end

### Database Schema
```sql
-- /apps/desktop/src/main/db/schema.sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  startedAt INTEGER,
  endedAt INTEGER,
  source TEXT,
  language TEXT,
  settingsSnapshot TEXT
);

CREATE TABLE segments (
  id TEXT PRIMARY KEY,
  sessionId TEXT NOT NULL REFERENCES sessions(id),
  tStartMs INTEGER,
  tEndMs INTEGER,
  text TEXT,
  isFinal INTEGER,
  lang TEXT,
  translation TEXT,
  confidence REAL
);

CREATE INDEX idx_segments_sessionId ON segments(sessionId);
```

## Priority Implementation Order (Epics)

1. **Bootstrap** (Day 1): Monorepo + tooling + CI
2. **ASR Service** (Days 2–4): WebSocket server + faster-whisper + chunk processing
3. **Mic Capture + IPC** (Days 3–6): Electron, WebAudio, connectivity to ASR
4. **Overlay Window** (Days 6–9): Frameless, transparent, always-on-top subtitle display
5. **Session + Export** (Days 8–12): SQLite schema, TXT/JSON exports, persistence
6. **Mock Translation** (Days 11–14): Translation pipeline (mock only)

Each epic contains 2–4 GitHub Issues with specific acceptance criteria (see [README.md Epic section](../README.md#D)).

## Key Files to Understand
- [README.md](../README.md): Complete spec, data model, and issue backlog with AC
- `/apps/asr-service/src/server.py`: ASR WebSocket server (to be created)
- `/apps/desktop/src/main`: Electron main process, mic capture, DB
- `/apps/desktop/src/renderer`: React UI for main + overlay windows
- `/packages/shared/src/types.ts`: Shared TypeScript definitions
- `.github/workflows/ci.yml`: Windows CI pipeline

## Common Pitfalls to Avoid
- **Audio pipeline**: Ensure 16-bit PCM, 16kHz, mono — mismatches will cause silent or corrupted ASR output
- **IPC timing**: Electron renderer cannot block waiting for ASR; use event emitters or promises
- **Database writes**: Write only final segments; partial updates should stay in-memory store only
- **VAD (silence detection)**: Phase 1 uses simple timeout (e.g., 800ms silence = trigger final); don't over-engineer
- **Translation context**: Mock provider ignores it; Phase 2 design will use it — plan interface now

## Configuration Files (to create)
- `tsconfig.json`: Shared TS config for monorepo
- `.eslintrc.json` + `.prettierrc.json`: Unified linting
- `.editorconfig`: Windows line endings (CRLF)
- `pnpm-workspace.yaml`: Monorepo declaration

---

**Last updated**: February 2026 | **Phase**: MVP / Phase 1 | **Status**: Greenfield (spec + implementation plan ready, code TBD)
