# DEPLOY — DEN (den-sushi-melbourne)

Built + deployed 2026-12-29 on build card t_7784d374. Pitch sent same morning (t1).

## Live surfaces
- Demo (pitch link, firstdayopen per Ramon 12-28 domain ruling): https://den-sushi-melbourne.firstdayopen.com
- Preview origin (fallback + funnel canonical): https://den-sushi-melbourne-demo.up.railway.app
- Serving via wildcard-router (fleet-3) map entry `"den-sushi-melbourne": "https://den-sushi-melbourne-demo.up.railway.app"` — router healthz mapped:189 after redeploy; FDO host 200 with DEN title proves the serving path.
- GH repo: github.com/gnaritas/den-sushi-melbourne (public, local==origin at close-out).

## Railway
- Service: 814f62a8-0f7c-4fe0-84e0-b52ab1353bd5 (name den-sushi-melbourne)
- Project: 604a72a9-1f28-4b52-834a-e4d4a295a409 (the-plain-bar / onsmalltalk-fleet-2, co-host — fleet default per Ramon 12-12)
- railpack.json pinned at repo root (node provider, `node server.js`) — staticfile-hijack guard.
- BREVO_API_KEY set via GraphQL variableUpsert (auto-redeploy).
- service domain targetPort 8080 (Railway injects PORT=8080; 3000 would 502).

## Pages (10, _verify PASS 0 fails 2026-12-29)
index · sushi · sake · reserve · about · visit · contact · privacy · 404 · thanks
- JSON-LD: Restaurant (home, NAP+geo+hours) · Service nodes · FAQPage (reserve) · BreadcrumbList everywhere.
- Max page weight 222.4 KB (< 500 KB gate).
- Reserve block = Tock deep-link (exploretock.com/den) — provider-live shape (a), per reservations doctrine. No phone published (kokopub contact page carries 555-555-5555 placeholder — omitted, never guessed).

## Photos-first gallery (receipt: photos/photos_receipt.json)
- Source: instagram-den_egad-grid (GBP not live — shop opened 2026-12-26; IG is the owner-published source).
- 4 photos, all ≤150 KB, matched_name=DEN, matched_addr=1419 Highland Avenue. Swap logged: dark fragment ig_00 → ig_06 (tartare, best-lit), commit 426632e.
- Live proof: gph-sec present on home; /assets/shop/den-sushi-melbourne-{1..4}.jpg all 200; md5 live==local on all four.

## Render sweep (2026-12-29, live FDO origin)
- render_sweep.py: 10 pages × desktop 1280 + mobile 390 = 20 shots; DOM gate PASS on every shot (overflow 0, no console errors, headers visible, 404 probe 404 + custom "Page Not Found — DEN").
- Vision battery (OpenRouter gemini-3-flash, shots/vision-results.json): 19 CLEAN, visit_mobile MAP-BLANK (headless map artifact — iframe verified present in DOM gate), notfound_mobile DEFECTS claim refuted by measurement (DEN home / Reserve through Tock buttons: vertical overlap 0 px — wrapped lines, not overlapping).
- Shots committed at shots/ (d467c9f).

## Funnel + relay proofs (final container, md5-verified unchanged since)
- healthz 200, x-robots-tag present, /open pixel 200 image/gif (re-proven at close-out, see card comment).
- Contact form POST /contact → Brevo HTTP API relay → lane mailbox: 303 proven on the final container by the prior run (heartbeat 2026-12-29 03:33 PST); container unchanged since (md5 gate).
- Canonical OPEN/CLICK/CONTACT lines: URLSearchParams token parse, bare console.log, ts ISO string (danona-lineage clone).

## Bookkeeping (lane.db, sites_agency_state.py)
- deploys row: den-sushi-melbourne | 604a72a9 | 814f62a8 | https://den-sushi-melbourne-demo.up.railway.app | built 2026-12-29.
- services row: 814f62a8-0f7c-4fe0-84e0-b52ab1353bd5 | den-sushi-melbourne | DEN.
- export + verify: all five files IDENTICAL (2026-12-29 close-out).
- shop_tz: America/New_York (source: verified card address).

## Pitch status
- t1 v7 "Website demo for DEN" sent 2026-12-29 07:26 EST to kokopubcb@gmail.com (sister-route: Koko Japanese Pub general contact, self-published kokopub.com/contact; owner tie = Penovich per Florida Today 2026-11-09).
- msg_id <179854717631.97832.8129004231865602707@onsmalltalk.com> · registry line 35554 · token den-sushi-melbourne-t1 · founder bundle $249 + $39/mo 31-day trial (plink_1Ub6jJLvO6Vx44saHD4Vb037).
- Ladder: t2 2027-01-06 · t3 2027-01-13 · t4 2027-01-20 (business days, 2027-01-01 holiday-aware). Seat: followup-seat-den-sushi-melbourne-t2.

## Sources
openingsbuzz.com/openings/den-melbourne/ · floridatoday.com 2026-11-09 (Penovich) · kokopub.com/contact · exploretock.com/den (menu/reservation facts) · instagram.com/den_egad (photos).
