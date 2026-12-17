// Writes tests/fixtures/xieji-months.json from the month tables (quyển 20-31) of 欽定協紀辨方書 on
// Wikisource: each month's header lines and its day rows (can chi, nạp âm, bảo/nghĩa/chế/chuyên/phạt,
// trực). Run: bun scripts/xieji-fixture.ts
const BOOK = "欽定協紀辨方書_(四庫全書本)";
const ROW =
  /^【([甲乙丙丁戊己庚辛壬癸][子丑寅夘卯辰巳午未申酉戌亥])(.{3})([寶寳義制專専伐])([建除滿平定執破危成收開閉])日】$/;

const clean = (raw: string): string[] =>
  raw
    .replace(/\{\{SK anchor\|([^}]*)\}\}/g, "\n【$1】")
    .replace(/\{\{SK notes\|([^}]*)\}\}/g, "（$1）")
    .replace(/<[^>]*>/g, "")
    .replaceAll("　", "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const months = [];
for (let volume = 20; volume <= 31; volume++) {
  const url = `https://zh.wikisource.org/w/index.php?title=${encodeURIComponent(`${BOOK}/卷${volume}`)}&action=raw`;
  const lines = clean(await (await fetch(url)).text());
  const first = lines.findIndex((line) => ROW.test(line));
  const header = lines
    .slice(
      lines.findIndex((line) => line.includes("月節")),
      first,
    )
    .join("");
  const days = lines.flatMap((line) => {
    const match = ROW.exec(line);
    return match ? [[match[1]?.replace("夘", "卯"), match[2], match[3], match[4]]] : [];
  });
  months.push({ volume, header, days });
}
await Bun.write(
  `${import.meta.dir}/../tests/fixtures/xieji-months.json`,
  JSON.stringify({ source: `https://zh.wikisource.org/wiki/${BOOK}`, months }, null, 1),
);
