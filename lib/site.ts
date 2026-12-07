// Site identity — the ONE switch for the domain move.
// Build with NEXT_PUBLIC_SITE=mockexam to produce mockexam.in; anything else builds sarkariresultout.com.
// Kept free of imports so client components can use it without pulling in the question bank.
const ME = process.env.NEXT_PUBLIC_SITE === 'mockexam';

export const SITE = {
  name: ME ? 'MockExam' : 'SarkariResultOut',
  short: ME ? 'MockExam' : 'SRO',
  url: ME ? 'https://mockexam.in' : 'https://sarkariresultout.com',
  host: ME ? 'mockexam.in' : 'sarkariresultout.com',
  telegram: 'https://t.me/nataregistration',
  updated: '2026-10-23',
};
