// Sun and new moons after Jean Meeus, "Astronomical Algorithms" (2nd ed., 1998): chapter 49 (moon
// phases, with the planetary terms) and chapter 25 (sun, low accuracy). ΔT after Espenak & Meeus
// (NASA, 2006). New moons land within a minute of astronomy-engine in 1800-2200, the sun within 15.

/** Where new moons and the sun are; lets the calendar rules run on any ephemeris. */
export interface Sky {
  /** Day number (JDN, Vietnam time: UTC+7, UTC+8 before 1968, Beijing mean time before 1929) of new moon `k`; 0 is the new moon of 2000-01-06. */
  newMoonDay: (k: number) => number;
  /** Which of `parts` equal ecliptic arcs (0 at the March equinox) holds the sun at the midnight starting day `jdn`. */
  sunSection: (jdn: number, parts: number) => number;
}

/** Day number of 1968-01-01: Vietnam's calendar moved from UTC+8 (the Chinese one) to UTC+7. */
export const UTC7_FROM = 2439857;

/** Day number of 1929-01-01: the Chinese calendar moved from Beijing mean time (UTC+7:46) to UTC+8. */
const UTC8_FROM = 2425613;

/** The calendar's time zone in days on day `jdn`: UTC+7 since 1968, before that the Chinese calendar's. */
export const zoneOfDay = (jdn: number): number =>
  jdn < UTC8_FROM ? 116.4 / 360 : (jdn < UTC7_FROM ? 8 : 7) / 24;

/** The calendar's time zone in days at an instant (Julian date, UT). */
export const zoneAt = (jd: number): number => zoneOfDay(Math.floor(jd + 0.5 + 7 / 24));
const J2000 = 2451545;
const RAD = Math.PI / 180;
const sin = (degrees: number): number => Math.sin(degrees * RAD);

/** Mean length of a lunar month in days. */
export const SYNODIC_MONTH = 29.530588861;

/** Julian Ephemeris Day of mean new moon 0 (2000-01-06). */
const NEW_MOON_0 = 2451550.09766;

/** ΔT = TT - UT in seconds at a decimal year (Espenak & Meeus polynomials). */
const deltaT = (year: number): number => {
  const poly = (x: number, ...c: number[]): number => c.reduceRight((sum, a) => sum * x + a, 0);
  const longTerm = (): number => -20 + 32 * ((year - 1820) / 100) ** 2;
  if (year < -500) return longTerm();
  if (year < 500) {
    return poly(
      year / 100,
      10583.6,
      -1014.41,
      33.78311,
      -5.952053,
      -0.1798452,
      0.022174192,
      0.0090316521,
    );
  }
  if (year < 1600) {
    return poly(
      (year - 1000) / 100,
      1574.2,
      -556.01,
      71.23472,
      0.319781,
      -0.8503463,
      -0.005050998,
      0.0083572073,
    );
  }
  if (year < 1700) return poly(year - 1600, 120, -0.9808, -0.01532, 1 / 7129);
  if (year < 1800) return poly(year - 1700, 8.83, 0.1603, -0.0059285, 0.00013336, -1 / 1174000);
  if (year < 1860) {
    return poly(
      year - 1800,
      13.72,
      -0.332447,
      0.0068612,
      0.0041116,
      -0.00037436,
      0.0000121272,
      -0.0000001699,
      0.000000000875,
    );
  }
  if (year < 1900)
    return poly(year - 1860, 7.62, 0.5737, -0.251754, 0.01680668, -0.0004473624, 1 / 233174);
  if (year < 1920) return poly(year - 1900, -2.79, 1.494119, -0.0598939, 0.0061966, -0.000197);
  if (year < 1941) return poly(year - 1920, 21.2, 0.84493, -0.0761, 0.0020936);
  if (year < 1961) return poly(year - 1950, 29.07, 0.407, -1 / 233, 1 / 2547);
  if (year < 1986) return poly(year - 1975, 45.45, 1.067, -1 / 260, -1 / 718);
  if (year < 2005)
    return poly(year - 2000, 63.86, 0.3345, -0.060374, 0.0017275, 0.000651814, 0.00002373599);
  if (year < 2050) return poly(year - 2000, 62.92, 0.32217, 0.005589);
  if (year < 2150) return longTerm() - 0.5628 * (2150 - year);
  return longTerm();
};

/** Universal Time (Julian date) from Terrestrial Time. */
const toUniversal = (jde: number): number => jde - deltaT(2000 + (jde - J2000) / 365.25) / 86400;

