# Verification report — 18 December 2026

| Check | Result |
|---|---|
| Node test suite | 14/14 PASS |
| Actual OpenUI Renderer interaction in jsdom | 1/1 PASS — comparison, evidence, risk, PDF audit components mount and human verdict changes |
| TypeScript compile | PASS |
| Vite production build | PASS |
| HTTP smoke | PASS — local status, HTML, PDF fixture; invalid query 400, no-provider call 503 |
| Actual clean PDF through PDF.js | PASS — 0 non-painting text pages, no instruction-like patterns |
| Actual hidden PDF through PDF.js | PASS — one non-painting text page, instruction pattern detected |
| PDF graphics state and 5 MB boundary | PASS |
| Free model allowlist/paid opt-in controls | PASS |
| PDF visual render | PASS — clean and hidden fixtures are pixel-identical when rendered at 90 DPI |
| Real browser via Playwright | PASS — desktop 1440×900, mobile 390×844, comparison, human review, both PDF fixtures, uploads, size boundary, exports and no page errors |
| Live Thesys/OpenAI and live Monid | PASS — actual combined browser run; Monid tinyfish /free/search HTTP 200, eight usable sources, quoted and reported USD 0; Thesys free model selected panels. Account-level Thesys billing not independently reconciled. |
| Real combined screen recording | PASS — 58.92 s; manually controlled verdict, receipt, PDF audit, exports |
| Public repository, video upload, social post, competition submission | NOT DONE — external account sign-in required |

Synthetic fixture render SHA-256 (both clean and hidden): 7317531f14b71ea64633ccc6b1aecda8047406053796d1febff3da2b50770fe6.

Test commands: `npm test`, `npm run test:ui`, `npm run build`. Browser smoke starting script is in `tests/browser_smoke.py`; install Playwright/Chromium only in an approved environment, then run `python tests/browser_smoke.py` with production server on port 8787. Test results are not a universal PDF safety or product security guarantee.

For remote providers, only public, nonsensitive test inputs. Record actual responses and costs before claiming success. The package defaults to deterministic mode without credentials; real calls were verified with private credentials that are intentionally excluded. 
