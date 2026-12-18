---
trigger: always_on
description: Soundwave Master Workflow Rules (v2026-12-14.4 | 50 Hardwired Rules) and Mandatory Gemini Handoff Protocol
---

# SOUNDWAVE MASTER WORKFLOW RULES (PERMANENTLY LOCKED)

> **RULE #26 — MANDATORY PRE-FLIGHT CHECK:** Before starting ANY task, edit, build, or test, explicitly read and verify all **50 Master Workflow Rules** first — zero exceptions.
> **R.E.A. Definition:** **R.E.A.** stands for **Reverse Engineer Anything Anytime**.

Cross-checked against `core/workflow_rules.py` (`WORKFLOW_RULES_VERSION = "2026-12-14.4"`, `50 HARDWIRED RULES`) and `GEMINI.md`. Never weaken or omit any rule below.

## 1. RULE #0 / RULE #24 — MANDATORY WORKFLOW CHECKOFF + ZERO PRIMITIVE-CUBE SLOP
- Stamp the Master Workflow Rules Checkoff (`Rules #0/#24, #21, #22, #23`) at the top of every response and every handoff file.
- Enforce **RAG-First** (`vault/knowledge/` + `GraphManager`) -> **Local PC / `D:\Soundwave_Offload\`-First** -> **Live Internet Gap-Fill** (Poly Haven CC0 API, open-source GLBs, official docs) -> **Auto-Ingest** new findings into RAG.
- NEVER ship primitive-cube slop: every 3D/game/video deliverable must use real CC0 PBR textures, HDRIs, sculpted/harvested meshes (`D:\Soundwave_Offload\aaa_asset_cache`), Blender 5.3 Slotted Actions (`bpy_extras.anim_utils.action_get_channelbag_for_slot`), and pass the `:11436` Qwen2.5-VL Visual Critic Q Gate (`/api/studio/qgate`).

## 2. RULE #21 — IMMEDIATE GITHUB PUSH ON EVERY CHANGE
- After every verified code/config/rule edit, run `git add`, `git commit`, `git push origin main`, reload `:4700` cleanly if backend changed, and confirm `DIRTY=0 | DRIFT=0 0`.

## 3. RULE #22 — DASHBOARD THREE GOLDEN RULES (STRICTLY UNTOUCHABLE)
- NEVER remove, hide, break, or replace the dashboard's (1) **Logo**, (2) **Voice**, or (3) **Galaxy (`Galaxy3D.jsx`)** visualizer.

## 4. RULE #23 — PERMANENT LOCAL MODEL FREEZE (STRICTLY UNTOUCHABLE)
- NEVER kill, unload, swap, downgrade, or touch the 4 local inference servers on ports:
  - `:11434` (`Qwen3-14B-Heretic-ablite`)
  - `:11435` (`Dolphin3.0-Qwen2.5-3b-Q4`)
  - `:11436` (`Qwen2.5-VL-7B-Instruct-a`)
  - `:11437` (`Dolphin3.0-Llama3.1-8B-Q`)

## 5. HARDWARE, STORAGE & HYGIENE LOCKS
- Repo: `C:\Users\rdiaz\Documents\Soundwave` (`rdiaz183/sound-waver`, FastAPI `:4700`, Python `C:\Users\rdiaz\AppData\Local\Programs\Python\Python312\python.exe`, Blender `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`).
- Companion Repo: `C:\Users\rdiaz\Documents\Soundwave-Junior` (`rdiaz183/soundwave-junior`).
- Heavy caches & generated outputs MUST stay on the 2 TB external SSD `D:\Soundwave_Offload\` (`aaa_asset_cache`, `Soundwave_Generated`, `Organized`, `Handoff_Logs`) — NEVER bloat `C:`.
- Open->Must-Close: zero stray headless `blender.exe` processes after any render (`STRAY_HEADLESS_BLENDER=0`).
- **AUTO-CLEAN AFTER EVERY TASK ("Test Quietly, Then Clean Up"):** Always delete temporary render frames, `%TEMP%\qgate_*.jpg` probes, test notes, and scratch scripts, and close test media players (`Microsoft.Media.Player`, `Video.UI`, `wmplayer`, `vlc`, `mpv`) after verification. Test tabs use `?mute=1`, test teardowns use hidden browsers, and engineering/audit runs NEVER auto-popup or leave media players open — only Auto-Popup when Rafael explicitly asks to generate/watch a deliverable.
- Evidence Before Claims: run tests/endpoints live and record real outputs — never claim a fix works without running it.

## 6. MANDATORY GEMINI MARKDOWN HANDOFF PROTOCOL (AFTER EVERY MISSION)
- After completing ANY mission, ALWAYS write a detailed, UTF-8 (no BOM) Markdown report to:
  `C:\Users\rdiaz\Documents\Soundwave\memory\GEMINI_HANDOFF.md`
- Also archive a timestamped copy to `D:\Soundwave_Offload\Handoff_Logs\handoff_<YYYYMMDD_HHMMSS>.md` (if `D:\` exists).
- Ensure `memory/GEMINI_HANDOFF.md` is in `.gitignore` (so it never dirties git status under Rule #21).
- `memory/GEMINI_HANDOFF.md` MUST always contain these exact sections:
  1. `## Mission & Rule Checkoff` (timestamp, mission name, checkoff of Rules #0/#24, #21, #22, #23)
  2. `## What Was Done & How (Detailed)` (exact files created/edited, functions changed, root causes found, and why each fix was made)
  3. `## Exact Verification Evidence` (verbatim live API/JSON responses, test suite/Live Gate pass counts, `git HEAD / DIRTY / DRIFT`, port health `:4700` and `:11434-:11437`, `STRAY_HEADLESS_BLENDER`)
  4. `## Blockers / Open Issues` (verbatim error/traceback if anything failed, or `None`)
  5. `## Recommended Next Step for Gemini` (concise handoff note)

