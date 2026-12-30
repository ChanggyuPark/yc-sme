# Phase 16 — YC / ENCY SEO semantics (candidate)

Scope: 20 audited managed routes + native ENCY home, page2740960; exclude MetaUnix and retired/unshared routes. Exact host, pathname and opened Sixshop page ID required. Existing Phase 15 manifest/core/bootstrap/adapters, metadata, tracking, UTM, forms, CSS and HEAD settings remain unchanged.

Observed on 21 live URLs: 513 image occurrences; 41 absent alt (20 remote support buttons, 7 loading images, 7 escrow logos, 7 native home images), 117 intentionally empty or review candidates. Counts depend on late loading. Actual images reviewed: circuit illustration and quotation mark decorative; brand logos, WHY ENCY graphic, partnership photo, PC specification table informative. Do not bulk-fill blank alt or rewrite the Fusion slogan. The PC specification values are transcribed from the existing table only; converting the table to visible HTML is a separate content change.

Candidate script only runs with an explicit opt-in marker. After successful tests and **separate production approval**, append exactly one line to both design HEAD areas (keep existing Phase 15 bootstrap/manifest intact):
```html
<script defer src="https://changgyupark.github.io/yc-sme/site-core/runtime/semantics.phase16.js?v=20261230-01" data-yc-semantics="phase16"></script>
```
Rollback: remove that one line and reload. This change is not yet published or applied to production. No other HEAD changes required.

The script targets only observed asset URLs and selectors and fills missing alt only; existing alt, including deliberately empty values, is preserved. Cleanup restores only changes owned by the script. Native heading promotion is limited to the already-visible exact paragraph "CAM & Robot Solution"; same DOM children, original attributes, typography and layout checked before/after. Roll back immediately if geometry differs. Responsive resize recomputes; SPA exit restores the original tag. If layout guard prevents promotion on a live site, use native Sixshop heading control/manual verification rather than forcing CSS. No hidden duplicate SEO text.

Tests: Node unit scope and attribute lifecycle; Chromium synthetic fixture at 1440×900, 390×844, 360×800 with exact pixels, H1, alt, route leave/re-entry, existing CTA and metadata. This is not a full production screenshot/form/analytics regression; live verification follows approved publication.
