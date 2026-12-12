import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExamPage } from './ExamPage';
import { getBundledQuestions, registerExam } from '../banks';
import { dataPlusMeta } from '../banks/dataplus/meta';
import { dataPlusFixtureQuestions } from '../banks/dataplus/fixture';
import { createMemoryRepo } from '../storage/memoryRepo';
import { questions } from './plural';

vi.mock('../primer/topics', async () => (await import('../primer/testTopics')).mockTopicsModule());

describe('ExamPage', () => {
  it('focuses the heading, shows the counts and the source choice, and opens tools', async () => {
    const onNavigate = vi.fn();
    render(<ExamPage repo={createMemoryRepo()} examCode="DA0-002" onNavigate={onNavigate} />);
    const heading = screen.getByRole('heading', { level: 2, name: 'CompTIA Data+ (DA0-002)' });
    expect(heading).toHaveFocus();
    expect(await screen.findByText(`Stock: ${questions((await getBundledQuestions('DA0-002')).length)} · Custom: 0 questions`)).toBeInTheDocument();
    expect(await screen.findByRole('group', { name: 'Questions to use' })).toBeInTheDocument();
    await userEvent.click(await screen.findByRole('button', { name: 'Start mock exam: DA0-002' }));
    expect(onNavigate).toHaveBeenLastCalledWith({ name: 'mock', exam: 'DA0-002' });
    await userEvent.click(screen.getByRole('button', { name: 'My questions: DA0-002' }));
    expect(onNavigate).toHaveBeenLastCalledWith({ name: 'questions', exam: 'DA0-002' });
  });

  it('shows Learn only for an exam with lessons', async () => {
    const { unmount } = render(<ExamPage repo={createMemoryRepo()} examCode="DA0-002" onNavigate={vi.fn()} />);
    expect(await screen.findByRole('button', { name: 'Learn: DA0-002' })).toBeInTheDocument();
    unmount();
    render(<ExamPage repo={createMemoryRepo()} examCode="CY0-001" onNavigate={vi.fn()} />);
    expect(await screen.findByRole('button', { name: 'Practice: CY0-001' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Learn: CY0-001' })).not.toBeInTheDocument();
  });

  it('shows Command primer only when the bank uses a topic', async () => {
    const onNavigate = vi.fn();
    const { unmount } = render(<ExamPage repo={createMemoryRepo()} examCode="DA0-002" onNavigate={onNavigate} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Command primer: DA0-002' }));
    expect(onNavigate).toHaveBeenLastCalledWith({ name: 'primer', exam: 'DA0-002' });
    unmount();
    render(<ExamPage repo={createMemoryRepo()} examCode="CY0-001" onNavigate={vi.fn()} />);
    expect(await screen.findByRole('button', { name: 'Practice: CY0-001' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Command primer: CY0-001' })).not.toBeInTheDocument();
  });

  it('says so for an unknown exam', () => {
    render(<ExamPage repo={createMemoryRepo()} examCode="NOPE" onNavigate={vi.fn()} />);
    expect(screen.getByText('Unknown exam.')).toBeInTheDocument();
  });

  it('fetches the exam bank on opening: a Loading line first, the tools once it arrives', async () => {
    let arrive: (qs: typeof dataPlusFixtureQuestions) => void = () => {};
    const load = vi.fn(() => new Promise<typeof dataPlusFixtureQuestions>((resolve) => (arrive = resolve)));
    registerExam({ ...dataPlusMeta, code: 'T-SLOW', name: 'Slow exam' }, load);
    render(<ExamPage repo={createMemoryRepo()} examCode="T-SLOW" onNavigate={vi.fn()} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Slow exam (T-SLOW)' })).toHaveFocus();
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Practice: T-SLOW' })).not.toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(1);
    arrive([]);
    expect(await screen.findByRole('button', { name: 'Practice: T-SLOW' })).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
  });

  it('says when the bank could not be fetched, and tries again on request', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue([]);
    registerExam({ ...dataPlusMeta, code: 'T-LOST', name: 'Lost exam' }, load);
    render(<ExamPage repo={createMemoryRepo()} examCode="T-LOST" onNavigate={vi.fn()} />);
    expect(await screen.findByRole('alert')).toHaveTextContent("Could not load this exam's content");
    expect(screen.queryByRole('button', { name: 'Practice: T-LOST' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('button', { name: 'Practice: T-LOST' })).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(2);
  });
});