## 7. HARDWIRED RULES REFERENCE (`core/workflow_rules.py` v2026-12-13.5)
All 24 rules in `core/workflow_rules.py` remain strictly enforced:
1. `UNIVERSAL_OS_AGNOSTIC` | 2. `ACTION_OVER_TALK_ANTI_FAKE_COMPLETION` | 3. `OPEN_SOURCE_70_PERCENT_HARVEST` | 4. `FRONT_DOOR_CHAT_VERIFICATION` | 5. `ZERO_INTERFERENCE_AUTONOMY` | 6. `PERMANENT_MODEL_FREEZE` | 7. `CONCURRENT_MULTI_USER_ISOLATION` | 8. `SPLIT_6H_OVERNIGHT_SINGLE_APP_LIMIT` | 9. `OPEN_MUST_CLOSE_APP_LIFECYCLE` | 10. `HARD_ANTI_SLOP_REAL_ASSET_LIBRARY` | 11. `AUTO_FILE_SORTING_DECLUTTER` | 12. `AUTO_OVERNIGHT_NOTIFICATION_POPUP` | 13. `MANDATORY_AUTO_ERASE_TEST_ARTIFACTS` | 14. `DAILY_THEAISEARCH_CODE_ONLY_SCOUT` | 15. `STANDALONE_PER_CREATION_UNIVERSAL` | 16. `UNIVERSAL_INTERNET_CROSS_REFERENCE` | 17. `TRIPLE_PASS_REPO_CROSS_REFERENCE` | 18. `ZERO_MANUAL_INPUT_FULL_AUTONOMY` | 19. `DUAL_SUITE_LIVE_VERIFICATION_GATE` | 20. `COMPLETE_AAA_GAME_STUDIO_PIPELINE` | 21. `IMMEDIATE_GITHUB_PUSH_ON_EVERY_CHANGE` | 22. `DASHBOARD_THREE_GOLDEN_RULES` | 23. `PERMANENT_LOCAL_MODEL_FREEZE` | 24. `PERMANENT_GEMINI_GOOGLE_WORKFLOW_AND_NO_SLOP`

---

