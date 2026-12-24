# Content policy

The site is written for Muslims following Ahl al-Sunnah wal-Jama'ah. This page states what that means for the content.

## Sources
- Quran text comes only from the verified dataset (checksums, `backend/app/data/checksums.json`) and is never typed in by hand.
- A hadith is cited with its collection and a link to look it up. None is added without a source.
- Quran, hadith, scholarly explanation and the site's own summaries are shown as different blocks.
- Where the four Sunni schools differ, the text says so ("مسائل الخلاف") instead of presenting one view as agreed upon.
- The site issues no fatwas and is not hostile to anyone.

## Organisations
The only list of organisations on the site is the choice of prayer-time calculation method. It names each authority
because the visitor must know which convention produced the times.

**Removed on 2026-12-24:** method 0 (Shia Ithna-Ashari, Leva Institute, Qum) and method 7 (Institute of Geophysics,
University of Tehran, a Jafari convention with Maghrib after sunset). They are gone from the menu, the four
translations, the country table, the on-device calculation and the API (which answers 422). A visitor who had chosen
one gets the automatic method. For Iran the automatic method is now the Muslim World League.

`tests/unit/illustrations.test.mjs` and `backend/tests/test_reliability.py` keep them out.

**Not settled:** the owner's request referred to a screenshot of organisations to remove. The image did not reach the
session that made this change, so no other organisation was removed on a guess.
