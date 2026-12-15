import { useCallback, useEffect, useRef, useState } from 'react';
import { TodayView } from './views/TodayView';
import { PracticeView } from './views/PracticeView';
import { ExamView } from './views/ExamView';
import { FormulasView } from './views/FormulasView';
import { FormulaDrawer } from './components/FormulaDrawer';
import { HardModeToggle } from './components/HardModeToggle';
import { resetPracticeHistory } from './lib/problems';
import {
  IconBook,
  IconHome,
  IconPencil,
  IconTimer,
} from './components/Icons';
import {
  applyAttempt,
  applyExamResult,
  clearSession,
  createExam,
  emptyProgress,
  gradeExam,
  loadSession,
  recommendedTopic,
  saveSession,
} from './lib/session';
import type {
  ExamState,
  Progress,
  SessionState,
  TopicId,
  ViewId,
} from './types';

const TABS: Array<{
  id: ViewId;
  label: string;
  mobileLabel: string;
  Icon: typeof IconHome;
}> = [
  { id: 'today', label: 'Today', mobileLabel: 'Today', Icon: IconHome },
  { id: 'practice', label: 'Practice', mobileLabel: 'Practice', Icon: IconPencil },
  { id: 'exam', label: 'Mixed exam', mobileLabel: 'Exam', Icon: IconTimer },
  { id: 'formulas', label: 'Formula sheet', mobileLabel: 'Formulas', Icon: IconBook },
];

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'auto' });
};

