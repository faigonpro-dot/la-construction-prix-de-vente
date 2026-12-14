import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  AlertCircle,
  ArrowRight,
  HelpCircle,
  CheckCircle2,
  XCircle,
  ChevronLeft,
} from 'lucide-react';
import { QuizSession, ExerciseId, Difficulty, Question } from '../types';
import { generateQuestionsForExercise, EXERCISES_METADATA } from '../utils/generators';
import { ColorAcronym, FormulaDisplay } from './ColorAcronym';
import { FormulaHelp } from './FormulaHelp';

interface ExerciseViewProps {
  exerciseId: ExerciseId;
  difficulty: Difficulty;
  onFinish: (session: QuizSession) => void;
  onQuit: () => void;
}

export const ExerciseView: React.FC<ExerciseViewProps> = ({
  exerciseId,
  difficulty,
  onFinish,
  onQuit,
}) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInputValue, setUserInputValue] = useState('');
  const [hasSubmittedAnswer, setHasSubmittedAnswer] = useState(false);
  const [helpUsedOnCurrent, setHelpUsedOnCurrent] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [errors, setErrors] = useState<string | null>(null);
  const [answers, setAnswers] = useState<QuizSession['answers']>([]);

  useEffect(() => {
    const generated = generateQuestionsForExercise(exerciseId, difficulty, 5);
    setQuestions(generated);
    setCurrentIndex(0);
    setAnswers([]);
    setUserInputValue('');
    setHasSubmittedAnswer(false);
    setHelpUsedOnCurrent(false);
  }, [exerciseId, difficulty]);

  if (questions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="w-10 h-10 border-4 border-[#5B35F5] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const meta = EXERCISES_METADATA.find((e) => e.id === exerciseId);

  const handleOpenHelp = () => {
    setIsHelpOpen(true);
    setHelpUsedOnCurrent(true);
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasSubmittedAnswer) return;

    const cleanedInput = userInputValue.trim().replace(',', '.');
    const parsedValue = parseFloat(cleanedInput);

    if (isNaN(parsedValue)) {
      setErrors('Veuillez saisir un nombre valide (ex: 12 ou 24.50).');
      return;
    }

    setErrors(null);

    const correctVal = currentQuestion.correctAnswer;
    const isCorrect = Math.abs(parsedValue - correctVal) <= 0.025;

    const newAnswer = {
      questionId: currentQuestion.id,
      userAnswer: parsedValue,
      isCorrect,
      helpUsed: helpUsedOnCurrent,
      timestamp: new Date().toISOString(),
    };

    setAnswers((prev) => [...prev, newAnswer]);
    setHasSubmittedAnswer(true);
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setUserInputValue('');
      setHasSubmittedAnswer(false);
      setHelpUsedOnCurrent(false);
      setErrors(null);
    } else {
      const finalAnswers = [...answers];
      const score = finalAnswers.reduce((acc, ans) => acc + (ans.isCorrect ? 1 : 0), 0);

      const finishedSession: QuizSession = {
        exerciseId,
        difficulty,
        questions,
        currentIndex: questions.length,
        score,
        answers: finalAnswers,
        helpUsedOnCurrentQuestion: helpUsedOnCurrent,
        isFinished: true,
      };

      onFinish(finishedSession);
    }
  };

  const currentAnswerRecord = answers[currentIndex];

  return (
    <div className="max-w-3xl mx-auto space-y-6" id={`exercise-${exerciseId}-active-container`}>
      {/* Header bar */}
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200 flex-wrap">
        <button
          id="quit-exercise-btn"
          type="button"
          onClick={onQuit}
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 py-1.5 px-2.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
        >
          <ChevronLeft size={16} />
          <span>Retour aux exercices</span>
        </button>

        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span className="font-bold text-slate-800">{meta?.title}</span>
          <span aria-hidden="true">·</span>
          <span>
            Niveau{' '}
            <strong className="text-[#5B35F5]">
              {difficulty === 'easy'
                ? 'Simple'
                : difficulty === 'medium'
                  ? 'Intermédiaire'
                  : 'Difficile'}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono font-bold text-slate-800 tabular-nums">
            Question {currentIndex + 1} / {questions.length}
          </span>
        </div>
      </div>

      {/* Progress timeline */}
      <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-[#5B35F5] transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Main card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Scenario description block */}
        <div className="p-6 md:p-8 bg-slate-50 border-b border-slate-200 space-y-3">
          <span className="text-[11px] uppercase font-bold tracking-wider text-[#5B35F5] block">
            Situation professionnelle
          </span>

          <p className="text-sm md:text-base text-slate-700 leading-relaxed font-medium">
            {currentQuestion.scenario}
          </p>

          <div className="mt-2 p-3.5 md:p-4 rounded-xl bg-indigo-50/80 border border-indigo-200 border-l-4 border-l-[#5B35F5]">
            <p className="text-base md:text-lg text-[#1D2892] font-extrabold leading-snug flex items-center gap-2 flex-wrap">
              <span>
                Consigne : Calculez {currentQuestion.targetAcronym === 'MARGE' ? 'la' : 'le'}
              </span>
              <ColorAcronym acronym={currentQuestion.targetAcronym} variant="compact" />
              <span>de cette transaction.</span>
            </p>
          </div>
        </div>

        {/* Given values */}
        <div className="p-6 bg-white grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-200">
          <div className="space-y-2">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">
              Éléments connus
            </span>
            <div className="flex flex-col gap-2">
              {currentQuestion.givenValues.map((v, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50/70"
                >
                  <ColorAcronym acronym={v.acronym} variant="compact" showLabel />
                  <span className="font-mono font-extrabold text-slate-900 tabular-nums">
                    {v.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 flex flex-col justify-between">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block mb-1.5">
                Élément à calculer
              </span>
              <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-200 flex items-center gap-3">
                <div className="p-2 bg-indigo-100 text-[#5B35F5] rounded-lg">
                  <BookOpen size={18} />
                </div>
                <ColorAcronym acronym={currentQuestion.targetAcronym} variant="badge" showLabel />
              </div>
            </div>

            <button
              id="trigger-memo-btn"
              type="button"
              onClick={handleOpenHelp}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[#5B35F5] cursor-pointer"
            >
              <HelpCircle size={15} />
              <span>
                Ouvrir le formulaire d'aide ({helpUsedOnCurrent ? 'Consulté' : 'Disponible'})
              </span>
            </button>
          </div>
        </div>

        {/* Form area */}
        <div className="p-6 md:p-8 bg-white">
          <form onSubmit={handleInputSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="student-answer-input"
                className="text-xs font-bold text-slate-600 uppercase tracking-wide"
              >
                Votre réponse ({currentQuestion.answerUnit || 'sans unité'})
              </label>

              <div className="relative flex items-center">
                <input
                  id="student-answer-input"
                  type="text"
                  inputMode="decimal"
                  autoFocus
                  disabled={hasSubmittedAnswer}
                  placeholder={
                    difficulty === 'easy'
                      ? 'Saisir un nombre (ex: 25)'
                      : 'Saisir un nombre décimal (ex: 20.50)'
                  }
                  value={userInputValue}
                  onChange={(e) => setUserInputValue(e.target.value)}
                  className="w-full pl-4 pr-12 py-3.5 bg-white border-2 border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#5B35F5] focus:ring-2 focus:ring-indigo-100 placeholder-slate-400 disabled:bg-slate-50 tabular-nums"
                />
                {currentQuestion.answerUnit && (
                  <span className="absolute right-4 font-mono font-extrabold text-slate-500 text-sm select-none">
                    {currentQuestion.answerUnit}
                  </span>
                )}
              </div>
            </div>

            {errors && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-700">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{errors}</span>
              </div>
            )}

            {!hasSubmittedAnswer && (
              <button
                id="validate-answer-btn"
                type="submit"
                className="w-full py-3.5 bg-[#5B35F5] hover:bg-[#4B28D8] text-white font-bold rounded-xl text-xs md:text-sm shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Valider ma réponse</span>
              </button>
            )}
          </form>

          {/* Animated Feedback and corrections */}
          <AnimatePresence>
            {hasSubmittedAnswer && currentAnswerRecord && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="mt-6 p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-4"
              >
                <div className="flex items-center gap-2">
                  {currentAnswerRecord.isCorrect ? (
                    <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm md:text-base">
                      <CheckCircle2 size={20} />
                      <span>Bonne réponse !</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-rose-700 font-bold text-sm md:text-base">
                      <XCircle size={20} />
                      <span>Réponse incorrecte</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-3.5 rounded-xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-500 block font-semibold mb-0.5">
                      Votre saisie :
                    </span>
                    <span
                      className={`font-mono text-base font-extrabold tabular-nums ${
                        currentAnswerRecord.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {currentAnswerRecord.userAnswer} {currentQuestion.answerUnit}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-semibold mb-0.5">
                      Valeur attendue :
                    </span>
                    <span className="font-mono text-base font-extrabold text-slate-900 tabular-nums">
                      {currentQuestion.correctAnswer} {currentQuestion.answerUnit}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <span className="text-xs uppercase font-bold tracking-wider text-[#5B35F5] block">
                    Étapes de résolution :
                  </span>
                  {currentQuestion.explanationSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-white rounded-xl border border-slate-200 font-mono text-xs leading-relaxed space-y-1"
                    >
                      <div className="font-sans font-bold text-slate-700 flex items-center gap-1.5 flex-wrap">
                        <span>Formule :</span>
                        <FormulaDisplay formula={step.formula} />
                      </div>
                      <div className="text-slate-700 tabular-nums">
                        Calcul : {step.calc} ={' '}
                        <strong className="text-slate-900 font-extrabold">{step.result}</strong>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  id="advance-question-btn"
                  type="button"
                  onClick={handleNextQuestion}
                  className="w-full py-3.5 bg-[#5B35F5] hover:bg-[#4B28D8] text-white font-bold rounded-xl text-xs md:text-sm shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>
                    {currentIndex + 1 === questions.length
                      ? 'Voir le bilan de la série'
                      : 'Question suivante'}
                  </span>
                  <ArrowRight size={16} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Embedded Help Overlay */}
      <AnimatePresence>
        {isHelpOpen && (
          <FormulaHelp
            isOpen={isHelpOpen}
            onClose={() => setIsHelpOpen(false)}
            activeExerciseId={exerciseId}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
