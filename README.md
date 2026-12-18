# ResearchProof — evidence before confidence

ResearchProof turns a research question into an interactive evidence-review workspace using the official OpenUI React renderer. It separates sources from instructions, leaves verdicts to the human, and performs a local PDF audit for text that ordinary visual inspection may miss.

**As of 18 December 2026:** runnable offline; genuine zero-price Monid search and Thesys free-model selection have passed in a real Chromium browser. This is a competition candidate, not an already submitted or award-winning project.

## Run

Node 24 (tested; use a compatible current Node version).
```sh
npm ci
npm test
npm run test:ui
npm run build
npm start
```
Open http://127.0.0.1:8787. The included synthetic PDF fixtures and curated evidence sample require no key, no model calls and no money.

In the workspace, choose **Compare AI agent defenses**; inspect a source, select a verdict and export. Choose **Audit hidden instructions**, then compare the clean and hidden-text synthetic PDFs. Visually the two fixtures are identical; the second is detected by the local parser. Inspect the generated OpenUI Lang to see the actual component composition. `tests/` contains the real parser and renderer checks; `submission/evidence/` contains the rendered PDF fixture, not a claimed app screenshot.

## Optional live providers

See `.env.example`. Copy it to a private `.env` (never commit or paste credentials into chat). Use `node --env-file=.env --import tsx server/index.ts` to start after building.

- Gateway: create a server-side inference key in the official Thesys console. Verify the account is on a free plan, token pricing of the exact model ID and no automatic charging. Only then set `ENABLE_MODEL=true`, `THESYS_FREE_CONFIRMED=true` and `THESYS_API_KEY`. The allowlisted free-model candidate is `google/gemini-3.1-flash-lite-free`; recheck its availability and pricing. Free model request data may be used for training, so use public nonsensitive questions only. Never transmit private PDFs.
- Monid: set `MONID_API_KEY` and `ENABLE_LIVE_RETRIEVAL=true` only after verifying the official tinyfish `/free/search` endpoint and zero total price, then set `MONID_FREE_SEARCH_CONFIRMED=true`. The server independently checks reported price before each execution. If the provider schema differs, inspect the actual documented response; do not loosen checks just to get a demo.
- Paid OpenAI: disabled by default; requires `MODEL_PROVIDER=openai`, `ALLOW_PAID_MODEL=true` and a user-approved budget. The OpenAI SDK also connects to the compatible free Gateway.
- Default request limit 10 per process. Keep localhost; a public deployment needs authentication, per-user rate limiting, secret storage, abuse prevention and privacy review. No production hardening claim. The verified Monid endpoint uses nested USD money pricing and queryParams input; nonzero or unclear prices stop execution.

Without Monid, the model adapts the interface around curated samples only; without a model, the interface uses deterministic local composition. Provider failures are visible and never fabricate search results or claim a successful model call.

## Architecture and limits

Question → optional server-side retrieval and model-selected allowlisted panel plan → schema validation → OpenUI Lang compiler → actual OpenUI Renderer → human evidence review and export.

PDFs are processed in the user's browser using PDF.js with a worker. Extracted PDF text and retrieved snippets are never executed, and uploaded PDFs are not transferred to a model or server. The model receives only the question and minimal source metadata, not snippets. Human review labels are never assigned by the model. The application is a research aid, not an automatic verification engine or comprehensive security scanner.

The PDF heuristic detects selected non-painting text render modes (3 or 7) and selected instruction-like phrases. Mode 7 is clipping-only, not necessarily fully visually hidden. Audits are limited to 5 MB and 20 pages; encrypted, malformed and resource-intensive PDFs may fail; no OCR, image analysis, off-page/white-text detection, annotation scanning or universal prompt-injection detection. Treat documents as untrusted even when no signal is detected. Test fixtures are deliberately synthetic.

## Competition

Application track; prioritize usefulness, interface fit and UX polish. Official track prize: 14-inch MacBook Pro M5 Max. Separate Best Use of Monid cash award: $1,500 when a real Monid integration is demonstrated. No guarantee of selection, prizes, shipping, or payment eligibility.

Submission requirements and current readiness are in `submission/START_HERE.md`. Do not submit a hypothetical integration as real. An actual combined live demonstration was recorded; external publication and submission remain pending.

## Official references

- https://www.burnthechat.com/
- https://www.burnthechat.com/rules/
- https://www.openui.com/docs/mcp
- https://www.openui.com/docs/gateway/authentication
- https://www.openui.com/docs/gateway/pricing-credits
- https://www.openui.com/cloud/gateway/models
- https://docs.monid.ai/api/inspect.html
- https://docs.monid.ai/api/run.html
