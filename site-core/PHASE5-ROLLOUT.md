# Phase 5 CAD/CAM rollout gate

Status: test only. The validated runtime commit is `5bf49c342ba2b0a6fa7c37d3fe0fb6738f889a63`; the six desktop/mobile comparisons passed in [run 52431741734](https://github.com/ChanggyuPark/yc-sme/actions/runs/52431741734). Prior Phase 2–4 regressions also passed for that commit. The browser regression uses isolated Sixshop fixtures, pinned original JS/CSS and embedded fragments with mocked external images/iframes and no real submissions; it does not establish real production rendering, speed, indexing or ranking.

- YC: `/fusion`, previous design-page loader `manifest.phase3.json`.
- ENCY: `/defense-industry`, `/fusion-claude-ency-edu`, previous loader `manifest.phase4.json`.
- METAUNIX and separate common HEAD fields are out of scope. Phase 5 includes Phase 4 entries exactly.

Before any operational branch or Sixshop change, obtain explicit owner approval. Reconfirm each original repository and its published Pages assets match the pinned tested revision. Compare the current actual design-page HEAD with the last independently verified applied copy; if additional staff edits exist, use a fresh private export. Do not commit actual HEAD, tracking settings, or integration endpoints.

Offline preparation (Python standard library; separate fresh paths):
```sh
python site-core/tools/phase5-head.py YC YC_CURRENT_HEAD.txt YC_CANDIDATE.txt YC_ROLLBACK.txt
python site-core/tools/phase5-head.py ENCY ENCY_CURRENT_HEAD.txt ENCY_CANDIDATE.txt ENCY_ROLLBACK.txt
python site-core/tests/phase5-head-test.py
```
The generator requires exactly the expected previous loader and exact legacy JS/CSS pairs, rejects stale migrated pairs, and preserves every other byte. It writes and verifies a separate exact rollback copy. Review candidate and source SHA-256 hashes privately. Never use an old candidate to overwrite later employee changes. The prior HEAD exports are only a baseline for a dry run, not proof of current admin field contents.

After explicit approval, publish the reviewed runtime to operational GitHub Pages and confirm availability of bootstrap, core, phase5 manifest, three adapters and required assets. Only then update one brand's design-page HEAD at a time, preserving analytics, unrelated employees' code and common HEAD. Test the 3 target routes, prior migrated and native routes, header/footer, metadata, UTM and links on PC/mobile, without real inquiry submission. If anything fails, restore the exact brand rollback and verify; if shared runtime changes affect previous routes, revert the approved release. Update inventory status only after production checks.