// Periodic terms of a new moon (Meeus table 49.A): [coefficient, power of E, M, M', F, Ω multipliers].
const MOON_TERMS: [number, number, number, number, number, number][] = [
  [-0.4072, 0, 0, 1, 0, 0],
  [0.17241, 1, 1, 0, 0, 0],
  [0.01608, 0, 0, 2, 0, 0],
  [0.01039, 0, 0, 0, 2, 0],
  [0.00739, 1, -1, 1, 0, 0],
  [-0.00514, 1, 1, 1, 0, 0],
  [0.00208, 2, 2, 0, 0, 0],
  [-0.00111, 0, 0, 1, -2, 0],
  [-0.00057, 0, 0, 1, 2, 0],
  [0.00056, 1, 1, 2, 0, 0],
  [-0.00042, 0, 0, 3, 0, 0],
  [0.00042, 1, 1, 0, 2, 0],
  [0.00038, 1, 1, 0, -2, 0],
  [-0.00024, 1, -1, 2, 0, 0],
  [-0.00017, 0, 0, 0, 0, 1],
  [-0.00007, 0, 2, 1, 0, 0],
  [0.00004, 0, 0, 2, -2, 0],
  [0.00004, 0, 3, 0, 0, 0],
  [0.00003, 0, 1, 1, -2, 0],
  [0.00003, 0, 0, 2, 2, 0],
  [-0.00003, 0, 1, 1, 2, 0],
  [0.00003, 0, -1, 1, 2, 0],
  [-0.00002, 0, -1, 1, -2, 0],
  [-0.00002, 0, 1, 3, 0, 0],
  [0.00002, 0, 0, 4, 0, 0],
];

// Planetary terms (Meeus, after table 49.A): [coefficient, angle at k = 0, degrees per lunation,
// degrees per T²].
const PLANET_TERMS: [number, number, number, number?][] = [
  [0.000325, 299.77, 0.107408, -0.009173],
  [0.000165, 251.88, 0.016321],
  [0.000164, 251.83, 26.651886],
  [0.000126, 349.42, 36.412478],
  [0.00011, 84.66, 18.206239],
  [0.000062, 141.74, 53.303771],
  [0.00006, 207.14, 2.453732],
  [0.000056, 154.84, 7.30686],
  [0.000047, 34.52, 27.261239],
  [0.000042, 207.19, 0.121824],
  [0.00004, 291.34, 1.844379],
  [0.000037, 161.72, 24.198154],
  [0.000035, 239.56, 25.513099],
  [0.000023, 331.55, 3.592518],
];

/** Julian date (UT) of true new moon `k`. */
const newMoon = (k: number): number => {
  const t = k / 1236.85;
  const mean =
    NEW_MOON_0 + SYNODIC_MONTH * k + t * t * (0.00015437 + t * (-0.00000015 + t * 0.00000000073));
  const e = 1 - t * (0.002516 + t * 0.0000074);
  const m = 2.5534 + 29.1053567 * k - t * t * (0.0000014 + t * 0.00000011);
  const mp = 201.5643 + 385.81693528 * k + t * t * (0.0107582 + t * (0.00001238 - t * 0.000000058));
  const f = 160.7108 + 390.67050284 * k - t * t * (0.0016118 + t * (0.00000227 - t * 0.000000011));
  const node = 124.7746 - 1.56375588 * k + t * t * (0.0020672 + t * 0.00000215);
  let jde = mean;
  for (const [c, power, a, b, d, n] of MOON_TERMS) {
    jde += c * e ** power * sin(a * m + b * mp + d * f + n * node);
  }
  for (const [c, angle, rate, square = 0] of PLANET_TERMS)
    jde += c * sin(angle + rate * k + square * t * t);
  return toUniversal(jde);
};

const newMoonDay = (k: number): number => {
  const jd = newMoon(k);
  return Math.floor(jd + 0.5 + zoneAt(jd));
};

/** Number of the new moon nearest to a day number. */
export const nearestNewMoon = (jdn: number): number =>
  Math.round((jdn - NEW_MOON_0) / SYNODIC_MONTH);

/** Apparent longitude of the sun in degrees, in [0, 360), at a Julian date (UT); Meeus ch. 25, low accuracy. */
const sunLongitude = (jd: number): number => {
  const t = (jd + deltaT(2000 + (jd - J2000) / 365.25) / 86400 - J2000) / 36525;
  const mean = 280.46646 + t * (36000.76983 + t * 0.0003032);
  const anomaly = 357.52911 + t * (35999.05029 - t * 0.0001537);
  const center =
    (1.914602 - t * (0.004817 + t * 0.000014)) * sin(anomaly) +
    (0.019993 - t * 0.000101) * sin(2 * anomaly) +
    0.000289 * sin(3 * anomaly);
  // Nutation and aberration.
  const apparent = mean + center - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * t);
  return ((apparent % 360) + 360) % 360;
};

/** `Sky.sunSection` of the Meeus ephemeris; exported alone so solar terms do not pull in the moon. */
export const sunSection = (jdn: number, parts: number): number =>
  Math.floor((sunLongitude(jdn - 0.5 - zoneOfDay(jdn)) / 360) * parts);

/** Meeus ephemeris: fast, within minutes of the precise one; used outside the built-in table. */
export const meeusSky: Sky = { newMoonDay, sunSection };
