// Regional settings for prayer times.
//
// * The calculation method (Fajr/Isha angles, Maghrib offset…) differs by country: each country is mapped
//   to the authority its mosques follow, using the method ids of aladhan.com.
// * The Asr school: the Hanafi Asr (shadow twice the object's length) is the norm in South and Central Asia;
//   everywhere else the standard (Shafi'i, Maliki, Hanbali) Asr is used.
// * Without geolocation, the device's time zone gives the visitor's region and a reference city, instead of
//   always showing Amman's times (which are wrong by up to several hours elsewhere). Amman stays the
//   last-resort default (the original behaviour) for a time zone the table does not know.
// * A visitor can override the method and the Asr school in the settings.

/**
 * Aladhan method ids offered in the settings. 6 is not used by aladhan.com; 0 and 7 are the Shia (Jafari) methods,
 * left out by the site's content policy (docs/content_policy.md). A stored 0 or 7 falls back to 'auto' (core/settings.js).
 */
export const METHODS = [3, 4, 5, 23, 8, 9, 10, 16, 1, 2, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22];
export const DEFAULT_METHOD = 3; // Muslim World League: the usual international default

/** Country (ISO 3166-1 alpha-2) → aladhan method id. */
export const COUNTRY_METHOD = {
  SA: 4, YE: 4, // Umm al-Qura, Makkah
  AE: 16, // Dubai
  KW: 9, QA: 10, BH: 8, OM: 8, // Kuwait, Qatar, Gulf region
  JO: 23, PS: 23, // Ministry of Awqaf, Jordan (also followed in Al-Quds and the West Bank)
  EG: 5, SD: 5, LY: 5, SS: 5, // Egyptian General Authority of Survey
  TN: 18, DZ: 19, MA: 21, // Tunisia, Algeria, Morocco
  IQ: 3, SY: 3, LB: 3, MR: 3, SO: 3, DJ: 3, KM: 3, // Muslim World League
  TR: 13, AZ: 13, // Diyanet İşleri Başkanlığı
  PK: 1, IN: 1, BD: 1, AF: 1, LK: 1, NP: 1, // University of Islamic Sciences, Karachi
  MY: 17, SG: 11, BN: 11, ID: 20, // JAKIM, MUIS, KEMENAG
  RU: 14, // Spiritual Administration of Muslims of Russia
  FR: 12, PT: 22, // UOIF, Comunidade Islâmica de Lisboa
  US: 2, CA: 2, // ISNA
  GB: 15, IE: 15, // Moonsighting Committee Worldwide
};

/** Countries where the Hanafi Asr is the norm. */
const HANAFI = new Set(['PK', 'IN', 'BD', 'AF', 'LK', 'NP', 'UZ', 'TJ', 'KG', 'KZ', 'TM']);

/**
 * Time zone → [country, latitude, longitude, Arabic city name, English city name].
 * The coordinates are those of the time zone's reference city (usually the capital).
 */
