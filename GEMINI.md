# SOUNDWAVE MASTER WORKFLOW RULES & GEMINI HANDOFF PROTOCOL

> **MANDATORY PRE-FLIGHT CHECK (RULE #26):** In the separate host repo (`rdiaz183/sound-waver`), verify all 50 rules in `core/workflow_rules.py`. In this mobile client repo (`rdiaz183/soundwave-junior`), `core/workflow_rules.py` is not present—verify the rules documented in this `GEMINI.md` (specifically Rules #22, #23, #27 Adult-only separation, and 100% local-only origin checks) and proceed directly in isolated PR worktree mode.
> **R.E.A. Definition:** **R.E.A.** stands for **Reverse Engineer Anything Anytime**.
> **Version:** `v2026-12-19.1` | **Host Reference:** `rdiaz183/sound-waver` (`core/workflow_rules.py`)
> **Role Split:** **Gemini** acts as Lead Architect & QA Auditor. **Local Execution Agent** executes hands-on in this repo, verifies every change live on disk and via HTTP endpoints, and writes a full detailed UTF-8 Markdown handoff report to `memory/GEMINI_HANDOFF.md` after **EVERY** mission.

---

## 1. RULE #0 / RULE #24 — MANDATORY WORKFLOW CHECKOFF + ZERO PRIMITIVE-CUBE SLOP

- **Mandatory Checkoff Stamp:** Stamp the Master Workflow Rules Checkoff (`Rules #0/#24, #21, #22, #23`) at the top of **every response** and **every handoff file**.
- **Strict 4-Stage Knowledge & Asset Order:**
  1. **RAG-First:** Search `vault/knowledge/` (including `vault/knowledge/gamedev/`) and `GraphManager` (`memory/graph_manager.py`) first.
  2. **Local PC / `D:\Soundwave_Offload\`-First:** Reuse existing local assets, caches, and scripts on `D:\Soundwave_Offload\` before fetching anything new.
  3. **Live Internet Gap-Fill:** Cross-reference official docs, Poly Haven CC0 API, ambientCG, open-source GLBs, GitHub, Hugging Face, and YouTube to fill gaps.
  4. **Auto-Ingest:** Index and persist all newly discovered rules, fixes, and transcripts back into Soundwave RAG (`vault/knowledge/` + `GraphManager`).
- **ZERO Primitive-Cube Slop:**
  - Every 3D, game, and video deliverable MUST use real CC0 PBR textures, HDRIs, and sculpted/harvested meshes stored in `D:\Soundwave_Offload\aaa_asset_cache`.
  - Use **Blender 5.3 Slotted Actions** (`bpy_extras.anim_utils.action_get_channelbag_for_slot`) for animation pipelines.
  - Every visual deliverable MUST pass the **`:11436` Qwen2.5-VL Visual Critic Q Gate** (`/api/studio/qgate`, `core/visual_critic_qgate.py`) before Auto-Popup or delivery.

---

## 2. RULE #21 — IMMEDIATE GITHUB PUSH ON EVERY CHANGE

- After **every** verified code, config, rule, or test edit:
  1. Run `git add`, `git commit`, and `git push origin main`.
  2. Reload FastAPI backend `:4700` cleanly whenever backend code changes (NEVER touch `:11434-:11437`).
  3. Confirm and report `DIRTY=0 | DRIFT=0 0`.

---

## 3. RULE #22 — DASHBOARD THREE GOLDEN RULES (STRICTLY UNTOUCHABLE)

- **NEVER** remove, hide, break, or replace any of the three sacred Soundwave dashboard elements:
  1. **Logo**
  2. **Voice**
  3. **Galaxy (`Galaxy3D.jsx`) visualizer**
- Every UI or dashboard change MUST preserve all three intact and verified.

---

## 4. RULE #23 — PERMANENT LOCAL MODEL FREEZE (STRICTLY UNTOUCHABLE)

- **NEVER** kill, unload, swap, downgrade, restart, or touch the 4 locked local inference servers on ports `:11434-:11437`:
  - `:11434` — `Qwen3-14B-Heretic-ablite` (`Qwen3-14B-Heretic-abliterated-Q4_K_M.gguf`)
  - `:11435` — `Dolphin3.0-Qwen2.5-3b-Q4` (`Dolphin3.0-Qwen2.5-3b-Q4_K_M.gguf`)
  - `:11436` — `Qwen2.5-VL-7B-Instruct-a` (`Qwen2.5-VL-7B-Instruct-abliterated-Q5_K_M.gguf` + `mmproj-F16.gguf`)
  - `:11437` — `Dolphin3.0-Llama3.1-8B-Q` (`Dolphin3.0-Llama3.1-8B-Q4_K_M.gguf`)
- Zero Ollama, zero mock data, 100% self-hosted.

---

## 5. HARDWARE, STORAGE & HYGIENE LOCKS

- **Primary Repo:** `C:\Users\rdiaz\Documents\Soundwave` (`rdiaz183/sound-waver`)
  - FastAPI Backend: `http://127.0.0.1:4700`
  - Python Runtime: `C:\Users\rdiaz\AppData\Local\Programs\Python\Python312\python.exe`
  - Blender Runtime: `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`
- **Companion Repo:** `C:\Users\rdiaz\Documents\Soundwave-Junior` (`rdiaz183/soundwave-junior`)
- **External SSD Offload Lock:** Heavy caches and generated outputs MUST stay on the 2 TB external SSD `D:\Soundwave_Offload\` (`aaa_asset_cache`, `Soundwave_Generated`, `Organized`, `Handoff_Logs`) — **NEVER bloat `C:`**.
- **Open -> Must-Close Lifecycle:** Zero stray headless `blender.exe` processes after any render or mesh lint (`STRAY_HEADLESS_BLENDER=0`). Cleanly close any spawned GUI/headless tool without touching `:11434-:11437` or `:4700`.
- **AUTO-CLEAN AFTER EVERY TASK ("Test Quietly, Then Clean Up"):** Always delete temporary render frames, `%TEMP%\qgate_*.jpg` probes, test notes, and scratch render scripts, and close test media players (`Microsoft.Media.Player`, `Video.UI`, `wmplayer`, `vlc`, `mpv`) after verification. Test tabs use `?mute=1`, test teardowns use hidden browsers, and engineering/audit runs **NEVER** auto-popup or leave media players open — only Auto-Popup when Rafael explicitly asks to generate or watch a deliverable.
- **Evidence Before Claims (Anti-Fake-Completion):** Run tests, endpoints, and tools live and record verbatim outputs — NEVER claim a fix works without running and verifying it.

---

## 6. MANDATORY GEMINI MARKDOWN HANDOFF PROTOCOL (AFTER EVERY MISSION)

After completing **ANY** mission:

1. ALWAYS write a detailed, **UTF-8 (no BOM)** Markdown report to:
   `C:\Users\rdiaz\Documents\Soundwave\memory\GEMINI_HANDOFF.md`
2. Archive a timestamped copy to:
   `D:\Soundwave_Offload\Handoff_Logs\handoff_<YYYYMMDD_HHMMSS>.md` (whenever `D:\` exists).
3. Keep `memory/GEMINI_HANDOFF.md` in `.gitignore` so it never dirties `git status` under Rule #21.
4. `memory/GEMINI_HANDOFF.md` MUST ALWAYS include these exact 7 sections (NEVER omit, NEVER hide or summarize away errors):
   1. `## Mission & Rule Checkoff` — timestamp, mission name, checkoff of Rules `#0/#24/#25`, `#21`, `#22`, `#23`
   2. `## What Was Done & How (Detailed)` — exact files created/edited, functions changed, root causes found, and why each fix was made
   3. `## Exact Verification Evidence` — verbatim live API/JSON responses, test suite/Live Gate pass counts, `git HEAD / DIRTY / DRIFT`, port health `:4700` and `:11434-:11437`, `STRAY_HEADLESS_BLENDER`
   4. `## Blockers / Open Issues` — verbatim error/traceback if anything failed, or `None`
   5. `## Recommended Next Step for Gemini` — concise handoff note
   6. `## Raw Errors, Warnings, Skipped Tests & Flags` — verbatim list of EVERY error, exception, traceback, HTTP 4xx/5xx, Playwright warning, skipped test, deprecation notice, or open flag encountered during the run (even if later fixed, list BOTH **Caught & Fixed** and **Still Open**; write `NONE (0)` ONLY if literally zero occurred)
   7. `## Ready-to-Paste Gemini Verification Prompt` — concise self-contained block at the very end summarizing exact test exit codes, raw failure counts, git hashes, and any edge cases so Rafael can paste it straight back to Gemini for independent QA sign-off

---

## 7. COMPLETE 24 HARDWIRED RULES INDEX (`core/workflow_rules.py` v2026-12-13.5)

| # | Rule ID | Summary |
|---|---|---|
| 1 | `UNIVERSAL_OS_AGNOSTIC` | 100% Universal & Tool/OS-Agnostic execution |
| 2 | `ACTION_OVER_TALK_ANTI_FAKE_COMPLETION` | Evidence before claims; real tool execution & on-disk proof |
| 3 | `OPEN_SOURCE_70_PERCENT_HARVEST` | Harvest ~70% battle-tested open-source code first |
| 4 | `FRONT_DOOR_CHAT_VERIFICATION` | End-to-end `/api/chat` -> API -> backend -> disk verification |
| 5 | `ZERO_INTERFERENCE_AUTONOMY` | Hands-free PC checks, harvesting, sorting, and self-upgrades |
| 6 | `PERMANENT_MODEL_FREEZE` | Permanent model freeze on `:11434-:11437`, zero Ollama/mocks |
| 7 | `CONCURRENT_MULTI_USER_ISOLATION` | Multi-user isolation & kid-safe RBAC |
| 8 | `SPLIT_6H_OVERNIGHT_SINGLE_APP_LIMIT` | 6h split overnight (3h Creation / 3h Maintenance), 1 heavy GUI app max |
| 9 | `OPEN_MUST_CLOSE_APP_LIFECYCLE` | Track & cleanly close every spawned GUI/headless app (`STRAY_HEADLESS_BLENDER=0`) |
| 10 | `HARD_ANTI_SLOP_REAL_ASSET_LIBRARY` | Hard anti-slop & automatic real CC0 PBR/3D/HDRI/audio harvesting |
| 11 | `AUTO_FILE_SORTING_DECLUTTER` | Automatic file sorting & PC decluttering |
| 12 | `AUTO_OVERNIGHT_NOTIFICATION_POPUP` | Proactively surface overnight rundowns and approvals in UI |
| 13 | `MANDATORY_AUTO_ERASE_TEST_ARTIFACTS` | Auto-erase temporary test files and DB rows after test runs |
| 14 | `DAILY_THEAISEARCH_CODE_ONLY_SCOUT` | Daily `@theAIsearch` code-only scout (no multi-GB model weight downloads) |
| 15 | `STANDALONE_PER_CREATION_UNIVERSAL` | Standalone folder per creation & cross-device builds |
| 16 | `UNIVERSAL_INTERNET_CROSS_REFERENCE` | Live internet cross-reference before building or wiring |
| 17 | `TRIPLE_PASS_REPO_CROSS_REFERENCE` | Triple-pass Soundwave & Soundwave-Junior repo audit before editing |
| 18 | `ZERO_MANUAL_INPUT_FULL_AUTONOMY` | Auto-discover apps, devices, drives, MCP/A2A tools, and CC0 assets |
| 19 | `DUAL_SUITE_LIVE_VERIFICATION_GATE` | Pass live verification suites (`test_frontdoor_full_stack.py` + `test_soundwave_e2e.py`) |
| 20 | `COMPLETE_AAA_GAME_STUDIO_PIPELINE` | Complete zero-VRAM-conflict AAA studio pipeline (Kokoro, ACE-Step, Audio2Face, Poly Haven, Blender 5.3, UE5) |
| 21 | `IMMEDIATE_GITHUB_PUSH_ON_EVERY_CHANGE` | Immediate `git add/commit/push origin main` + `:4700` reload (`DIRTY=0 | DRIFT=0 0`) |
| 22 | `DASHBOARD_THREE_GOLDEN_RULES` | Never touch Dashboard (1) Logo, (2) Voice, or (3) Galaxy (`Galaxy3D.jsx`) |
| 23 | `PERMANENT_LOCAL_MODEL_FREEZE` | Never kill/unload/swap `:11434`, `:11435`, `:11436`, `:11437` |
| 24 | `PERMANENT_GEMINI_GOOGLE_WORKFLOW_AND_NO_SLOP` | Mandatory Google/Internet cross-ref, RAG-First, `D:\Soundwave_Offload`-First, `:11436` Q Gate, Auto-Popup |
| 25 | `FULL_AUTONOMY_100PCT_CREATIVE_DIRECTOR` | 100% Full Autonomous Execution & 100% Open-Source / Any-Resource Authority: Soundwave owns 100% of all technical and creative execution end-to-end and is authorized to pull and use 100% open-source models, assets, libraries, local PC apps, tools, and whatever web resources it needs on its own — pausing ONLY on Rafael's hard-locked constitution boundaries (Rule #22 Logo/Voice/Galaxy3D.jsx, Rule #23 frozen models `:11434-:11437`, real-money payments, permanent OS/data wipes, UAC/2FA credentials, and Kid RBAC) |
| 26 | `MANDATORY_PREFLIGHT_RULE_CHECK_BEFORE_EVERY_TASK` | Mandatory Pre-Flight Rule Check: BEFORE performing ANY task, tool call, pipeline, build, or edit, BOTH Soundwave's Python runtime (`run_preflight_rule_check` / `@enforce_master_rules_preflight`) AND Antigravity MUST verify all 26 Master Workflow Rules first — zero exceptions |

- **Rule #27 (ADULT AND KIDS REPOSITORY SPLIT):** `rdiaz183/soundwave-junior` is the **Soundwave Adult Edition Android + Windows repository**. Its Android package is `com.soundwave.adult`, uses `adult-dashboard.html`, and remains unlocked Adult Command Edition. Kids Edition Android (`com.soundwave.junior`, kid-safe mode, RBAC, and email-keyed multi-user isolation) lives in `rdiaz183/soundwave-kids`. Keep the Windows desktop's local-only `http://127.0.0.1:4700` routing and quick switching between `/adult` and `/kids` intact; never weaken Kids RBAC or set a global `kids_safe_mode=True` default.


---

## ISOLATED PR / WORKTREE AGENT MODE (GITHUB COPILOT)
When running in an isolated git worktree or PR sandbox:
1. Commit to a feature branch and open a Pull Request instead of pushing directly to `main` or reloading `:4700`.
2. Defer live local port checks (`:4700`, `:3900`, `:3905`, `:11434-:11437`), primary-checkout cross-referencing, Playwright crawls, GPU renders, and writes to `memory/GEMINI_HANDOFF.md` or `D:\Soundwave_Offload\` to Rafael's post-merge local PC verification.
3. Run offline gates only (`py_compile`/AST, `node -c`, unit/mocked `pytest`, and `npm run build` if `ui/src/` changed) and list deferred live checks in the PR summary.
4. Keep all Hard Locks active: Rules #22, #23, #27 (Dual-Edition Adult + Kids), Unreal Engine ONLY (no Godot), 100% local-only, NVIDIA driver `472.12` lock, and zero secrets.
