// Qualifying marks shown on the result screen: each part must reach 40% on its own.
// GSSSB Work Assistant (Advt 461) 210-mark paper: Part A Q1–90, Part B Q91–210, 40% in each (official notification).
// Part A practice tests in the Work Assistant series: 40% of the test. Other exams: no qualifying check here.
export interface PassPart { name: string; from: number; to: number }

const WA = new Set(['gsssb-work-assistant-class-3']);

export function passPartsFor(exam: string | undefined, slug: string, total: number): PassPart[] | undefined {
  if (!exam || !WA.has(exam)) return undefined;
  if (total === 210) return [{ name: 'Part A', from: 1, to: 90 }, { name: 'Part B', from: 91, to: 210 }];
  if (/^wa-461-parta-/.test(slug) && total > 0) return [{ name: 'Part A', from: 1, to: total }];
  return undefined;
}
