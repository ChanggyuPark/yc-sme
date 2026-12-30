# Phase 10 — YC / ENCY Design HEAD cleanup

Scope: YC and ENCY only. No METAUNIX, runtime, manifest or production settings changes. The Phase 9 manifest remains the active manifest.

- Move the legacy section-scoped title/share/bottom-info, wrapper and iframe styles to each brand's `runtime/legacy/*-sixshop-compat.v1.css`. The original rule order, selectors, declarations and priorities are retained. This is compatibility CSS, not a new iframe integration method.
- Remove 14 YC and 9 ENCY empty landing labels from the proposed private Sixshop Design HEADs. Replace the obsolete cross-brand loader label with the appropriate brand; the loader and all script bodies/URLs remain byte-for-byte unchanged.
- Keep common HEAD iframe resize listeners and site-wide analytics, native button/promotion styles, ENCY active EWK/lathe files, form scripts and all unknown/other-employee code intact. YC duplicate Ads tag is a separate audit item; no tracking script changes in this phase.
- Do not commit private Design HEADs: they include operational integration configuration. Only isolated compatibility CSS, CSS-only fixture snapshots and test code are in GitHub.
- The proposed Design HEADs must not be applied before these new CSS files are published to GitHub Pages and checked on the live asset URLs. Roll back the HEAD to Phase 9 if external loading causes an issue.

Validation: Compare existing inline CSS with the external CSS on fixtures covering all 9 historical section IDs and unrelated sections, PC / iOS-size mobile / Android-size mobile. Assert identical parsed rules, computed styles, bounding boxes and screenshot bytes, external stylesheet HTTP success and controls unaffected. This is a synthetic regression, not a replacement for post-deployment real-page validation or a tracking audit.
