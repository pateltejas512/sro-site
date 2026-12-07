import I3D, { asset } from './I3D';
import BoardLogo from './BoardLogo';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';

/** Exam icon: the exam body's official logo, else the image uploaded in SRO Studio, else the exam's 3D icon. */
export default function ExamIcon({ exam, size = 40, lg = false, className = '' }: { exam: { i3d: string; iconUrl?: string; short?: string; slug?: string; board?: string | null; authority?: string | null }; size?: number; lg?: boolean; className?: string }) {
  const board = exam.slug ? boardOfExam(exam.slug) ?? getBoard(boardSlugFor({ slug: exam.slug, board: exam.board, authority: exam.authority }) ?? '') : undefined;
  if (board) return <BoardLogo board={board} size={size} className={className} />;
  if (exam.iconUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={exam.iconUrl.startsWith('/') ? asset(exam.iconUrl) : exam.iconUrl} width={size} height={size} alt="" loading="lazy" decoding="async" className={`i3d exam-icon ${className}`} style={{ objectFit: 'contain' }} />;
  }
  return <I3D name={exam.i3d} size={size} lg={lg} className={className} />;
}
