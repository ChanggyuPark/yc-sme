# Phase 3/4 rollout gates (test branch only)
- YC Smart Carbon, Smart Safe and Smart Lift: prior Phase 3 isolated PC/mobile browser regression completed. Existing YC dry run: `tools/phase3-head.cjs`.
- ENCY general, equipment and personal agent partners: Phase 4 browser run [52426538417](https://github.com/ChanggyuPark/yc-sme/actions/runs/52426538417) completed successfully. The test compared original pinned CSS/JS with deterministic mocked images/fonts and simulated inquiry responses; it did not submit a real lead or test a real Sixshop site.
- Phase 4 retains the eight Phase 3 manifest entries exactly and adds only the three ENCY partners. Earlier manifests and the default manifest are unchanged.

## Before any production change
Obtain explicit owner approval. Read the actual current separate Sixshop design-page HEAD fields and back them up privately; do not use a historical export or the rendered HTML document as a substitute. Never commit live HEAD or webhook settings. Do not modify Sixshop common analytics, tracking, navigation or page headers/footers.

Prepare ENCY candidate and exact rollback copy in a private workspace:
```sh
npm --prefix site-core install --ignore-scripts --no-audit --no-fund
node site-core/tools/phase4-ency-head.cjs ENCY_CURRENT_HEAD.txt ENCY_CANDIDATE_HEAD.html ENCY_ROLLBACK_HEAD.html
```
For YC use the existing phase3 tool with an independent input/output and original backup. These commands do not contact or update Sixshop. The ENCY tool fails closed if any original migrated asset pair or existing loader is missing/duplicated/unexpected; it changes only the three legacy JS/CSS pairs and the existing loader manifest selector, leaving the agent webhook configuration and unrelated bytes unchanged. It writes the original and candidate SHA-256 hashes. Review private diffs, confirm expected three pairs removed, and retain the original file.

Only after approval and successful tests, publish the exact verified runtime files to the operational branch and confirm their actual GitHub Pages availability (including bootstrap, core, chosen manifest and adapters). Keep existing manifest selectors unchanged until verified assets are available. Then switch one brand's design-page HEAD at a time; do not switch METAUNIX or other unrelated HEADs. Reload fresh PC/mobile sessions and test native pages, intended routes, header/footer, SEO metadata, campaign attribution, consent, and the inquiry flow without sending real leads unless separately authorized.

If any regression is discovered, restore that brand's exact private rollback HEAD and verify; if the shared runtime itself regresses earlier routes, revert the approved runtime release as well. Runtime DOM metadata is not proof of search/AI indexing or increased search visibility.
