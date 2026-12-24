# Prayer times: verification (2026-12-24)

No calculation is right to the minute everywhere. This page says what was compared, with what, and what is still unknown.

## How the times are made
`assets/js/core/prayer-calc.js` calculates them on the device from coordinates, date, IANA time zone, method, Asr school, high-latitude
rule and the visitor's own adjustments. aladhan.com is asked for the same place, day and method and the largest difference is shown; its
times never replace the calculated ones. If it is unreachable nothing changes except a note.

## 1. Astronomy: against NASA/JPL DE421
24 cities on 9 dates (equinoxes, solstices, a leap day, the turn of the year, two daylight-saving changes), 1,924 events: Fajr at 15° and
18°, sunrise, noon, both Asr schools, sunset, Isha at 15° and 17°. **Largest difference 33 seconds**, of which up to 30 is rounding to the minute.
The reference (`tests/fixtures/sun-events-jpl-de421.json`, `scripts/build_sun_reference.py`) shares no code or solar model with the site.
Cities: Amman, Irbid, Aqaba, Makkah, Madinah, Cairo, Istanbul, London, Paris, New York, Toronto, Kuala Lumpur, Jakarta, Tokyo, Sydney, Oslo, Reykjavik, Anchorage, Karachi, Kathmandu, Kiritimati, Apia, Cape Town, Quito.

The high-latitude and Moonsighting rules were also compared with the Adhan library (npm `adhan` 4.4.6). They agree up to rounding, except:
Asr in Iceland and Alaska (up to 4 min; JPL agrees with the site), and Moonsighting above 55° in winter, where Adhan always uses 1/7 of the night and the site only caps with it.

**Live aladhan.com (2026-12-24):** the same 24 cities on 21 June and 21 December, plus 17 methods for Amman: 65 requests, 390 times. 354 were identical and
31 differed by one minute; the other 5 were aladhan's own Dhuhr and Maghrib margins for Dubai, Morocco and Lisbon, which are now in the model. All time zones agreed.

## 2. Published timetables: site minus published, in minutes
The authorities' sites were not reachable; the values were read through a web search index. "Official" means the authority's own page or dataset;
"attributed" means a news or prayer site that names the authority.

