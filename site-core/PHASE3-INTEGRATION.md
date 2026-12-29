# Phase 3 — YC Smart Carbon / Smart Safe / Smart Lift (candidate only)

Production baseline: 00b17e7ac8334d89230943a300ccb2c907e90dad. Do not activate before regression success, current Sixshop HEAD verification and user approval.

- Preserve the exact decoded original HTML payload and original pinned CSS; no design, copy, media, CTA destination or tracking event changes.
- Carbon and Safe share the scoped carousel/reveal implementation; Lift preserves its existing Meta click event and explicit empty-UTM reset using an opt-in route flag. No other route uses this flag.
- The three new routes are added to **manifest.phase3.json** only. Both manifest.json and the live manifest.phase2.json remain unchanged. Page-specific SEO descriptions are draft metadata applied after rendering, not proof of indexing or AI visibility.
- Tests use pinned original source and verify CSS/JS Git blob SHA, full-page screenshot pixels, rendered structure, carousel/FAQ, header/footer, route leave/reentry, UTM and mocked link interaction, Lift Meta event and explicit cleared UTM. No test lead or external form transmission; no actual device or production review.
- YC phase3-head.cjs is an offline dry-run tool only. It refuses missing/duplicate legacy pairs, conflicting previously migrated assets and unexpected loader, preserves all unrelated bytes, and is idempotent.
- Embedded data images remain unchanged. Image externalization, payload reduction and full SEO/GEO review are later steps.

```sh
node --test site-core/tests/phase3-head.test.cjs
node site-core/tests/phase3-regression.cjs
node site-core/tools/phase3-head.cjs YC_HEAD.txt NEW_OUTPUT.html
```
