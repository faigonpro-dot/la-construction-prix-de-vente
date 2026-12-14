export type Difficulty = 'easy' | 'medium' | 'hard';

export type ExerciseId = 1 | 2 | 3 | 4 | 5;

export type AppTab = 'cours' | 'simulateur' | 'exercices' | 'evaluation';

export interface ExerciseDefinition {
  id: ExerciseId;
  title: string;
  subtitle: string;
  description: string;
  formulas: string[];
}

export interface Question {
  id: string;
  exerciseId?: ExerciseId;
  scenario: string;
  givenValues: { label: string; value: number | string; acronym: AcronymType }[];
  targetAcronym: AcronymType;
  correctAnswer: number;
  answerUnit: string;
  explanationSteps: { formula: string; calc: string; result: string }[];
  hintText: string;
}

export type AcronymType =
  | 'PA HT'
  | 'PV HT'
  | 'MARGE'
  | 'PV TTC'
  | 'TVA Montant'
  | 'Taux TVA'
  | 'CM'
  | 'Taux de Marge'
  | 'Taux de Marque';

export interface QuizSession {
  exerciseId: ExerciseId;
  difficulty: Difficulty;
  questions: Question[];
  currentIndex: number;
  score: number;
  answers: {
    questionId: string;
    userAnswer: number | null;
    isCorrect: boolean;
    helpUsed: boolean;
    timestamp: string;
  }[];
  helpUsedOnCurrentQuestion: boolean;
  isFinished: boolean;
}

export interface ExerciseStats {
  exerciseId: ExerciseId;
  difficulty: Difficulty;
  totalQuestions: number;
  correctAnswers: number;
  helpCount: number;
  scorePercentage: number;
}

export interface EvaluationResult {
  id: string;
  studentName: string;
  studentClass: string;
  difficulty: Difficulty;
  date: string;
  durationSeconds: number;
  scoreOutOf20: number;
  correctCount: number;
  totalQuestions: number;
  competencyBreakdown: {
    exerciseId: ExerciseId;
    label: string;
    correct: number;
    total: number;
  }[];
}