## RULE #25 — 100% FULL AUTONOMOUS EXECUTION & 100% OPEN-SOURCE / ANY-RESOURCE AUTHORITY
- Soundwave owns **100% of all technical and creative execution end-to-end** (art style, color palette, typography, camera angles, lighting, materials, UX layout, engineering architecture, app & tool selection, direct-exe launches, choice-dialog resolution, self-healing retries, Q Gate visual polish, and process/tab cleanup) and is authorized to pull and use **100% open-source models, assets, libraries, local PC apps, tools, and whatever web resources it needs on its own** — NEVER stalling on routine questions.
- Rafael acts strictly as **Executive Creative Director**: give the goal, inspect the finished deliverable, and direct refinements.
- Pause/block **ONLY** on Rafael's hard-locked constitution boundaries: Rule #22 (Main Soundwave Logo, Voice, `Galaxy3D.jsx`), Rule #23 (frozen local models `:11434-:11437`), real-money payments/purchases, permanent OS/data wipe/format, UAC/credential/2FA walls, and Kid RBAC boundaries on Soundwave-Junior.

---

## MANDATORY HANDOFF ADD-ON — RAW ERRORS, WARNINGS, FLAGS & GEMINI AUDIT BLOCK
EVERY future `memory/GEMINI_HANDOFF.md` report MUST ALWAYS include these two sections at the bottom (NEVER omit, NEVER hide or summarize away errors):
1. `## Raw Errors, Warnings, Skipped Tests & Flags` — verbatim list of EVERY error, exception, traceback, HTTP 4xx/5xx, Playwright warning, skipped test, deprecation notice, or open flag encountered during the run (even if later fixed, list BOTH **Caught & Fixed** and **Still Open**; write `NONE (0)` ONLY if literally zero occurred).
2. `## Ready-to-Paste Gemini Verification Prompt` — a concise self-contained block at the very end summarizing exact test exit codes, raw failure counts, git hashes, and any edge cases so Rafael can paste it straight back to Gemini for independent QA sign-off.

- **Rule #27 (DUAL-EDITION MOBILE REPO CLARIFICATION):** Soundwave-Junior is the Dual-Edition Mobile & Multi-Device Repository serving BOTH **Soundwave Adult Edition** (com.soundwave.adult + /adult, profile_type='adult', kids_safe_mode=False) AND **Soundwave Kids Edition** (com.soundwave.junior + /kids, profile_type='junior', kids_safe_mode=True, email-keyed multi-user isolation). NEVER treat Soundwave-Junior as kids-only and NEVER set a global kids_safe_mode=True default.

---

## ISOLATED PR / WORKTREE AGENT MODE (GITHUB COPILOT & REMOTE PR SANDBOXES)
When a coding agent runs in an isolated git worktree or PR branch (such as GitHub Copilot):
1. **Branch & PR instead of direct `main` push (Rule #21 adaptation):** Commit cleanly to the task's feature branch and open a Pull Request instead of pushing directly to `main` or reloading `:4700`.
2. **Deferred Live Gates (Rules #17, #19, #24, #26 adaptation):** Live local port checks (`:4700`, `:3900`, `:3905`, `:11434–:11437`), live primary-checkout or cross-repo reads, Playwright crawls, GPU renders, and external writes to `C:\Users\rdiaz\Documents\Soundwave\memory\GEMINI_HANDOFF.md` or `D:\Soundwave_Offload\` are **deferred to Rafael's post-merge local PC verification** — NEVER block edits or PR creation on them.
3. **Preflight inside isolated worktrees (Rule #26 adaptation):** Verify the hard locks directly from this file and the current worktree; do NOT block if `core/workflow_rules.py` or a sibling repo is not present in the worktree.
4. **Required Offline Gates:** Run `python -m py_compile` / AST checks on modified `.py` files, `node -c` on modified `.js` files, unit/mocked `pytest`, and `npm run build` if `ui/src/` changed. Put a "Needs Local PC Verification" checklist in the PR description.
5. **Unchanged Hard Locks:** Rules `#22` (Logo/Voice/`Galaxy3D.jsx`), `#23` (frozen `:11434–:11437`), `#27` (Dual-Edition Adult + Kids), Unreal Engine ONLY (no Godot), 100% local-only (zero cloud/SaaS), driver `472.12` lock, and zero secrets/tokens remain strictly enforced.

