# Phase 8 — YC and ENCY education calendars (test only)
- Source repositories pinned: YC event 375d835edcd24d1bb3a7b4ee91533f01816e413e, ENCY education f74190428f409cac29efb86294f0fc5c0b247aac. Original CSS/JS bytes are checked against Git blob SHA before browser comparison.
- The latest ENCY source already displays simultaneous Seoul/Changwon appointments. Preserve event parsing, duplicate-date details, fixed displayed time, address, status, course content, form URLs, original Shadow DOM and stylesheet version. Neither calendar nor form data is modified.
- Shared lifecycle adds route/page lock, owned nodes/listeners, Calendar fetch cancellation, SEO metadata restoration, and a route-specific partial UTM merge policy matching the original ENCY behavior. YC still uses latest explicit attribution.
- Test under desktop/mobile: compare exact screenshots and all shadow geometry, both same-date regional sessions, filters, list/calendar, detail modal, dates, statuses, application links/UTM, native header/footer, route exit/re-entry and API failure. Calendar endpoints are mocked, never use live submissions.
- Do not merge to main or change Sixshop HEAD until verified and authorized.
