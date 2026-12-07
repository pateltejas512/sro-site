import BoardLogo from './BoardLogo';
import I3D from './I3D';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import type { Exam } from '@/lib/types';

/** Cover for an exam / paper card: the exam body's official logo on a soft blue-gold card, exam name and a year chip. */
export default function ExamCover({ exam, tag, sub, size }: { exam: Exam; tag?: string; sub?: string; size?: number }) {
  const c = exam.cover;
  const board = boardOfExam(exam.slug) ?? getBoard(boardSlugFor(exam) ?? '');
  return (
    <div className="cover cover-v3" style={size ? { width: size } : undefined} aria-hidden="true">
      <span className="cv-logo">{board ? <BoardLogo board={board} size={40} /> : exam.iconUrl ? <img src={exam.iconUrl} width={34} height={34} alt="" loading="lazy" style={{ objectFit: 'contain' }} /> : <I3D name={c.icon} size={34} />}</span>
      <span className="cv-name">{exam.short || c.t1}</span>
      <span className="cv-chip">{tag ? `${tag} ` : ''}{sub ?? c.t3}</span>
    </div>
  );
}
