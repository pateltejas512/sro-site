// A question the exam board cancelled in its final answer key. Every solution of such a question opens with the same
// sentence (docs/SOLUTIONS.md), so the mark needs no extra field and works for every paper, old and new.
const RE = /^\s*(આ પ્રશ્ન (સુધારેલી )?(ફાઇનલ|આખરી|અંતિમ) આન્સર કીમાં રદ થયો|This question was cancelled in the (revised )?final (answer )?key|यह प्रश्न (संशोधित )?(फाइनल|अंतिम) आंसर की में रद्द)/;
export const cancelledText = (quick?: string) => !!quick && RE.test(quick);
export const isCancelled = (q: { text: Partial<Record<string, { quick?: string }>> }) => Object.values(q.text).some((t) => cancelledText(t?.quick));