| Place | Date | Authority | Kind | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |
|---|---|---|---|---|---|---|---|---|---|
| Amman | 2026-11-10 | [Ministry of Awqaf, Jordan](https://www.awqaf.gov.jo/ar/Pages/PrayerTime) | official | +1 | 0 | 0 | 0 | 0 | 0 |
| Amman | 2026-11-15 | [Ministry of Awqaf, Jordan](https://www.awqaf.gov.jo/ar/Pages/PrayerTime) | official | 0 | 0 | 0 | 0 | 0 | 0 |
| Amman | 2026-11-16 | [Ministry of Awqaf, Jordan](https://www.awqaf.gov.jo/ar/Pages/PrayerTime) | official | 0 | 0 | +1 | 0 | 0 | 0 |
| Amman | 2026-11-17 | [Ministry of Awqaf, Jordan](https://www.awqaf.gov.jo/ar/Pages/PrayerTime) | official | 0 | 0 | 0 | 0 | 0 | -1 |
| Amman | 2026-11-18 | [Ministry of Awqaf, Jordan](https://www.awqaf.gov.jo/ar/Pages/PrayerTime) | official | +1 | 0 | 0 | 0 | 0 | 0 |
| Amman | 2026-11-19 | [Ministry of Awqaf, Jordan](https://www.awqaf.gov.jo/ar/Pages/PrayerTime) | official | 0 | 0 | 0 | 0 | 0 | 0 |
| Cairo | 2026-12-24 | [Egyptian General Authority of Survey](https://www.esa.gov.eg/praytimes.aspx) | official | 0 | 0 | +1 | +1 | 0 | 0 |
| Singapore | 2026-12-24 | [MUIS](https://www.prayertime.sg/) | attributed | 0 | 0 | 0 | 0 | 0 | 0 |
| Istanbul | 2026-12-24 | [Diyanet](https://www.cnnturk.com/namaz-vakitleri/istanbul-namaz-saati/) | attributed | 0 | 0 | +1 | 0 | 0 | 0 |
| Kuala Lumpur | 2026-06-06 | [JAKIM (zone WLY01)](https://www.waktusolat.net/kawasan/wly01/default/2026-06-06) | attributed | 0 | +1 | 0 | 0 | 0 | -1 |
| Kuala Lumpur | 2026-12-24 | [JAKIM (zone WLY01)](https://www.waktusolat.net/kawasan/wly01/default/2026-06-06) | attributed | -1 | 0 | +1 | +1 | +1 | +1 |
| Jakarta | 2026-06-21 | [Kemenag](https://dataindonesia.id/varia/detail/jadwal-sholat-hari-ini-di-jakarta-dan-sekitarnya-kamis-24-desember-2026) | attributed | +1 | 0 | 0 | 0 | -1 | 0 |
| Jakarta | 2026-12-24 | [Kemenag](https://dataindonesia.id/varia/detail/jadwal-sholat-hari-ini-di-jakarta-dan-sekitarnya-kamis-24-desember-2026) | attributed | 0 | 0 | 0 | 0 | 0 | 0 |
| Makkah | 2026-12-24 | [Umm al-Qura](https://prayertimessaudi.com/prayer-times-mecca.html) | attributed | +1 | 0 | -1 | -1 | -1 | -1 |
| Rabat | 2026-06-21 | [Ministry of Habous, Morocco](https://en.yabiladi.com/prieres/details/95/rabat.html) | attributed | +1 | – | 0 | -1 | – | 0 |
| Rabat | 2026-12-24 | [Ministry of Habous, Morocco](https://en.yabiladi.com/prieres/details/95/rabat.html) | attributed | +1 | 0 | 0 | 0 | 0 | -1 |
| Kuwait | 2026-12-24 | [Kuwait (Al-Anba)](https://www.alanba.com.kw/prayers/) | attributed | +1 | +1 | +1 | 0 | +1 | +1 |
| Doha | 2026-12-24 | [Qatar](https://www.halaltrip.com/ar/prayer-tools/prayer-times/qatar/doha) | attributed | 0 | 0 | 0 | 0 | 0 | 0 |
| Algiers | 2026-12-24 | [Algeria](https://www.al-adkar.com/salat/algiers) | attributed | 0 | – | -1 | 0 | 0 | 0 |
| Dubai | 2026-12-24 | [IACAD](https://globalprayertimes.org/uae/dubai/timetable/) | attributed | 0 | 0 | 0 | 0 | 0 | 0 |
| Tunis | 2026-12-24 | [Tunisia](https://ar.assabile.com/prayer-times/tunisia/tunis) | attributed | +1 | +1 | -7 | 0 | -3 | -1 |

The margins of Jordan, Singapore, Malaysia, Indonesia and Morocco were **derived from these same rows**, so their small differences show
consistency, not independent proof. Cairo, Istanbul, Makkah, Kuwait, Doha and Algiers were not fitted.

### Jordan
The Ministry's table for Amman (10 and 15–19 November 2026) matches 18° for Fajr and Isha and the standard Asr. Its **sunrise is 6–7 minutes earlier
and its Maghrib 6–7 minutes later** than at a sea-level horizon, as expected from a high place with a lowered horizon. The site now applies this
(aladhan.com's method 23 has only Maghrib +5). Not verified: other months, and other cities. Aqaba is at sea level and may have a smaller margin.

## 3. Defects corrected
| Defect | Effect |
|---|---|
| Malaysia used 20° for Fajr (changed to 18° in 2019) | Fajr about 11 min early |
| Jordan's sunrise had no horizon margin | sunrise 6–7 min late |
| Indonesia, Morocco, Singapore, Diyanet, Dubai margins missing | 1–7 min |
| Umm al-Qura Isha in Ramadan | 30 min early |
| Isha after midnight | skipped by the countdown |
| Next Fajr used today's time | up to 2 min |
| Coordinates far from a known city used the device's time zone | up to hours |
| Offline time-zone map wrong in 16 Jordanian towns (found while testing the new code) | 1 hour; fixed with a border table: 0.27 % of points near Jordanian towns remain wrong, against exact polygons |
| UTC+13/+14 islands calculated for the neighbouring day | up to 1 min |
| Polar day and night | no times, or another place's times |
| High-latitude rule applied only when the angle was never reached | a jump between two days |

## 4. High latitudes
From 48° (or wherever the angle is not reached) Fajr and Isha are limited by the chosen rule: angle-based (default), one-seventh, or middle of the night.
Where the sun does not rise or set, the times of latitude 45° at the same longitude are used, following the Islamic Fiqh Council (1406 AH), and the page says so.

## 5. Known limits
- **London:** London Central Mosque's table for 19 June 2026 has Fajr 13 min earlier and Isha 45 min later than the site's Moonsighting default. The page says so.
- **France:** the default is 12° (Musulmans de France). The Grande Mosquée de Paris table is close to 18° for Fajr. The page says so.
- **Tunisia:** aggregators show Dhuhr +7 and Maghrib +3; no official source was found, so they are not applied. The page says so.
- Not compared with any timetable: Karachi, ISNA, Russia, Lisbon, Gulf (8), and Brunei, which uses Singapore's.
- The Jordanian Ministry's site resets the connection from here, even when allowed; its rows came from a search index.
- Accurate Times (International Astronomical Center) could not be run or reached.
- Height above sea level is not asked for. Near time-zone borders a wrong zone is still possible (about 0.4 % of points near towns worldwide); choosing the city by name avoids it.

## 6. Tests
`tests/unit/prayer-global.test.mjs`, `tests/unit/prayer-calc.test.mjs`, `tests/unit/prayer-regions.test.mjs`, `tests/e2e/prayer.test.mjs`, `backend/tests/test_reliability.py`.
