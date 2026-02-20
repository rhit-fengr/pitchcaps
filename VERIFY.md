# Monorepo Verification Checklist

Run these commands to verify the monorepo is properly initialized:

## 1. Workspace Recognition
```bash
# Should list all packages
pnpm ls --depth 0
```
✓ Expected output: Lists `@pitchcaps/desktop`, `@pitchcaps/asr-service`, `@pitchcaps/shared`

## 2. TypeScript Configuration
```bash
# Should show no errors
pnpm -w exec tsc --noEmit
```
✓ Expected: No compilation errors

## 3. ESLint Check
```bash
# Should pass linting
pnpm -w lint
```
✓ Expected: All files pass linting

## 4. Auto-formatting
```bash
# Should format all files (check with git diff)
pnpm -w format
```
✓ Expected: Code formatted to 100 chars, CRLF line endings

## 5. Build All Packages
```bash
# Should build without errors
pnpm -w build
```
✓ Expected: All packages build to `dist/` directories

## 6. Individual Package Builds
```bash
# Desktop
pnpm --filter @pitchcaps/desktop build

# Shared
pnpm --filter @pitchcaps/shared build

# ASR (Python - just verification)
cd apps/asr-service && python -c "import src.server; print('✓ Python import OK')"
```

## 7. Line Ending Verification
```bash
# Check that Git recognizes line endings
git ls-files --eol
```
✓ Expected: `.ts`, `.tsx`, `.js`, `.json` show `crlf` (Windows)

## 8. Dependency Resolution
```bash
# Check that path aliases work
grep -r "@pitchcaps/shared" apps/desktop/package.json
```
✓ Expected: Shows `workspace:*` reference

## 9. Python Environment Setup
```bash
cd apps/asr-service
python -m venv venv
source venv/Scripts/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
```
✓ Expected: faster-whisper and websockets installed

## 10. Hot Reload Readiness (manual test)
```bash
# Terminal 1: ASR Service
cd apps/asr-service
python -m src.server

# Terminal 2: Desktop App (separate terminal window)
pnpm --filter @pitchcaps/desktop dev
```
✓ Expected: Both services start without errors

---

Once all checks pass, the monorepo is ready for Phase 1 implementation!

See [DEVELOPMENT.md](DEVELOPMENT.md) for next steps.
