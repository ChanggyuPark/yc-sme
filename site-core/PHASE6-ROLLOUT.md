# Phase 6 smart factory rollout (YC only)

Validated runtime commit: `15b466d20dc00c7d4aeef15d70e3d2b493778094`. [Run 52650384623](https://github.com/ChanggyuPark/yc-sme/actions/runs/52650384623) passed all eight PC/mobile cases and seven unit cases. The first run incorrectly expected a success modal not present in the pinned original markup; the corrected test requires the original inline confirmation, removed submit button, exact mocked payloads, consent/UTM behavior, and success-only Meta lead events. Neither real leads nor external address/submit APIs were invoked.

Target YC routes: `/smart-factory`, `/smart-factory-gyeongnam`, `/smart-factory-jeonnam`, `/smart-factory-2027`. The two regional campaigns are historical; do not reopen them, change their dates, or create new promotion claims. This conversion preserves the existing page contents, links and original attribution contracts. ENCY and METAUNIX design HEADs are unchanged.

Before operational deployment, obtain explicit owner approval and reconfirm the pinned original repositories and published assets. Use a fresh private export of the actual current YC design-page HEAD if any staff member has edited it after the prior application; otherwise the last verified applied copy is a dry-run baseline. Do not commit actual HEAD or integration credentials.

Offline generation:
```sh
python3 site-core/tools/phase6-head.py YC YC_CURRENT_HEAD.txt YC_PHASE6_CANDIDATE.txt YC_PHASE5_ROLLBACK.txt
python3 site-core/tests/phase6-head-test.py
```
The shared tested transformer validates the previous manifest, exact four JS/CSS pairs and loader, preserves every unrelated byte, writes and verifies a separate rollback copy, and rejects missing or duplicate assets. It does not publish or modify Sixshop.

After approval, publish the reviewed runtime and confirm GitHub Pages deployment and phase6 manifest. Only update the YC design-page HEAD after deployment verification. Check all four target routes, prior migrated and native sample routes, header/footer, dates, links, metadata and form inputs without sending actual customer inquiries. If anything fails, restore the last exact YC HEAD and verify. Search ranking, AI exposure and production speed are not established by isolated regression testing.
