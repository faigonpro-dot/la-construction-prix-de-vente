import React, { useState } from 'react';
import { Play, TrendingUp, AlertCircle } from 'lucide-react';
import { ExerciseId, Difficulty, ExerciseStats } from '../types';
import { EXERCISES_METADATA } from '../utils/generators';
import { FormulaDisplay } from './ColorAcronym';

interface MainMenuProps {
  onStartExercise: (exId: ExerciseId, difficulty: Difficulty) => void;
  completedStats: ExerciseStats[];
  onResetStats: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartExercise,
  completedStats,
  onResetStats,
}) => {
  const [globalDifficulty, setGlobalDifficulty] = useState<Difficulty>('easy');

  const totalCompleted = completedStats.length;
  const helpSessions = completedStats.filter((s) => s.helpCount > 0).length;
  const averagePercentage =
    totalCompleted > 0
      ? Math.round(
          completedStats.reduce((acc, curr) => acc + curr.scorePercentage, 0) /
            totalCompleted
        )
      : 0;

  const sortedIds = completedStats.map((s) => s.exerciseId).sort((a, b) => a - b);
  const nextTargetId = (
    sortedIds.length === 0 ? 1 : Math.min(sortedIds[sortedIds.length - 1] + 1, 5)
  ) as ExerciseId;

  return (
    <div id="main-menu-container" className="space-y-6 max-w-6xl mx-auto">
      {/* Progress Dashboard */}
      {totalCompleted > 0 && (
        <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="text-[#5B35F5]" size={18} />
              <h2 className="font-bold text-slate-900 text-base">
                Votre tableau de progression
              </h2>
            </div>
            <button
              id="reset-progression-btn"
              type="button"
              onClick={onResetStats}
              className="text-xs text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
            >
              Réinitialiser l'historique
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[11px] uppercase font-bold tracking-wider mb-1">
                Séries terminées
              </span>
              <span className="text-xl md:text-2xl font-extrabold text-[#5B35F5] font-mono tabular-nums">
                {totalCompleted} / 5
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[11px] uppercase font-bold tracking-wider mb-1">
                Précision moyenne
              </span>
              <span className="text-xl md:text-2xl font-extrabold text-emerald-600 font-mono tabular-nums">
                {averagePercentage}%
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[11px] uppercase font-bold tracking-wider mb-1">
                Sans aide
              </span>
              <span className="text-xl md:text-2xl font-extrabold text-blue-600 font-mono tabular-nums">
                {totalCompleted - helpSessions} / {totalCompleted}
              </span>
            </div>

            <div className="p-3.5 bg-indigo-50/70 rounded-xl border border-indigo-200">
              <span className="text-[#5B35F5] block text-[11px] uppercase font-bold tracking-wider mb-1">
                Étape conseillée
              </span>
              <span className="text-sm font-extrabold text-indigo-950">
                Module {nextTargetId}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Level Selector */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-bold text-[#5B35F5] uppercase tracking-wider block">
            Niveau de difficulté
          </span>
          <p className="text-xs text-slate-600">
            Adaptez la complexité des montants (entiers simples ou décimaux de sujets d'examen).
          </p>
        </div>

        <div className="flex p-1 bg-slate-100 rounded-xl self-start md:self-auto gap-1">
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => {
            const label =
              level === 'easy'
                ? 'Simple (Entiers)'
                : level === 'medium'
                  ? 'Intermédiaire'
                  : 'Difficile (Mixte)';
            const isActive = globalDifficulty === level;
            return (
              <button
                key={level}
                id={`diff-selector-${level}`}
                type="button"
                onClick={() => setGlobalDifficulty(level)}
                className={`py-2 px-3.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#5B35F5] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Exercise list step-by-step map */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm uppercase tracking-wider font-extrabold text-slate-800">
            5 modules d'entraînement progressif (5 questions par série)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {EXERCISES_METADATA.map((ex) => {
            const stats = completedStats.find((s) => s.exerciseId === ex.id);
            const isRecommended = ex.id === nextTargetId;

            return (
              <div
                key={ex.id}
                id={`exercise-card-${ex.id}`}
                className={`bg-white rounded-2xl p-5 md:p-6 border transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                  isRecommended
                    ? 'border-[#5B35F5]/60 ring-2 ring-[#5B35F5]/10'
                    : 'border-slate-200 hover:border-indigo-300'
                }`}
              >
                {/* Left side */}
                <div className="space-y-2 md:max-w-2xl">
                  <div className="flex items-center gap-2.5 flex-wrap text-xs text-slate-500">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {ex.title}
                    </h3>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-500">{ex.subtitle}</span>
                    {isRecommended && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-emerald-700">
                          Étape conseillée
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {ex.description}
                  </p>

                  <div className="flex gap-2 flex-wrap items-center pt-1">
                    <span className="text-[11px] uppercase font-bold tracking-wider text-[#5B35F5]">
                      Formules :
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {ex.formulas.slice(0, 3).map((frm, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 rounded-md bg-slate-50 border border-slate-200"
                        >
                          <FormulaDisplay formula={frm} />
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right side: Actions or existing scores */}
                <div className="flex sm:items-center gap-4 self-start md:self-auto shrink-0 flex-wrap">
                  {stats && (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl py-2 px-3.5 text-right text-xs">
                      <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">
                        Dernier score
                      </span>
                      <strong className="text-slate-900 block font-mono tabular-nums">
                        {stats.correctAnswers} / {stats.totalQuestions} ({stats.scorePercentage}%)
                      </strong>
                      <span className="text-[11px] text-slate-500 block">
                        Aide :{' '}
                        <span
                          className={
                            stats.helpCount === 0
                              ? 'text-emerald-700 font-bold'
                              : 'text-amber-700 font-semibold'
                          }
                        >
                          {stats.helpCount === 0 ? 'Aucune' : `${stats.helpCount}×`}
                        </span>
                      </span>
                    </div>
                  )}

                  <button
                    id={`start-ex-btn-${ex.id}`}
                    type="button"
                    onClick={() => onStartExercise(ex.id, globalDifficulty)}
                    className={`px-5 py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                      isRecommended
                        ? 'bg-[#5B35F5] hover:bg-[#4B28D8] text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    <span>{stats ? 'Recommencer' : "S'entraîner"}</span>
                    <Play size={13} className="fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Helpful info block */}
      <div className="bg-amber-50/70 p-5 rounded-2xl border border-amber-200 flex items-start gap-4">
        <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={20} />
        <div className="space-y-1.5 text-xs text-amber-950">
          <strong className="font-bold block">Conseils de méthode :</strong>
          <ul className="list-disc list-inside space-y-1 leading-relaxed">
            <li>
              Pendant l'entraînement, vous pouvez ouvrir le formulaire d'aide à tout moment (son utilisation est simplement indiquée dans votre bilan).
            </li>
            <li>
              Utilisez le point ou la virgule pour vos nombres décimaux et arrondissez au centième (2 chiffres après la virgule).
            </li>
            <li>
              Une fois à l'aise sans aide, passez à l'onglet <strong>Évaluation des compétences</strong> pour tester votre niveau en conditions d'examen.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
