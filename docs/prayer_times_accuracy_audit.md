> Superseded on 2026-12-24 by [prayer_times_verification.md](prayer_times_verification.md): the times are now calculated on the device and
> the comparison with the Jordanian Ministry's table (section 3 below, "not completed") has been made for Amman.

# Prayer times — accuracy audit (2026-12-20)

Prayer times affect worship, so this audit was done before any cosmetic work. It records what the site
actually does, what was wrong, what was changed, what was tested, and — importantly — what could **not** be
verified in this environment.

## 1. How the times were produced before this audit

| Step | Implementation (before) |
|---|---|
| Location | `features/prayer.js` `load()`: on **every page load** asked for the GPS position (`navigator.geolocation`); else the reference city of the device's time zone (`core/prayer-regions.js` `ZONES`); else Amman by name (`timingsByCity?city=Amman&country=Jordan`). |
| Method | `calculationFor(country)`: aladhan.com method id of the country (Jordan and Palestine → **23**, "Ministry of Awqaf, Islamic Affairs and Holy Places, Jordan"), Asr school by country (Hanafi in South/Central Asia, standard elsewhere), overridable in the settings. |
| Country of a GPS position | taken from the **device's time zone**, not from the position. |
| Source | aladhan.com `/v1/timings/{DD-MM-YYYY}` (static site) or the FastAPI proxy `/api/v1/prayer-times` (backend mode, same upstream, cached 6 h). |
| Date | the civil date of the place (`wallClock(zone)`), so the request is for the right local day. |
| Time zone / DST | Aladhan derives the time zone from the coordinates; the countdown uses the wall clock of that zone (`wallClock`). |
| Validation | none in the browser (`String(t[k]).slice(0, 5)`): a missing value would have been shown as `"undef"`; the backend only caught missing keys. |
| Fallback | none: if Aladhan failed for every place, an error was shown. |
| Display | Fajr, Dhuhr, Asr, Maghrib, Isha. **Sunrise was received but never shown.** No indication of the source. |
| Privacy | backend rounded coordinates to 2 decimals; the **static site sent 4 decimals** to Aladhan. |

## 2. Defects found and corrections

| # | Defect | Correction | Test |
|---|---|---|---|
| P1 | GPS permission requested automatically on page load | The position is used only when the visitor presses "use my location" (prayer page or Qibla) or had **already granted** the permission (Permissions API, no prompt). | e2e `no location prompt on page load`, `"use my location" asks…` |
| P2 | No manual location: visitors outside the table's time zones silently got Amman | Location form: the 12 Jordanian governorate centres, every reference city, or manual coordinates (validated: −90..90, −180..180, not 0,0). Saved under the new key `prayerLocation`. When Amman is only the default, a visible notice asks the visitor to choose a city. | e2e `a Jordanian city chosen…`, `manual coordinates…`; unit `location helpers` |
| P3 | GPS position → method from the device's time zone (wrong for travellers / VPN / misconfigured devices) | The nearest known city (within 150 km) gives the first guess; the time zone Aladhan reports for the coordinates then confirms the country, and the request is repeated with that country's method if it differs. | e2e `"use my location"…` (Zarqa → method 23) |
| P4 | Malformed or incomplete answers were displayed | `validTimings()` in the browser (`core/prayer-calc.js`) and `valid_timings()` in the backend: six `HH:MM` values in the natural order of the day (only Isha may pass midnight). Anything else is a failure. | unit `validTimings…`; pytest `test_malformed_or_out_of_order_timings_are_never_relayed`; e2e `a malformed answer is rejected` |
| P5 | No independent check of the service | `crossCheck()` compares sunrise, Dhuhr, Asr (and Maghrib when the method has no Maghrib angle) with an on-device astronomical calculation for the same place, day and method. These times do not depend on the Fajr/Isha convention, so a difference > 10 min means a wrong place, day or time zone. It is shown as a warning; the service values are not altered. | unit `crossCheck…`; e2e `times that disagree… raise a visible warning` |
| P6 | Service down → no times | On-device calculation for the best known place, **labelled** "calculated on your device — approximate" with a warning. Never presented as the service's or an authority's result. | e2e `service unavailable…` |
| P7 | Sunrise not shown | Shown as a separate card ("end of Fajr time"); it is not a prayer, so it is never "next prayer" and has no notification. Existing five `.prayer-card`s unchanged. | e2e `…Sunrise shown…` |
| P8 | Source not shown | "Source: aladhan.com — an astronomical calculation with the method named above, **not the authority's published timetable**…" or the on-device label. | e2e |
| P9 | Static site sent 4-decimal coordinates | Rounded to 2 decimals (≈ 1 km, a few seconds of difference), like the backend. | e2e expectations updated (`latitude=31.95&longitude=35.91&method=23`) |
| P10 | Backend default date used the server's local date ("UTC" documented) | `datetime.now(UTC).date()`. The site always sends the place's date anyway. | pytest `test_default_date_is_utc_today` |
| P11 | Notification tag `prayer` shared by all notifications (a "now" replaced the "before" one) | One tag per notification text; `lastNext` reset when the timetable is reloaded (new place/method), so no false "it is time" from the previous timetable. | existing e2e `notifications…` |

## 3. Jordan

* **Method used:** aladhan.com method 23, named by Aladhan "Ministry of Awqaf, Islamic Affairs and Holy Places, Jordan"
  (the name is returned by the service in `meta.method.name`). Standard (non-Hanafi) Asr.
* **Clock:** `Asia/Amman`. Jordan has used UTC+3 all year since October 2022 (no daylight saving). The site never
  hard-codes an offset: offsets come from the browser's time-zone database, so the change is handled
  (unit test: 2026 → UTC+3 in January and July; January 2021 → UTC+2, one hour earlier on the clock).