export default function App() {
  const [initial] = useState<SessionState>(() => loadSession());
  const [progress, setProgress] = useState<Progress>(initial.progress);
  const [exam, setExam] = useState<ExamState>(initial.exam);
  const [hardMode, setHardMode] = useState<boolean>(initial.hardMode);
  const [view, setView] = useState<ViewId>(
    initial.exam?.status === 'active' ? 'exam' : 'today',
  );
  const [practiceTopic, setPracticeTopic] = useState<TopicId>(() =>
    recommendedTopic(initial.progress),
  );
  const [formulaInitial, setFormulaInitial] = useState<TopicId | undefined>(undefined);
  const [drawerTopic, setDrawerTopic] = useState<TopicId | null>(null);

  const examRef = useRef(exam);
  examRef.current = exam;

  useEffect(() => {
    saveSession(progress, exam, hardMode);
  }, [progress, exam, hardMode]);

  const navigate = (next: ViewId) => {
    setDrawerTopic(null);
    if (next === 'formulas') setFormulaInitial(undefined);
    setView(next);
    scrollToTop();
  };

  const startPractice = (topicId?: TopicId) => {
    setDrawerTopic(null);
    setPracticeTopic(topicId ?? recommendedTopic(progress));
    setView('practice');
    scrollToTop();
  };

  const openFormulas = (topicId?: TopicId) => {
    setDrawerTopic(null);
    setFormulaInitial(topicId);
    setView('formulas');
    scrollToTop();
  };

  const handleTopicChange = (topicId: TopicId) => {
    setPracticeTopic(topicId);
  };

  const recordAttempt = useCallback((topicId: TopicId, correct: boolean) => {
    setProgress((previous) => applyAttempt(previous, topicId, correct));
  }, []);

  const toggleHardMode = useCallback(() => {
    if (examRef.current?.status === 'active') return;
    setHardMode((previous) => !previous);
  }, []);

  const startExam = useCallback(() => {
    const nextExam = createExam(progress, hardMode);
    setExam(nextExam);
    setDrawerTopic(null);
    setView('exam');
    scrollToTop();
  }, [progress, hardMode]);

  const submitExam = useCallback((timedOut = false) => {
    const current = examRef.current;
    if (!current || current.status !== 'active') return;
    const finishedAt = Date.now();
    const result = gradeExam(current, {
      finishedAt,
      timedOut: timedOut || finishedAt >= current.endsAt,
    });
    setExam(result);
    setProgress((previous) => applyExamResult(previous, result));
  }, []);

  const activeEndsAt = exam?.status === 'active' ? exam.endsAt : null;
  useEffect(() => {
    if (activeEndsAt === null) return;
    const check = () => {
      const current = examRef.current;
      if (current?.status === 'active' && Date.now() >= current.endsAt) {
        submitExam(true);
      }
    };
    check();
    const interval = window.setInterval(check, 250);
    return () => window.clearInterval(interval);
  }, [activeEndsAt, submitExam]);

  const updateExamAnswer = useCallback(
    (questionKey: string, fieldId: string, value: string) => {
      setExam((previous) => {
        if (!previous || previous.status !== 'active') return previous;
        const questionAnswers = previous.answers[questionKey] ?? {};
        return {
          ...previous,
          answers: {
            ...previous.answers,
            [questionKey]: { ...questionAnswers, [fieldId]: value },
          },
        };
      });
    },
    [],
  );

  const setExamIndex = useCallback((index: number) => {
    setExam((previous) => {
      if (!previous || previous.status !== 'active') return previous;
      const safe = Math.max(0, Math.min(previous.questions.length - 1, index));
      return { ...previous, index: safe };
    });
  }, []);

  const toggleExamFlag = useCallback((questionKey: string) => {
    setExam((previous) => {
      if (!previous || previous.status !== 'active') return previous;
      return {
        ...previous,
        flags: {
          ...previous.flags,
          [questionKey]: !previous.flags[questionKey],
        },
      };
    });
  }, []);

  const resetSession = () => {
    clearSession();
    resetPracticeHistory();
    const fresh = emptyProgress();
    setProgress(fresh);
    setExam(null);
    setHardMode(false);
    setPracticeTopic(recommendedTopic(fresh));
    setFormulaInitial(undefined);
    setDrawerTopic(null);
    setView('today');
    scrollToTop();
  };

  const examActive = exam?.status === 'active';

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => navigate('today')}
            aria-label="Precalc final, go to Today"
          >
            <svg className="brand-mark" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
              <rect x="0.75" y="0.75" width="34.5" height="34.5" rx="10" fill="#122B26" />
              <path
                d="M7 25.5C13 25.5 13.5 12 23.5 10.5C26.5 10 28.5 11 30 12.5"
                fill="none"
                stroke="#D9F36B"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="M7 29H29"
                fill="none"
                stroke="#FCFEFB"
                strokeOpacity="0.45"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle cx="7" cy="25.5" r="2" fill="#FCFEFB" />
            </svg>
            <span className="brand-copy">
              <span className="brand-name">Precalc final</span>
              <span className="brand-tag">Honors Precalculus</span>
            </span>
          </button>

          <div className="topbar-actions">
            <HardModeToggle
              checked={hardMode}
              onChange={toggleHardMode}
              disabled={examActive}
            />
            <nav className="desktop-nav" aria-label="Main">
              {TABS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  className={`nav-tab${view === id ? ' is-active' : ''}`}
                  aria-current={view === id ? 'page' : undefined}
                  onClick={() => navigate(id)}
                >
                  {label}
                  {id === 'exam' && examActive && (
                    <span className="nav-live" aria-label="Exam in progress" />
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main id="main" className="app-main" tabIndex={-1}>
        {view === 'today' && (
          <TodayView
            progress={progress}
            onPractice={startPractice}
            onOpenExam={() => navigate('exam')}
            onOpenFormulas={() => openFormulas()}
            onReset={resetSession}
          />
        )}
        {view === 'practice' && (
          <PracticeView
            progress={progress}
            topicId={practiceTopic}
            hardMode={hardMode}
            onTopicChange={handleTopicChange}
            onAttempt={recordAttempt}
            onOpenFormulas={(topicId) => setDrawerTopic(topicId)}
          />
        )}
        {view === 'exam' && (
          <ExamView
            exam={exam}
            hardMode={hardMode}
            onToggleHardMode={toggleHardMode}
            onStart={startExam}
            onAnswer={updateExamAnswer}
            onIndex={setExamIndex}
            onToggleFlag={toggleExamFlag}
            onSubmit={submitExam}
            onPracticeTopic={startPractice}
          />
        )}
        {view === 'formulas' && (
          <FormulasView
            onPracticeTopic={startPractice}
            initialTopic={formulaInitial}
          />
        )}
      </main>

      <nav className="mobile-nav" aria-label="Main">
        {TABS.map(({ id, mobileLabel, Icon }) => (
          <button
            key={id}
            type="button"
            className={`mobile-nav-item${view === id ? ' is-active' : ''}`}
            aria-current={view === id ? 'page' : undefined}
            onClick={() => navigate(id)}
          >
            <span className="mobile-nav-icon-wrap">
              <Icon size={19} />
              {id === 'exam' && examActive && <span className="mobile-nav-live" aria-hidden="true" />}
            </span>
            <span>{mobileLabel}</span>
          </button>
        ))}
      </nav>

      <FormulaDrawer topicId={drawerTopic} onClose={() => setDrawerTopic(null)} />
    </div>
  );
}
