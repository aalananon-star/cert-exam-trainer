import { useEffect, useState } from 'react';
import { listExams } from '../banks';
import { lessonCount, stockCount } from '../banks/stats';
import { examTopics } from '../primer/match';
import type { Repo } from '../storage';
import { Loading, useFocusHeading, useLoad } from './kit';
import { questions } from './plural';
import type { ExamScreen } from './screens';
import { SourceToggle } from './SourceToggle';
import { BankLoadError } from './study/LoadError';

/** The tools an exam page opens directly (the editor opens from My questions). */
type ToolName = Exclude<ExamScreen['name'], 'exam' | 'edit'>;

/**
 * One exam's page: its question counts, its source choice and every study tool. The counts and lessons come from the
 * small manifest (banks/stats.ts); opening the page also fetches this exam's bank, so every tool starts at once, and
 * that is how the page knows whether the bank uses commands (the primer). The buttons wait for it; a failed fetch says so.
 */
export function ExamPage({ repo, examCode, onNavigate }: { repo: Repo; examCode: string; onNavigate: (s: ExamScreen) => void }) {
  const headingRef = useFocusHeading();
  const [mine, setMine] = useState<number | null>(null);
  const meta = listExams().find((m) => m.code === examCode);
  const [hasPrimer, reload] = useLoad(async () => (await examTopics(examCode)).length > 0, [examCode]);

  useEffect(() => {
    void repo.getUserQuestions(examCode).then((qs) => setMine(qs.length));
  }, [repo, examCode]);

  if (!meta) return <p>Unknown exam.</p>;
  const go = (name: ToolName) => () => onNavigate({ name, exam: examCode });
  const e = examCode;
  return (
    <section className="exam-page" aria-labelledby="exam-h">
      <h2 id="exam-h" ref={headingRef} tabIndex={-1}>{`${meta.name} (${meta.code})`}</h2>
      <p>{`Stock: ${questions(stockCount(e))} · Custom: ${questions(mine ?? 0)}`}</p>
      <SourceToggle repo={repo} examCode={e} />
      {hasPrimer === undefined ? (
        <Loading />
      ) : hasPrimer === null ? (
        <BankLoadError onRetry={() => void reload(true)} />
      ) : (
        <div className="home-actions">
          <button type="button" className="primary" onClick={go('mock')}>{`Start mock exam: ${e}`}</button>
          <button type="button" onClick={go('practice')}>{`Practice: ${e}`}</button>
          <button type="button" onClick={go('cram')}>{`Cram: ${e}`}</button>
          {lessonCount(e) > 0 && <button type="button" onClick={go('learn')}>{`Learn: ${e}`}</button>}
          {hasPrimer && <button type="button" onClick={go('primer')}>{`Command primer: ${e}`}</button>}
          <button type="button" onClick={go('acronyms')}>{`Acronyms: ${e}`}</button>
          <button type="button" onClick={go('progress')}>{`Progress: ${e}`}</button>
          <button type="button" onClick={go('questions')}>{`My questions: ${e}`}</button>
          {import.meta.env.DEV && <button type="button" onClick={go('review')}>{`Review bank (dev): ${e}`}</button>}
        </div>
      )}
    </section>
  );
}