const ZONES = {
  'Asia/Amman': ['JO', 31.9539, 35.9106, 'عمّان', 'Amman'],
  'Asia/Jerusalem': ['PS', 31.7767, 35.2345, 'القدس', 'Al-Quds (Jerusalem)'],
  'Asia/Gaza': ['PS', 31.5017, 34.4668, 'غزة', 'Gaza'],
  'Asia/Hebron': ['PS', 31.5326, 35.0998, 'الخليل', 'Hebron'],
  'Asia/Riyadh': ['SA', 24.7136, 46.6753, 'الرياض', 'Riyadh'],
  'Asia/Dubai': ['AE', 25.2048, 55.2708, 'دبي', 'Dubai'],
  'Asia/Kuwait': ['KW', 29.3759, 47.9774, 'الكويت', 'Kuwait City'],
  'Asia/Qatar': ['QA', 25.2854, 51.531, 'الدوحة', 'Doha'],
  'Asia/Bahrain': ['BH', 26.2285, 50.586, 'المنامة', 'Manama'],
  'Asia/Muscat': ['OM', 23.588, 58.3829, 'مسقط', 'Muscat'],
  'Asia/Aden': ['YE', 15.3694, 44.191, 'صنعاء', "Sana'a"],
  'Asia/Baghdad': ['IQ', 33.3152, 44.3661, 'بغداد', 'Baghdad'],
  'Asia/Damascus': ['SY', 33.5138, 36.2765, 'دمشق', 'Damascus'],
  'Asia/Beirut': ['LB', 33.8938, 35.5018, 'بيروت', 'Beirut'],
  'Africa/Cairo': ['EG', 30.0444, 31.2357, 'القاهرة', 'Cairo'],
  'Africa/Khartoum': ['SD', 15.5007, 32.5599, 'الخرطوم', 'Khartoum'],
  'Africa/Tripoli': ['LY', 32.8872, 13.1913, 'طرابلس', 'Tripoli'],
  'Africa/Tunis': ['TN', 36.8065, 10.1815, 'تونس', 'Tunis'],
  'Africa/Algiers': ['DZ', 36.7538, 3.0588, 'الجزائر', 'Algiers'],
  'Africa/Casablanca': ['MA', 33.5731, -7.5898, 'الدار البيضاء', 'Casablanca'],
  'Africa/Nouakchott': ['MR', 18.0735, -15.9582, 'نواكشوط', 'Nouakchott'],
  'Africa/Mogadishu': ['SO', 2.0469, 45.3182, 'مقديشو', 'Mogadishu'],
  'Africa/Djibouti': ['DJ', 11.5721, 43.1456, 'جيبوتي', 'Djibouti'],
  'Asia/Tehran': ['IR', 35.6892, 51.389, 'طهران', 'Tehran'],
  'Europe/Istanbul': ['TR', 41.0082, 28.9784, 'إسطنبول', 'Istanbul'],
  'Asia/Baku': ['AZ', 40.4093, 49.8671, 'باكو', 'Baku'],
  'Asia/Karachi': ['PK', 24.8607, 67.0011, 'كراتشي', 'Karachi'],
  'Asia/Kolkata': ['IN', 28.6139, 77.209, 'نيودلهي', 'New Delhi'],
  'Asia/Calcutta': ['IN', 28.6139, 77.209, 'نيودلهي', 'New Delhi'],
  'Asia/Dhaka': ['BD', 23.8103, 90.4125, 'دكا', 'Dhaka'],
  'Asia/Kabul': ['AF', 34.5553, 69.2075, 'كابل', 'Kabul'],
  'Asia/Tashkent': ['UZ', 41.2995, 69.2401, 'طشقند', 'Tashkent'],
  'Asia/Almaty': ['KZ', 43.222, 76.8512, 'ألماتي', 'Almaty'],
  'Asia/Dushanbe': ['TJ', 38.5598, 68.787, 'دوشنبه', 'Dushanbe'],
  'Asia/Bishkek': ['KG', 42.8746, 74.5698, 'بشكيك', 'Bishkek'],
  'Asia/Kuala_Lumpur': ['MY', 3.139, 101.6869, 'كوالالمبور', 'Kuala Lumpur'],
  'Asia/Singapore': ['SG', 1.3521, 103.8198, 'سنغافورة', 'Singapore'],
  'Asia/Brunei': ['BN', 4.9031, 114.9398, 'بندر سري بكاوان', 'Bandar Seri Begawan'],
  'Asia/Jakarta': ['ID', -6.2088, 106.8456, 'جاكرتا', 'Jakarta'],
  'Europe/Moscow': ['RU', 55.7558, 37.6173, 'موسكو', 'Moscow'],
  'Europe/London': ['GB', 51.5074, -0.1278, 'لندن', 'London'],
  'Europe/Dublin': ['IE', 53.3498, -6.2603, 'دبلن', 'Dublin'],
  'Europe/Paris': ['FR', 48.8566, 2.3522, 'باريس', 'Paris'],
  'Europe/Lisbon': ['PT', 38.7223, -9.1393, 'لشبونة', 'Lisbon'],
  'Europe/Madrid': ['ES', 40.4168, -3.7038, 'مدريد', 'Madrid'],
  'Europe/Berlin': ['DE', 52.52, 13.405, 'برلين', 'Berlin'],
  'Europe/Brussels': ['BE', 50.8503, 4.3517, 'بروكسل', 'Brussels'],
  'Europe/Amsterdam': ['NL', 52.3676, 4.9041, 'أمستردام', 'Amsterdam'],
  'Europe/Rome': ['IT', 41.9028, 12.4964, 'روما', 'Rome'],
  'Europe/Vienna': ['AT', 48.2082, 16.3738, 'فيينا', 'Vienna'],
  'Europe/Zurich': ['CH', 47.3769, 8.5417, 'زيورخ', 'Zurich'],
  'Europe/Stockholm': ['SE', 59.3293, 18.0686, 'ستوكهولم', 'Stockholm'],
  'Europe/Oslo': ['NO', 59.9139, 10.7522, 'أوسلو', 'Oslo'],
  'Europe/Copenhagen': ['DK', 55.6761, 12.5683, 'كوبنهاغن', 'Copenhagen'],
  'Europe/Sarajevo': ['BA', 43.8563, 18.4131, 'سراييفو', 'Sarajevo'],
  'Europe/Tirane': ['AL', 41.3275, 19.8187, 'تيرانا', 'Tirana'],
  'America/New_York': ['US', 40.7128, -74.006, 'نيويورك', 'New York'],
  'America/Detroit': ['US', 42.3314, -83.0458, 'ديترويت', 'Detroit'],
  'America/Chicago': ['US', 41.8781, -87.6298, 'شيكاغو', 'Chicago'],
  'America/Denver': ['US', 39.7392, -104.9903, 'دنفر', 'Denver'],
  'America/Phoenix': ['US', 33.4484, -112.074, 'فينيكس', 'Phoenix'],
  'America/Los_Angeles': ['US', 34.0522, -118.2437, 'لوس أنجلوس', 'Los Angeles'],
  'America/Toronto': ['CA', 43.6532, -79.3832, 'تورونتو', 'Toronto'],
  'America/Vancouver': ['CA', 49.2827, -123.1207, 'فانكوفر', 'Vancouver'],
  'America/Sao_Paulo': ['BR', -23.5505, -46.6333, 'ساو باولو', 'São Paulo'],
  'America/Argentina/Buenos_Aires': ['AR', -34.6037, -58.3816, 'بوينس آيرس', 'Buenos Aires'],
  'America/Mexico_City': ['MX', 19.4326, -99.1332, 'مكسيكو سيتي', 'Mexico City'],
  'Australia/Sydney': ['AU', -33.8688, 151.2093, 'سيدني', 'Sydney'],
  'Australia/Melbourne': ['AU', -37.8136, 144.9631, 'ملبورن', 'Melbourne'],
  'Africa/Lagos': ['NG', 6.5244, 3.3792, 'لاغوس', 'Lagos'],
  'Africa/Dakar': ['SN', 14.7167, -17.4677, 'داكار', 'Dakar'],
  'Africa/Nairobi': ['KE', -1.2921, 36.8219, 'نيروبي', 'Nairobi'],
  'Africa/Addis_Ababa': ['ET', 9.0054, 38.7636, 'أديس أبابا', 'Addis Ababa'],
  'Africa/Johannesburg': ['ZA', -26.2041, 28.0473, 'جوهانسبرغ', 'Johannesburg'],
};

