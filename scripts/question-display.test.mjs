// How questions and solutions are printed (lib/mend.ts, lib/sums.ts, plain() in lib/slug.ts). Invented texts only.
// Run with Node 22.18 or newer: node --test scripts/question-display.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawn, mend, shapes } from '../lib/mend.ts';
import { needsFig, settle } from '../lib/figures.ts';
import { alone, cut, toTex } from '../lib/sums.ts';
import { folded, plain } from '../lib/slug.ts';

const same = (t, keep) => assert.equal(mend(t, keep), t);
const sums = (t) => cut(t).filter((x) => typeof x === 'object').map((x) => x.tex.replace(/ +/g, ' ').trim());
const typed = (t) => assert.deepEqual(cut(t), [t], t);

test('a sentence cut by the end of a printed line is made whole, with its spaces', () => {
  assert.equal(mend('પાંચ વિષયોના સરેરાશ ગુણ 60 છે.જો 45 ને 54 તરીકે વાંચવામાં આવે,તો સાચો\n\nસરેરાશ કેટલો હશે?'), 'પાંચ વિષયોના સરેરાશ ગુણ 60 છે. જો 45 ને 54 તરીકે વાંચવામાં આવે, તો સાચો સરેરાશ કેટલો હશે?');
  assert.equal(mend('The average of five numbers is 60.If one number\nis left out of the calculation,what is the new average?'), 'The average of five numbers is 60. If one number is left out of the calculation, what is the new average?');
});
test('lists, statements, tables, equations and poems keep their lines', () => {
  same('Which of the statements given below are correct\n1. The first one is here\n2. The second one is here');
  same('નીચેના વિધાનો ધ્યાનથી વાંચો અને જવાબ આપો\nવિધાન 1: બધા ફૂલ લાલ છે');
  same('The marks of the students are given in the table\na | b | c\n1 | 2 | 3');
  same('u(t) = 40 sin(100t + 30°) V in the first branch\ni(t) = 5 sin(100t − 60°) A\nFind the element.');
  same('આ કાવ્ય પંક્તિના કવિનું નામ જણાવો અને સમજાવો\nસવાર પડી ને પંખી બોલ્યાં');
  same('સવાર પડી ને પંખી બોલ્યાં ડાળે ડાળે ઊડી ઊડી\nસૂરજ આવ્યો', true);
  same('Prices are ₹1,200 and 3.5 kg, see https://example.com/a,bc.Next page');
});
test('sums become formulas', () => {
  assert.deepEqual(sums('ઝડપ = (12×420)/60=84 કિમી'), ['\\frac{12\\times 420}{60}=84']);
  assert.deepEqual(sums('Speed is 72 × 5/18 = 20 m/s here'), ['72 \\times \\frac{5}{18} = 20']);
  assert.deepEqual(sums('√(9 + 16) = 5'), ['\\sqrt{9 + 16} = 5']);
  assert.deepEqual(sums('2^10 × 3 = 3,072'), ['2^{10} \\times 3 = 3{,}072']);
  assert.deepEqual(sums('2^(n+1) + 4 = 20'), ['2^{n+1} + 4 = 20']);
  assert.deepEqual(cut(' 3/4 '), [' ', { raw: '3/4', tex: '\\dfrac{3}{4}' }, ' ']);
  assert.equal(cut('તેથી 6×7 = 42 થાય.').map((x) => x.raw ?? x).join(''), 'તેથી 6×7 = 42 થાય.');
});
test('a formula never says something else than the typed sum', () => {
  assert.deepEqual(sums('T(s)=G(s)/(1+G(s))'), ['T(s)=\\frac{G(s)}{1+G(s)}']);
  assert.deepEqual(sums('H(s) = Y(s)/U(s) = 4'), ['H(s) = \\frac{Y(s)}{U(s)} = 4']);
  assert.deepEqual(sums('√(x + 12)/5 = 2'), ['\\frac{\\sqrt{x + 12}}{5} = 2']);
  assert.equal(toTex('18 * 3 = 6'), '18 \\ast  3 = 6'); // "*" may be a code sign of the question
  for (const t of ['1/2x = 5', '6/2(1+2) = 9', '1/2√3 = 4', '5e^−2s/(s + 4) = 1', 'x^2y = 8']) assert.equal(toTex(t), null, t);
  typed('1/2π'); typed('1−e^(−t/2)');
});
test('dates, years, ranges, units and words stay as they are', () => {
  for (const t of ['12/05/2024', '2022/23', '2023-24', '10-15 મિનિટ', '100 m/s', 'A/B', '24-7', 'IPC 302/34 મુજબ', 'https://example.com/a=1/2', '5 kg = 5000 gm']) typed(t);
});
test('a line of one sum stands alone, a sentence does not', () => {
  assert.equal(alone('(45 + 9 + 30)/6 = 14').tex, '\\dfrac{45 + 9 + 30}{6} = 14');
  assert.equal(alone('I = 100/4 = 25 A'), null);
  assert.equal(alone('3/4'), null);
  assert.equal(alone('3×15 + 1×9 + 2×15 + 4×25 + 6×35 + 7×45 = 709'), null); // wider than a phone: it wraps in the text
  typed('(3×15 + 1×9 + 2×15 + 4×25 + 6×35 + 7×45 + 8×55)/12 = 95.75');
});
test('a figure typed as code is a picture on the page and nothing in plain text', () => {
  const t = 'Count the triangles.<svg viewBox="0 0 10 10"><path d="M0 0L10 0L5 9Z" transform="scale(1)"/></svg>';
  const m = mend(t).split('\n');
  assert.equal(m[0], 'Count the triangles.');
  assert.match(m.at(-1), /^!\[\]\(data:image\/svg\+xml,[^\s()<>"]+\)$/);
  assert.match(decodeURIComponent(m.at(-1)), /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox/);
  assert.equal(plain(t), 'Count the triangles.');
  assert.equal(folded(t), t); // the key that keeps old addresses does not change
  assert.equal(drawn('a < b'), 'a < b');
});
test('a figure of one language is shown in the others, a missing one is marked, typed shapes are drawn', () => {
  const P = 'https://example.com/a.png', o = ['1', '2', '3', '4'], q = (text, f) => settle({ text, ...(f ? { figure: f } : {}) });
  assert.equal(q({ gu: { stem: 'આપેલ આકૃતિમાં કેટલા ત્રિકોણ છે?', options: o } }).figureMissing, true);
  assert.equal(q({ gu: { stem: 'આપેલ આકૃતિમાં કેટલા ત્રિકોણ છે?', options: o } }, P).figureMissing, undefined);
  const two = q({ gu: { stem: 'આપેલ આકૃતિમાં કેટલા ત્રિકોણ છે?', options: o, quick: 'x' }, en: { stem: `Count the triangles in the given figure.\n![f](${P})`, options: o } });
  assert.ok(two.text.gu.stem.includes(P)); assert.equal(two.text.gu.quick, 'x'); assert.equal(two.figureMissing, undefined);
  assert.equal(needsFig({ en: ['Which of the following figures has four equal sides?', 'Square', 'Circle', 'Line', 'Ray'] }), false);
  assert.equal((shapes('[Left ●, Middle ◇, Right ▲]').match(/data:image/g) ?? []).length, 1);
  same2('[a, b, c] ● is a point');
});
function same2(t) { assert.equal(shapes(t), t); }