* **What aladhan.com method 23 is (verified 2026-12-20 from `GET /v1/methods`):** Fajr 18°, Isha 18°,
  **Maghrib = sunset + 5 minutes**, standard Asr. The on-device calculation did not model the +5 min at first
  (its Maghrib would have been 5 minutes early in the fallback); fixed (`maghribMinutes: 5`).
* **Independent check of method 23 (done):** 36 responses of api.aladhan.com (Amman, Irbid, Aqaba; one date per month of
  2026; recorded in `tests/fixtures/aladhan-jordan-method23-2026.json`) compared with the on-device calculation with
  the same parameters: of 216 times, **186 identical, 29 at ±1 minute, 1 at 2 minutes** (Asr) — rounding and
  solar-model differences only; every response used `Asia/Amman`, and Maghrib − sunset = 5 min in all 36. This
  confirms the service applies the documented convention for the right place, day and clock. It does **not** confirm
  that the convention reproduces the Ministry's printed timetable (next point). Unit test:
  `Jordan: the on-device method-23 calculation agrees with aladhan.com method 23`.
* **Convention of the Ministry (as publicly described, not verified here):** Fajr and Isha at 18° below the horizon, standard Asr
  (shadow = object + noon shadow), Dhuhr after the transit. The Ministry's printed timetable is also described as
  using **local horizon allowances per zone and minute margins** that a generic 18°/18° calculation does not
  reproduce; differences of 1–3 minutes at sunrise/Maghrib between a generic calculation and the printed table are
  therefore expected. This is why the interface says the service result "may differ from the authority's published
  timetable" and advises following the local authority.
* **Cities:** Amman, Irbid, Zarqa, Salt, Madaba, Jerash, Ajloun, Mafraq, Karak, Tafilah, Ma'an, Aqaba (governorate
  centres; about 1 km precision).

### Official comparison — status: **not completed**

* The authoritative reference is the timetable of the Jordanian Ministry of Awqaf (awqaf.gov.jo), which is not
  reachable from the environment this work was done in, so **no comparison of the site's times with the official
  Jordanian timetable has been performed**, and the site does **not** claim that its times are officially verified.
  (aladhan.com became reachable later in the session; see the method-23 check above.)
  After `www.awqaf.gov.jo` was allowed, two attempts (2026-12-20) ended with the connection reset by the remote side
  (no proxy error), so the official timetable still could not be retrieved from this environment. The comparison
  must be done from a network the Ministry's site accepts (e.g. from Jordan), following the procedure below.
* A third-party open-source library (*mihrab-methods*, MPL-2.0) publishes a per-zone model of the Ministry's 2026
  timetable and claims zero differences against it. Running that downloaded code was not permitted in this
  environment, so it was **not** used, neither in the site nor in the tests; it is mentioned only as a possible
  future reference.
* **Procedure to complete the comparison** (to be run where those hosts are reachable): for Amman, Irbid and Aqaba,
  take the Ministry's published times for at least one date per month of the current year; request
  `/v1/timings/{date}?latitude=…&longitude=…&method=23` for the same dates; record the per-prayer differences with
  their cause (convention, rounding, official margins, coordinates, time zone). If method 23 differs from the
  Ministry's table by more than one minute systematically, the fix is a per-prayer `tune=` adjustment or a local
  implementation of the Ministry's zones — to be decided with the comparison data, not guessed.

## 4. On-device calculation (`assets/js/core/prayer-calc.js`)

Written for this project from the standard low-precision solar formulas (U.S. Naval Observatory / Astronomical
Almanac; the model used by PrayTimes.org), refined twice per event, rounded to the nearest minute, converted to the
place's clock with `Intl` (so DST and changes of standard time are handled). Conventions by aladhan.com method id,
with `approx` marking methods whose extra rules (seasonal, Ramadan, local margins) are not modelled. High latitudes
(sun never reaching the angle): the angle-based rule, flagged in the interface.

It is used **only** for the cross-check and as the labelled fallback.

## 5. Tests (all automated)

`tests/unit/prayer-calc.test.mjs` (15 tests): equation of time extremes; solar noon at Greenwich (12:14 on
11 Feb, 11:44 on 3 Nov); Jordan UTC+3 since 2022 vs UTC+2 in 2021; Amman across five dates/seasons (ordered,
Dhuhr 12:27–12:52, 18° twilight 75–105 min); every Jordanian city; Hanafi vs standard Asr; Umm al-Qura's fixed
Isha; London DST transition (29 Mar 2026); high latitude (London, June); Sydney (southern hemisphere, UTC+11);
invalid coordinates; `validTimings`; `crossCheck` (convention-independent, catches a time-zone shift);
Qibla bearings (New York 58.5°, London 119.0°, Jakarta 295°, Amman 160–161.5°); location helpers.
These reference values are astronomical facts checkable independently — none is an official timetable.

`tests/e2e/redesign.test.mjs` (prayer section, 7 tests) and the updated existing prayer tests in
`tests/e2e/features.test.mjs`; backend `tests/test_redesign_fixes.py`. Results: see `docs/testing.md`.

## 6. Remaining limitations

1. No official Jordanian comparison yet (§3). Method 23 is confirmed to be applied as documented (18°/18°, Maghrib
   +5 min), but whether that equals the Ministry's printed minutes is unverified; differences of a minute or more at
   some times are possible.
2. Notifications fire only while the site is open (or installed and active): there is no push server. This is
   stated on the page.
3. Methods with seasonal or Ramadan rules (Umm al-Qura Ramadan Isha, Moonsighting Committee) are reproduced only
   approximately by the on-device fallback (labelled).
4. The mock prayer service used in end-to-end tests returns fixed times; real Aladhan responses are only exercised
   by the live tests, which are skipped where the host is unreachable.