export const DEFAULT_ZONE = 'Asia/Amman'; // the original default city

/** The device's IANA time zone, or null. */
export function deviceTimeZone() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch { return null; }
}

/** Region of a time zone: { zone, country, latitude, longitude, city_ar, city_en } or null when unknown. */
export function regionForZone(zone) {
  const row = zone && ZONES[zone];
  if (!row) return null;
  const [country, latitude, longitude, cityAr, cityEn] = row;
  return { zone, country, latitude, longitude, city_ar: cityAr, city_en: cityEn };
}

export const methodForCountry = (country) => COUNTRY_METHOD[country] ?? DEFAULT_METHOD;
export const schoolForCountry = (country) => (HANAFI.has(country) ? 1 : 0);

/**
 * The method and Asr school to use: the visitor's choice in the settings, else the country's authority.
 * @param {string|null} country  ISO code, or null when unknown
 * @param {{prayerMethod:'auto'|number, asrSchool:'auto'|number}} settings
 */
export function calculationFor(country, settings = {}) {
  const method = settings.prayerMethod === 'auto' || settings.prayerMethod == null
    ? (country ? methodForCountry(country) : DEFAULT_METHOD) : Number(settings.prayerMethod);
  const school = settings.asrSchool === 'auto' || settings.asrSchool == null
    ? (country ? schoolForCountry(country) : 0) : Number(settings.asrSchool);
  return { method, school };
}

