import { Inline } from './Md';

/** The answer line after "Correct answer:" — "D. text", or "D. text / C. text" when the board accepted two options. */
export default function AnswerText({ answer, options }: { answer: string; options: string[] }) {
  const text = (k: string) => options['ABCD'.indexOf(k)] ?? '';
  if (answer.length < 2) return <>{answer}. <Inline text={text(answer)} /></>;
  return <span>{answer.split('').map((k, n) => <span key={k}>{n ? ' / ' : ''}{k}. <Inline text={text(k)} /></span>)}</span>;
}
