/** Which office a public holiday applies to. */
export type Region = "UAE" | "Egypt" | "Both";

export type Holiday = {
  /** First day off, YYYY-MM-DD. */
  date: string;
  /** Days off in a row, starting on `date`. */
  days: number;
  region: Region;
  name: { en: string; ar: string };
  /** Lunar holidays depend on the moon sighting and may move by a day. */
  expected: boolean;
};

/** The year the holiday calendar shows. */
export const HOLIDAY_YEAR = 2027;

export const HOLIDAYS: Holiday[] = [
  { date: "2027-01-01", days: 1, region: "UAE", name: { en: "New Year's Day", ar: "رأس السنة الميلادية" }, expected: false },
  { date: "2027-01-07", days: 1, region: "Egypt", name: { en: "Coptic Christmas", ar: "عيد الميلاد المجيد" }, expected: false },
  { date: "2027-01-25", days: 1, region: "Egypt", name: { en: "Revolution Day (25 January)", ar: "عيد ثورة 25 يناير" }, expected: false },
  { date: "2027-03-10", days: 3, region: "Both", name: { en: "Eid al-Fitr", ar: "عيد الفطر" }, expected: true },
  { date: "2027-04-25", days: 1, region: "Egypt", name: { en: "Sinai Liberation Day", ar: "عيد تحرير سيناء" }, expected: false },
  { date: "2027-05-01", days: 1, region: "Egypt", name: { en: "Labour Day", ar: "عيد العمال" }, expected: false },
  { date: "2027-05-03", days: 1, region: "Egypt", name: { en: "Sham el-Nessim", ar: "شم النسيم" }, expected: false },
  { date: "2027-05-16", days: 1, region: "Both", name: { en: "Arafat Day", ar: "يوم عرفة" }, expected: true },
  { date: "2027-05-17", days: 3, region: "Both", name: { en: "Eid al-Adha", ar: "عيد الأضحى" }, expected: true },
  { date: "2027-06-06", days: 1, region: "Both", name: { en: "Islamic New Year", ar: "رأس السنة الهجرية" }, expected: true },
  { date: "2027-06-30", days: 1, region: "Egypt", name: { en: "30 June Revolution", ar: "ثورة 30 يونيو" }, expected: false },
  { date: "2027-07-23", days: 1, region: "Egypt", name: { en: "Revolution Day (23 July)", ar: "عيد ثورة 23 يوليو" }, expected: false },
  { date: "2027-08-15", days: 1, region: "Both", name: { en: "Prophet's Birthday", ar: "المولد النبوي" }, expected: true },
  { date: "2027-10-06", days: 1, region: "Egypt", name: { en: "Armed Forces Day", ar: "يوم القوات المسلحة" }, expected: false },
  { date: "2027-12-01", days: 1, region: "UAE", name: { en: "Commemoration Day", ar: "يوم الذكرى" }, expected: false },
  { date: "2027-12-02", days: 2, region: "UAE", name: { en: "National Day", ar: "اليوم الوطني" }, expected: false },
];