/**
 * Wall-clock time in a time zone, as a Date whose local fields (getHours()…) hold that zone's time.
 * Used so that the countdown is right even when the prayer times are for another time zone than the device's.
 */
export function wallClock(zone, now = new Date()) {
  if (!zone) return new Date(now);
  try {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(now).map((p) => [p.type, p.value]));
    return new Date(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour) % 24,
      Number(parts.minute), Number(parts.second), now.getMilliseconds());
  } catch {
    return new Date(now);
  }
}

// ------------------------------------------------------------------ places a visitor can choose (redesign)
/**
 * Jordanian governorate centres, for the manual location choice (coordinates of each city centre, from public
 * gazetteers; about 1 km precision, which changes prayer times by seconds). All use the Ministry of Awqaf
 * method (23) and Jordan's clock (Asia/Amman: UTC+3 all year since 2022).
 */
export const JORDAN_CITIES = Object.freeze([
  ['amman', 31.9539, 35.9106, 'عمّان', 'Amman'],
  ['irbid', 32.5556, 35.85, 'إربد', 'Irbid'],
  ['zarqa', 32.0728, 36.088, 'الزرقاء', 'Zarqa'],
  ['salt', 32.0392, 35.7272, 'السلط', 'Salt'],
  ['madaba', 31.7197, 35.7956, 'مادبا', 'Madaba'],
  ['jerash', 32.2803, 35.8993, 'جرش', 'Jerash'],
  ['ajloun', 32.3326, 35.7517, 'عجلون', 'Ajloun'],
  ['mafraq', 32.3434, 36.208, 'المفرق', 'Mafraq'],
  ['karak', 31.1853, 35.7048, 'الكرك', 'Karak'],
  ['tafilah', 30.8375, 35.6044, 'الطفيلة', 'Tafilah'],
  ['maan', 30.1962, 35.7341, 'معان', "Ma'an"],
  ['aqaba', 29.5267, 35.0078, 'العقبة', 'Aqaba'],
].map(([id, latitude, longitude, cityAr, cityEn]) => Object.freeze({
  id: `jo-${id}`, zone: 'Asia/Amman', country: 'JO', latitude, longitude, city_ar: cityAr, city_en: cityEn,
})));

/** Every place offered in the location menu: Jordanian cities first, then each time zone's reference city. */
export function choosablePlaces() {
  const seen = new Set();
  const others = [];
  for (const zone of Object.keys(ZONES)) {
    const r = regionForZone(zone);
    const key = `${r.city_en}|${r.country}`;
    if (seen.has(key) || r.country === 'JO') continue;
    seen.add(key);
    others.push({ ...r, id: `tz-${zone}` });
  }
  return { jordan: JORDAN_CITIES, others };
}

/** A place chosen earlier ({ id }) → the place, or null. */
export function placeById(id) {
  if (typeof id !== 'string') return null;
  const jo = JORDAN_CITIES.find((p) => p.id === id);
  if (jo) return jo;
  if (id.startsWith('tz-')) { const r = regionForZone(id.slice(3)); return r ? { ...r, id } : null; }
  return null;
}

/** Nearest known place to coordinates and its distance (km): gives the country (and method) of a GPS position. */
export function nearestPlace(latitude, longitude) {
  const all = [...JORDAN_CITIES, ...Object.keys(ZONES).map((z) => ({ ...regionForZone(z), id: `tz-${z}` }))];
  const rad = Math.PI / 180;
  let best = null;
  for (const p of all) {
    const dLat = (p.latitude - latitude) * rad;
    const dLng = (p.longitude - longitude) * rad;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(latitude * rad) * Math.cos(p.latitude * rad) * Math.sin(dLng / 2) ** 2;
    const km = 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
    if (!best || km < best.km) best = { place: p, km };
  }
  return best;
}
