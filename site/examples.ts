// Playground examples, in menu order. The build runs every one of them.
import type { Lang } from "./i18n.ts";
import { PACKAGE } from "./run.ts";

export interface Example {
  title: string;
  code: string;
}

export const examples = (lang: Lang): Example[] => {
  const t = (en: string, vi: string): string => (lang === "vi" ? vi : en);
  return [
    {
      title: t("Convert", "Chuyển đổi"),
      code: `import { toLunar, toSolar, today } from "${PACKAGE}";

// ${t("Solar to lunar", "Dương sang âm")}
console.log(toLunar("2026-02-17"));

// ${t("Lunar to solar: Mid-Autumn 2026", "Âm sang dương: Trung thu 2026")}
console.log(toSolar({ year: 2026, month: 8, day: 15, leap: false }));

// ${t("Today in Vietnam", "Hôm nay ở Việt Nam")}
console.log(today("Asia/Ho_Chi_Minh"));`,
    },
    {
      title: t("Leap months", "Tháng nhuận"),
      code: `import { addMonths, differenceInMonths, format, leapMonth } from "${PACKAGE}";

// ${t("2023 has a leap month 2; it counts as a month.", "Năm 2023 nhuận tháng 2; tháng nhuận tính là một tháng.")}
console.log(leapMonth(2023), leapMonth(2024));

const start = { year: 2023, month: 2, day: 15, leap: false };
for (let i = 0; i <= 3; i++) {
  console.log(\`+\${i}\`, format(addMonths(start, i), "D/M L/YYYY"));
}
console.log(differenceInMonths({ year: 2023, month: 3, day: 15, leap: false }, start));`,
    },
    {
      title: t("Can chi & lucky hours", "Can chi, giờ tốt"),
      code: `import { dayCanChi, dayStar, luckyHours, solarTerm, yearCanChi, zodiac } from "${PACKAGE}";

const day = "2026-02-17";
console.log(yearCanChi(2026).name, zodiac(2026));
console.log(dayCanChi(day).name, solarTerm(day).name);
console.log(dayStar(day));
for (const slot of luckyHours(day)) {
  console.log(\`\${slot.start}–\${slot.end}h\`, slot.name, slot.star.name);
}`,
    },
    {
      title: t("Anniversaries", "Ngày giỗ"),
      code: `import { anniversary, format, nextAnniversary, parse, toSolar } from "${PACKAGE}";

// ${t("A leap-month date is kept in the regular month.", "Ngày trong tháng nhuận được giỗ vào tháng thường.")}
const died = parse("29/2 nhuận/2023", "D/M L/YYYY");
console.log(format(anniversary(died, 2026)));

const next = nextAnniversary(died);
console.log(format(next), toSolar(next));`,
    },
    {
      title: t("Format & parse", "Định dạng"),
      code: `import { format, parse, toLunar } from "${PACKAGE}";

const tet = toLunar("2026-02-17");
console.log(format(tet));
console.log(format(tet, "[Ngày] D [tháng] MMMM [năm] CY (Z)"));
console.log(format({ year: 2023, month: 2, day: 5, leap: true }, "DD/MM L/YYYY"));

console.log(parse("15 tháng Chạp 2025", "D [tháng] MMMM YYYY"));`,
    },
    {
      title: t("Time zones", "Múi giờ"),
      code: `import { format, toLunar } from "${PACKAGE}";

// ${t("03:00 on Feb 17 in Vietnam, still Feb 16 in California", "03:00 ngày 17/2 ở Việt Nam, vẫn là 16/2 ở California")}
const instant = "2026-02-16T20:00:00Z";
for (const timeZone of ["Asia/Ho_Chi_Minh", "America/Los_Angeles"]) {
  console.log(timeZone, format(toLunar(instant, { timeZone })));
}

// ${t("A plain day is the same everywhere", "Ngày không kèm giờ thì ở đâu cũng như nhau")}
console.log(format(toLunar("2026-02-17")));`,
    },
    {
      title: t("Chain", "Gọi nối chuỗi"),
      code: `import { lunar } from "${PACKAGE}/chain";

const tet = lunar("2026-02-17");
console.log(tet.add(1, "month").endOf("month").toString());
console.log(tet.diff("2025-01-29", "year"), tet.canChi().year.name);
console.log(tet.nextAnniversary("2026-06-01").toSolar());`,
    },
    {
      title: t("Good days", "Tìm ngày tốt"),
      code: `import { format, toSolar } from "${PACKAGE}";
import { ageOmens, clashingAges, dayOfficer, nextGoodDay } from "${PACKAGE}/almanac";

// ${t("The next day fit for a wedding, skipping days kỵ the birth year 1986", "Ngày cưới gần nhất, bỏ các ngày kỵ tuổi 1986")}
const day = nextGoodDay("Cưới gả", "2026-12-23", { birthYear: 1986 });
if (day) {
  console.log(format(day), toSolar(day));
  console.log(dayOfficer(day).name, clashingAges(day).map((age) => age.name));
}

// ${t("Kim Lâu, Hoang Ốc and Tam Tai of that age in 2027", "Kim Lâu, Hoang Ốc, Tam Tai của tuổi đó trong năm 2027")}
console.log(ageOmens(1986, 2027));`,
    },
    {
      title: t("Beyond 1800–2199", "Ngoài 1800–2199"),
      code: `import { format, toLunar } from "${PACKAGE}";
import { useAstronomical } from "${PACKAGE}/astro";

try {
  toLunar("2300-02-01");
} catch (error) {
  console.log(error);
}

useAstronomical();
console.log(format(toLunar("2300-02-01"), "D/M/YYYY CY"));`,
    },
  ];
};
