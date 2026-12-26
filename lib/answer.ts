// The one place that decides whether an answer is right. A few official keys accept two options ("ambiguity found,
// full marks for either"): SRO Studio stores the second one as `answer2`, and both must count everywhere.
type Keyed = { answer: string; answer2?: string } | { a?: string; a2?: string };

/** The accepted letters, our main answer first: "D" or "DC". */
export const rightKeys = (q: Keyed): string => ('answer' in q ? q.answer + (q.answer2 ?? '') : (q.a ?? '') + (q.a2 ?? ''));

/** Is this pick right? An empty pick never is. */
export const isRight = (q: Keyed, pick?: string | null): boolean => !!pick && pick.length === 1 && rightKeys(q).includes(pick);

/** "D" or "C / D", in option order, for labels such as "Answer: C / D". */
export const answerLabel = (q: Keyed): string => rightKeys(q).split('').sort().join(' / ');
