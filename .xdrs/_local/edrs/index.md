# _local EDRs Index

Engineering workflow and implementation decisions for EAI?.

## application

Code-level implementation patterns and conventions.

- [001-judge-area-binding](application/001-judge-area-binding.md) — Mandatory INSTRUCAO VINCULANTE prefix binds judge and lawyer to session's legal area (defense-in-depth; see EDR-007 for primary fix)
- [002-dynamic-legal-areas](application/002-dynamic-legal-areas.md) — All legal areas supported via dynamic agent creation and Firestore caching
- [003-judge-impartiality-in-creation](application/003-judge-impartiality-in-creation.md) — Judge and desembargadora descriptions to Shaw must always be impartial — userSide must never influence judge creation
- [004-demand-driven-agent-creation](application/004-demand-driven-agent-creation.md) — Agents are created exclusively on demand inside resolveAgent's Camada 3; registry curation is strictly subtractive/relocational and must never trigger compensatory agent creation
- [005-modo1-input-guardrails](application/005-modo1-input-guardrails.md) — Every limit shown in the Modo 1/2 input step's copy (attachments, minimum causa length) must be enforced in code, reusing the pattern already validated in lexforum-app
- [006-specificjudge-null-sentinel-filtering](application/006-specificjudge-null-sentinel-filtering.md) — Normalize Gemini's literal "null" string sentinel for specificJudge at extraction time (validateCausaServer), not with ad hoc guards at each call site
- [007-global-stats-fabricated-fallback](application/007-global-stats-fabricated-fallback.md) — getStats() must return null (not an invented plausible number) when the stats/global document doesn't exist yet, closing the gap ADR-006's loading guard didn't cover
- [008-chat-simulationid-and-history-on-case-load](application/008-chat-simulationid-and-history-on-case-load.md) — loadSimulation must set simulationId and reset per-case chat state; handleOpenChat must always refetch real chat history from Firestore on open, never reuse in-memory chatMessages
- [009-pdf-export-print-only-content](application/009-pdf-export-print-only-content.md) — The "Exportar PDF" button is window.print() over @media print, not a dedicated renderer — screen-only/interactive UI on the result screen needs no-print, and all AI-generated text needs ReactMarkdown, consistently across every section of the report
- [010-pdf-repeating-print-header](application/010-pdf-repeating-print-header.md) — The PDF masthead must use position:fixed under @media print (plus a matching flow spacer) to repeat on every page; Logo's icon mark and wordmark title are the same brand mark and shouldn't both show in a compact masthead
- [011-agent-creator-internal-identifier-sanitization](application/011-agent-creator-internal-identifier-sanitization.md) — generateAgent() must run every generated agent through agent-sanitizer.ts before returning it, stripping internal creator-system identifiers ("kernel" field, "Auditor Kern 0xF1", "Arquiteto Especialista") that the prompt instructs but does not enforce — closes the gap EDR-010 left open
- [012-dual-agent-generator-sanitizer-boundary](application/012-dual-agent-generator-sanitizer-boundary.md) — agent-sanitizer.ts only covers the primary Shaw/Especialista V2 path (agent-creator.ts); the fallback generator (gemini.server.ts getOrGenerateAgent) stays unsanitized only as long as it never reuses Especialista V2's prompt — unifying the two generators without adding the sanitizer to the merged output is disallowed
- [013-gemini-model-name-configurable](application/013-gemini-model-name-configurable.md) — The Gemini model id must come from GEMINI_MODEL (defaulting to "gemini-2.5-flash") instead of being hardcoded per call site, so a future migration (e.g. to gemini-3.8-flash) is a Cloud Run env var, not an emergency multi-file PR
- [014-pre-ai-text-anonymization](application/014-pre-ai-text-anonymization.md) — caseDescription/defenseDescription/mode5Input/chat message must be anonymized before reaching Gemini, not only before Firestore persistence — supersedes EDR-004's "Gemini calls use original text" clause

## principles

Engineering principles and non-functional quality defaults.

- [001-success-probability-interpretation](principles/001-success-probability-interpretation.md) — `success_probability` always represents the author's chance of winning (0-100); `userSide` persistence contract
- [002-commit-strategy](principles/002-commit-strategy.md) — Atomic commits: one task per commit, read git log before starting
- [003-mode4-judge-frame-contract](principles/003-mode4-judge-frame-contract.md) — Mandatory judge prompt frame for Mode 4 split by userSide; DEFENSE frame eliminates 75-point variance

## devops

Delivery pipeline and release automation decisions.

- [001-deployment-strategy](devops/001-deployment-strategy.md) — Auto-deploy to Cloud Run on push to main via Cloud Build
- [002-production-deploy-authorization](devops/002-production-deploy-authorization.md) — Standing user authorization: the agent triggers deploy-producao.yml on a tested/validated main commit without asking first, then monitors and reports the result

## governance

Engineering governance and compliance mechanics.

- [001-lgpd-anonymization](governance/001-lgpd-anonymization.md) — LGPD: anonymize all user data before persisting to Firestore
- [002-file-rules](governance/002-file-rules.md) — Regras de arquivos: GitHub é a fonte oficial; trabalho e commit no clone do Mac, nunca na cópia do iCloud; nada é apagado (vai para `_arquivo`); todo trabalho termina em commit, push e relato de uma linha
