import { useState, useEffect } from 'react';
import { BookOpen, SlidersHorizontal, Calculator, Award } from 'lucide-react';
import { CourseView } from './components/CourseView';
import { SimulatorView } from './components/SimulatorView';
import { MainMenu } from './components/MainMenu';
import { ExerciseView } from './components/ExerciseView';
import { TeacherReport } from './components/TeacherReport';
import { EvaluationView } from './components/EvaluationView';
import { AppTab, ExerciseId, Difficulty, ExerciseStats, QuizSession } from './types';

const STATS_STORAGE_KEY = 'calculs_commerciaux_stats_v2';

const NAV_TABS: {
  id: AppTab;
  label: string;
  icon: typeof BookOpen;
}[] = [
  { id: 'cours', label: 'Présentation et cours', icon: BookOpen },
  { id: 'simulateur', label: 'Simulateur interactif', icon: SlidersHorizontal },
  { id: 'exercices', label: "Exercices d'entraînement", icon: Calculator },
  { id: 'evaluation', label: 'Évaluation des compétences', icon: Award },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('cours');
  const [currentSession, setCurrentSession] = useState<QuizSession | null>(null);
  const [activeReport, setActiveReport] = useState<QuizSession | null>(null);
  const [completedStats, setCompletedStats] = useState<ExerciseStats[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) {
        setCompletedStats(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Error loading previous stats:', e);
    }
  }, []);

  const handleTabChange = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab !== 'exercices') {
      setCurrentSession(null);
      setActiveReport(null);
    }
  };

  const handleStartExercise = (exerciseId: ExerciseId, difficulty: Difficulty) => {
    setActiveTab('exercices');
    setCurrentSession({
      exerciseId,
      difficulty,
      questions: [],
      currentIndex: 0,
      score: 0,
      answers: [],
      helpUsedOnCurrentQuestion: false,
      isFinished: false,
    });
    setActiveReport(null);
  };

  const handleFinishSession = (session: QuizSession) => {
    setCurrentSession(null);
    setActiveReport(session);

    const totalQuestions = session.questions.length;
    const correctAnswers = session.answers.reduce(
      (acc, ans) => acc + (ans.isCorrect ? 1 : 0),
      0
    );
    const helpCount = session.answers.filter((ans) => ans.helpUsed).length;
    const scorePercentage = Math.round((correctAnswers / totalQuestions) * 100);

    const newStat: ExerciseStats = {
      exerciseId: session.exerciseId,
      difficulty: session.difficulty,
      totalQuestions,
      correctAnswers,
      helpCount,
      scorePercentage,
    };

    setCompletedStats((prev) => {
      const filtered = prev.filter((s) => s.exerciseId !== session.exerciseId);
      const updated = [...filtered, newStat];
      try {
        localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error('Error writing stats to storage:', e);
      }
      return updated;
    });
  };

  const handleResetStats = () => {
    setCompletedStats([]);
    try {
      localStorage.removeItem(STATS_STORAGE_KEY);
    } catch (e) {
      console.error('Error removing stats from storage:', e);
    }
  };

  const handleRetrySessionFromReport = () => {
    if (activeReport) {
      handleStartExercise(activeReport.exerciseId, activeReport.difficulty);
    }
  };

  const handleNextDifficultyFromReport = () => {
    if (activeReport) {
      const nextDiff: Difficulty =
        activeReport.difficulty === 'easy' ? 'medium' : 'hard';
      handleStartExercise(activeReport.exerciseId, nextDiff);
    }
  };

  const activeReportHasNextDifficulty =
    activeReport && activeReport.difficulty !== 'hard';

  return (
    <div id="app-wrapper" className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col">
      {/* Hero Banner matching reference graphic identity */}
      <header className="w-full bg-gradient-to-r from-[#1D2892] via-[#261E8C] to-[#2F157A] text-white">
        <div className="max-w-5xl mx-auto px-4 py-8 md:py-11 text-center space-y-3">
          <div className="inline-block px-4 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold tracking-wider uppercase text-indigo-100">
            Workspace pédagogique - Bac Pro MCV &amp; CAP EPC
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white text-balance">
            La construction du prix de vente : Les étapes clés
          </h1>

          <p className="text-sm md:text-base text-indigo-100/90 max-w-2xl mx-auto leading-relaxed">
            Apprenez à construire un prix de vente, simulez vos marges et entraînez-vous avec des exercices interactifs.
          </p>
        </div>
      </header>

      {/* Horizontal Tab Navigation Bar */}
      <nav
        aria-label="Navigation principale"
        className="w-full bg-white border-b border-slate-200 shadow-2xs"
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-start md:justify-center gap-2 overflow-x-auto">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#5B35F5] text-white font-bold shadow-md shadow-[#5B35F5]/25'
                    : 'text-slate-700 font-semibold hover:text-[#5B35F5] hover:bg-slate-50'
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Dynamic Workspace Content */}
      <main id="primary-layout" className="flex-grow w-full max-w-6xl mx-auto px-4 py-8">
        {activeTab === 'cours' && <CourseView />}

        {activeTab === 'simulateur' && <SimulatorView />}

        {activeTab === 'exercices' && (
          <>
            {currentSession ? (
              <ExerciseView
                key={`${currentSession.exerciseId}-${currentSession.difficulty}`}
                exerciseId={currentSession.exerciseId}
                difficulty={currentSession.difficulty}
                onFinish={handleFinishSession}
                onQuit={() => setCurrentSession(null)}
              />
            ) : activeReport ? (
              <TeacherReport
                session={activeReport}
                onRetry={handleRetrySessionFromReport}
                onHome={() => setActiveReport(null)}
                onNextDifficulty={
                  activeReportHasNextDifficulty
                    ? handleNextDifficultyFromReport
                    : undefined
                }
              />
            ) : (
              <MainMenu
                onStartExercise={handleStartExercise}
                completedStats={completedStats}
                onResetStats={handleResetStats}
              />
            )}
          </>
        )}

        {activeTab === 'evaluation' && <EvaluationView />}
      </main>

      {/* Clean Footer */}
      <footer
        id="app-footer"
        className="w-full border-t border-slate-200 bg-white py-5 px-4 text-center space-y-1 text-slate-500 text-xs"
      >
        <p className="font-semibold text-slate-700">
          Réalisé par F. AIGON — Enseignant Éco-Gestion pour les sections de Commerce &amp; Vente
        </p>
        <p className="text-[11px] text-slate-400">
          &copy; {new Date().getFullYear()} — Outil pédagogique sur la construction du prix de vente (Bac Pro MCV A &amp; B / CAP EPC)
        </p>
      </footer>
    </div>
  );
}
