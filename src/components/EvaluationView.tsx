import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import {
  Award,
  Clock,
  Lock,
  Play,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  FileDown,
  RotateCcw,
  AlertCircle,
  User,
  Trash2,
} from 'lucide-react';
import { Difficulty, EvaluationResult, ExerciseId, Question } from '../types';
import { EXERCISES_METADATA, generateEvaluationQuestions } from '../utils/generators';
import { ColorAcronym, FormulaDisplay } from './ColorAcronym';

const EVAL_HISTORY_KEY = 'prix_vente_eval_history_v1';

const COMPETENCY_LABELS: Record<ExerciseId, string> = {
  1: '1. Du PA HT au PV HT (Marge brute)',
  2: '2. Application de la TVA (HT / TTC)',
  3: '3. Coefficient Multiplicateur (CM)',
  4: '4. Taux de Marge (sur PA HT)',
  5: '5. Taux de Marque (sur PV HT)',
};

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const toSafePdfText = (text: string): string =>
  text
    .replace(/€/g, 'EUR')
    .replace(/÷/g, '/')
    .replace(/×/g, 'x')
    .replace(/’/g, "'")
    .replace(/·/g, '-');

const formatEvalVal = (val: number | undefined, unit: string): string => {
  if (val === undefined || isNaN(val)) return '-';
  const formatted = Number.isInteger(val) ? String(val) : val.toFixed(2).replace('.', ',');
  return unit ? `${formatted} ${unit}` : formatted;
};

export const EvaluationView: React.FC = () => {
  const [phase, setPhase] = useState<'setup' | 'running' | 'results'>('setup');
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('CAP EPC');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [setupError, setSetupError] = useState<string | null>(null);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<
    { questionId: string; userAnswer: number; isCorrect: boolean }[]
  >([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [latestResult, setLatestResult] = useState<EvaluationResult | null>(null);
  const [history, setHistory] = useState<EvaluationResult[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(EVAL_HISTORY_KEY);
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Error loading evaluation history:', e);
    }
  }, []);

  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const handleStartEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      setSetupError('Veuillez saisir votre nom et prénom avant de démarrer.');
      return;
    }
    setSetupError(null);

    const qs = generateEvaluationQuestions(difficulty);
    setQuestions(qs);
    setCurrentIndex(0);
    setAnswers([]);
    setInputVal('');
    setInputError(null);
    setElapsedSeconds(0);
    setLatestResult(null);
    setPhase('running');
  };

  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputVal.trim().replace(',', '.');
    const parsed = parseFloat(cleaned);

    if (isNaN(parsed)) {
      setInputError('Saisissez un nombre valide (ex : 42 ou 19.90).');
      return;
    }

    setInputError(null);
    const currentQ = questions[currentIndex];
    const isCorrect = Math.abs(parsed - currentQ.correctAnswer) <= 0.025;

    const updatedAnswers = [
      ...answers,
      { questionId: currentQ.id, userAnswer: parsed, isCorrect },
    ];
    setAnswers(updatedAnswers);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setInputVal('');
    } else {
      // Compute final evaluation result
      const correctCount = updatedAnswers.filter((a) => a.isCorrect).length;
      const scoreOutOf20 = Math.round((correctCount / questions.length) * 20);

      const competencyBreakdown = ([1, 2, 3, 4, 5] as ExerciseId[]).map((exId) => {
        const relatedIndices = questions
          .map((q, idx) => (q.exerciseId === exId ? idx : -1))
          .filter((idx) => idx !== -1);
        const correctInComp = relatedIndices.reduce(
          (acc, idx) => acc + (updatedAnswers[idx]?.isCorrect ? 1 : 0),
          0
        );
        return {
          exerciseId: exId,
          label: COMPETENCY_LABELS[exId],
          correct: correctInComp,
          total: relatedIndices.length,
        };
      });

      const result: EvaluationResult = {
        id: `eval-${Date.now()}`,
        studentName: studentName.trim(),
        studentClass,
        difficulty,
        date: new Date().toLocaleDateString('fr-FR'),
        durationSeconds: elapsedSeconds,
        scoreOutOf20,
        correctCount,
        totalQuestions: questions.length,
        competencyBreakdown,
      };

      setLatestResult(result);
      const newHistory = [result, ...history].slice(0, 10);
      setHistory(newHistory);
      try {
        localStorage.setItem(EVAL_HISTORY_KEY, JSON.stringify(newHistory));
      } catch (err) {
        console.error('Error saving evaluation history:', err);
      }
      setPhase('results');
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(EVAL_HISTORY_KEY);
    } catch (e) {
      console.error('Error clearing evaluation history:', e);
    }
  };

  type EvalMasteryKey = 'non_maitrise' | 'insuffisant' | 'maitrise' | 'tres_bien';

  interface EvalMasteryInfo {
    key: EvalMasteryKey;
    label: string;
    desc: string;
    classes: string;
    textClass: string;
    pillActiveClasses: string;
    dotColor: string;
    pdfRgb: [number, number, number];
    pdfBgRgb: [number, number, number];
  }

  const EVAL_MASTERY_LEVELS: EvalMasteryInfo[] = [
    {
      key: 'non_maitrise',
      label: 'Non maîtrisé',
      desc: 'Les notions de base ne sont pas encore acquises. Reprenez les fiches de cours et entraînez-vous progressivement avec le formulaire d’aide.',
      classes: 'border-red-300 bg-red-50 text-red-900',
      textClass: 'text-red-600',
      pillActiveClasses: 'bg-red-600 text-white border-red-600',
      dotColor: '#DC2626',
      pdfRgb: [220, 38, 38],
      pdfBgRgb: [254, 242, 242],
    },
    {
      key: 'insuffisant',
      label: 'Insuffisamment maîtrisée',
      desc: 'Des notions restent fragiles. Reprenez les étapes concernées dans l’onglet Exercices pour consolider vos formules.',
      classes: 'border-orange-300 bg-orange-50 text-orange-900',
      textClass: 'text-orange-600',
      pillActiveClasses: 'bg-orange-500 text-white border-orange-500',
      dotColor: '#EA580C',
      pdfRgb: [234, 88, 12],
      pdfBgRgb: [255, 247, 237],
    },
    {
      key: 'maitrise',
      label: 'Maîtrisée',
      desc: 'Bon niveau général. Consolidez les quelques points fragiles identifiés dans la grille ci-dessous.',
      classes: 'border-lime-400 bg-lime-50 text-lime-900',
      textClass: 'text-lime-600',
      pillActiveClasses: 'bg-lime-500 text-white border-lime-500',
      dotColor: '#65A30D',
      pdfRgb: [101, 163, 13],
      pdfBgRgb: [247, 254, 231],
    },
    {
      key: 'tres_bien',
      label: 'Très bien maîtrisée',
      desc: 'Les 5 compétences du prix de vente sont solidement maîtrisées en autonomie.',
      classes: 'border-emerald-400 bg-emerald-50 text-emerald-900',
      textClass: 'text-emerald-700',
      pillActiveClasses: 'bg-emerald-600 text-white border-emerald-600',
      dotColor: '#15803D',
      pdfRgb: [21, 128, 61],
      pdfBgRgb: [236, 253, 245],
    },
  ];

  const getMention = (score20: number): EvalMasteryInfo => {
    if (score20 >= 16) return EVAL_MASTERY_LEVELS[3];
    if (score20 >= 12) return EVAL_MASTERY_LEVELS[2];
    if (score20 >= 8) return EVAL_MASTERY_LEVELS[1];
    return EVAL_MASTERY_LEVELS[0];
  };

  const buildCopyText = (res: EvaluationResult) => {
    return `=============================================
ÉVALUATION DE COMPÉTENCES — PRIX DE VENTE
=============================================
Élève : ${res.studentName} (${res.studentClass})
Date : ${res.date} | Durée : ${formatDuration(res.durationSeconds)}
Niveau : ${res.difficulty === 'easy' ? 'Simple' : 'Complexe'}

Niveau global : ${getMention(res.scoreOutOf20).label} (${res.correctCount}/${res.totalQuestions} bonnes réponses)

GRILLE DE COMPÉTENCES :
${res.competencyBreakdown
  .map(
    (c) =>
      `- ${c.label} : ${c.correct}/${c.total} (${
        c.correct === c.total
          ? 'Très bien maîtrisée'
          : c.correct > 0
            ? 'Insuffisamment maîtrisée'
            : 'Non maîtrisé'
      })`
  )
  .join('\n')}

Note indicative : ${res.scoreOutOf20} / 20
=============================================`;
  };

  const handleDownloadEvaluationPdf = (res: EvaluationResult) => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const marginX = 15;
    const contentWidth = pageWidth - marginX * 2;
    const m = getMention(res.scoreOutOf20);

    // Header banner
    doc.setFillColor(29, 40, 146);
    doc.rect(0, 0, pageWidth, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('RELEVÉ DE COMPÉTENCES - CONSTRUCTION DU PRIX DE VENTE', marginX, 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text('Évaluation des 5 étapes de calculs commerciaux', marginX, 20);

    // Student summary box
    let y = 35;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(marginX, y, contentWidth, 24, 3, 3, 'FD');

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.text('Élève :', marginX + 5, y + 8);
    doc.setFont('helvetica', 'normal');
    doc.text(toSafePdfText(res.studentName), marginX + 20, y + 8);

    doc.setFont('helvetica', 'bold');
    doc.text('Classe :', marginX + 105, y + 8);
    doc.setFont('helvetica', 'normal');
    doc.text(toSafePdfText(res.studentClass), marginX + 122, y + 8);

    doc.setFont('helvetica', 'bold');
    doc.text('Date :', marginX + 5, y + 16);
    doc.setFont('helvetica', 'normal');
    doc.text(res.date, marginX + 20, y + 16);

    doc.setFont('helvetica', 'bold');
    doc.text('Durée :', marginX + 60, y + 16);
    doc.setFont('helvetica', 'normal');
    doc.text(formatDuration(res.durationSeconds), marginX + 76, y + 16);

    doc.setFont('helvetica', 'bold');
    doc.text('Niveau :', marginX + 105, y + 16);
    doc.setFont('helvetica', 'normal');
    doc.text(res.difficulty === 'easy' ? 'Simple' : 'Complexe', marginX + 122, y + 16);

    // Appreciation box using official 4-level competency colors
    y += 29;
    doc.setFillColor(...m.pdfBgRgb);
    doc.setDrawColor(...m.pdfRgb);
    doc.roundedRect(marginX, y, contentWidth, 17, 3, 3, 'FD');
    doc.setTextColor(...m.pdfRgb);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(
      toSafePdfText(`${m.label} (${res.correctCount}/${res.totalQuestions} bonnes réponses)`),
      marginX + 5,
      y + 6.5
    );
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const wrappedMentionDesc = doc.splitTextToSize(toSafePdfText(m.desc), contentWidth - 10);
    doc.text(wrappedMentionDesc, marginX + 5, y + 11.5);

    // Competency Grid
    y += 24;
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('Grille détaillée par compétence', marginX, y);
    y += 4;

    res.competencyBreakdown.forEach((comp) => {
      const ratio = comp.total > 0 ? comp.correct / comp.total : 0;
      const statusLabel =
        comp.correct === comp.total
          ? 'Très bien maîtrisée'
          : comp.correct > 0
            ? 'Insuffisamment maîtrisée'
            : 'Non maîtrisé';
      const statusRgb: [number, number, number] =
        comp.correct === comp.total
          ? [21, 128, 61]
          : comp.correct > 0
            ? [234, 88, 12]
            : [220, 38, 38];

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(marginX, y, contentWidth, 12, 2, 2, 'FD');

      doc.setTextColor(30, 41, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text(toSafePdfText(comp.label), marginX + 4, y + 5);

      doc.setTextColor(...statusRgb);
      doc.text(
        `${statusLabel}  (${comp.correct} / ${comp.total})`,
        marginX + contentWidth - 4,
        y + 5,
        { align: 'right' }
      );

      // Progress bar
      const barW = contentWidth - 8;
      doc.setFillColor(226, 232, 240);
      doc.roundedRect(marginX + 4, y + 7.5, barW, 2, 1, 1, 'F');
      if (ratio > 0) {
        doc.setFillColor(...statusRgb);
        doc.roundedRect(marginX + 4, y + 7.5, barW * ratio, 2, 1, 1, 'F');
      }

      y += 14;
    });

    // Questions table
    y += 4;
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('Récapitulatif des 10 questions', marginX, y);
    y += 4;

    const colX = {
      q: marginX + 3,
      notion: marginX + 16,
      user: marginX + 68,
      expected: marginX + 108,
      status: marginX + 150,
    };

    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.rect(marginX, y, contentWidth, 7.5, 'FD');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text('Q.', colX.q, y + 5.2);
    doc.text('Notion calculée', colX.notion, y + 5.2);
    doc.text('Votre réponse', colX.user, y + 5.2);
    doc.text('Réponse attendue', colX.expected, y + 5.2);
    doc.text('Résultat', colX.status, y + 5.2);
    y += 7.5;

    questions.forEach((q, idx) => {
      const ans = answers[idx];
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(marginX, y, contentWidth, 7.1, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(marginX, y + 7.1, marginX + contentWidth, y + 7.1);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(15, 23, 42);
      doc.text(`Q${idx + 1}`, colX.q, y + 5);

      doc.setFont('helvetica', 'normal');
      doc.text(toSafePdfText(q.targetAcronym), colX.notion, y + 5);
      doc.text(
        toSafePdfText(formatEvalVal(ans?.userAnswer, q.answerUnit)),
        colX.user,
        y + 5
      );
      doc.text(
        toSafePdfText(formatEvalVal(q.correctAnswer, q.answerUnit)),
        colX.expected,
        y + 5
      );

      doc.setFont('helvetica', 'bold');
      if (ans?.isCorrect) {
        doc.setTextColor(21, 128, 61);
        doc.text('Correct', colX.status, y + 5);
      } else {
        doc.setTextColor(220, 38, 38);
        doc.text('Incorrect', colX.status, y + 5);
      }
      y += 7.1;
    });

    // Subtle indicative grade at bottom of Page 1
    y += 5;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(marginX + contentWidth - 52, y, 52, 8.5, 2, 2, 'FD');
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('Note indicative :', marginX + contentWidth - 49, y + 5.7);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`${res.scoreOutOf20} / 20`, marginX + contentWidth - 4, y + 5.7, { align: 'right' });

    // Page 2+: Detailed Step-by-Step Correction
    doc.addPage();
    doc.setFillColor(29, 40, 146);
    doc.rect(0, 0, pageWidth, 20, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('CORRECTION DÉTAILLÉE DES 10 QUESTIONS', marginX, 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(
      toSafePdfText(`${res.studentName} - ${res.studentClass} - ${res.date}`),
      marginX,
      16.5
    );

    let cy = 27;
    questions.forEach((q, idx) => {
      const ans = answers[idx];
      const scenarioLines = doc.splitTextToSize(toSafePdfText(q.scenario), contentWidth - 8);
      const stepLines = q.explanationSteps.flatMap((step) =>
        doc.splitTextToSize(
          toSafePdfText(`Formule : ${step.formula}   |   Calcul : ${step.calc} = ${step.result}`),
          contentWidth - 8
        )
      );

      const cardHeight = 14 + scenarioLines.length * 4 + stepLines.length * 4.2 + 4;
      if (cy + cardHeight > 278) {
        doc.addPage();
        cy = 16;
      }

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(ans?.isCorrect ? 167 : 254, ans?.isCorrect ? 243 : 202, ans?.isCorrect ? 208 : 202);
      doc.roundedRect(marginX, cy, contentWidth, cardHeight, 2, 2, 'FD');

      // Card header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(15, 23, 42);
      doc.text(toSafePdfText(`Question ${idx + 1} - ${q.targetAcronym}`), marginX + 4, cy + 5.5);

      if (ans?.isCorrect) {
        doc.setTextColor(21, 128, 61);
        doc.text('Correct', marginX + contentWidth - 4, cy + 5.5, { align: 'right' });
      } else {
        doc.setTextColor(220, 38, 38);
        doc.text('Incorrect', marginX + contentWidth - 4, cy + 5.5, { align: 'right' });
      }

      // Scenario
      let lineY = cy + 10.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(scenarioLines, marginX + 4, lineY);
      lineY += scenarioLines.length * 4 + 1;

      // Student vs expected answer
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(ans?.isCorrect ? 21 : 220, ans?.isCorrect ? 128 : 38, ans?.isCorrect ? 61 : 38);
      doc.text(
        toSafePdfText(`Votre réponse : ${formatEvalVal(ans?.userAnswer, q.answerUnit)}`),
        marginX + 4,
        lineY
      );
      doc.setTextColor(15, 23, 42);
      doc.text(
        toSafePdfText(`Réponse attendue : ${formatEvalVal(q.correctAnswer, q.answerUnit)}`),
        marginX + 75,
        lineY
      );
      lineY += 5;

      // Explanation steps
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(stepLines, marginX + 4, lineY);

      cy += cardHeight + 3.5;
    });

    // Add consistent footer on all pages
    const pageCount = doc.getNumberOfPages();
    for (let p = 1; p <= pageCount; p++) {
      doc.setPage(p);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text(
        'Document généré depuis le module pédagogique La construction du prix de vente - F. AIGON',
        marginX,
        288
      );
      doc.text(`Page ${p} / ${pageCount}`, pageWidth - marginX, 288, { align: 'right' });
    }

    const slugName = res.studentName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    doc.save(`releve-competences-${slugName || 'evaluation'}.pdf`);
  };

  if (phase === 'setup') {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-1">
              <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">
                Évaluation des compétences de calculs du prix de vente
              </h2>
              <p className="text-xs md:text-sm text-slate-600">
                Vérifiez votre maîtrise des 5 étapes de calculs qui permettent la construction du prix de vente.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold shrink-0 self-start">
              <Lock size={14} className="text-amber-600" />
              <span>Attention formulaire d'aide verrouillé !</span>
            </div>
          </div>

          {/* Exam parameters summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Format de l'évaluation
              </span>
              <span className="font-extrabold text-slate-900 text-sm block">
                10 exercices de calculs mélangés.
              </span>
              <span className="text-slate-600 italic">
                2 questions par étape/compétence clé
              </span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Notation
              </span>
              <span className="font-extrabold text-[#5B35F5] text-sm block">
                Bilan détaillé par compétence
              </span>
              <span className="text-slate-600">(Note sur 20 indicative)</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Conditions
              </span>
              <span className="font-extrabold text-slate-900 text-sm block">
                Chronométrée · Sans indice
              </span>
              <span className="text-slate-600">Calculatrice autorisée</span>
            </div>
          </div>

          {/* Form to start */}
          <form onSubmit={handleStartEvaluation} className="space-y-5 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="eval-student-name"
                  className="text-xs font-extrabold text-teal-700 uppercase tracking-wider block"
                >
                  Nom et Prénom de l'élève *
                </label>
                <div className="relative flex items-center">
                  <User size={16} className="absolute left-3.5 text-teal-600" />
                  <input
                    id="eval-student-name"
                    type="text"
                    placeholder="Ex : Camille Martin"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-teal-500 bg-teal-50/70 text-sm font-bold text-teal-900 placeholder-teal-600/75 focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-200 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="eval-student-class"
                  className="text-xs font-bold text-slate-700 uppercase tracking-wider block"
                >
                  Classe / Formation
                </label>
                <select
                  id="eval-student-class"
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#5B35F5]"
                >
                  <option value="CAP EPC">CAP EPC</option>
                  <option value="2nd MRC">2nd MRC</option>
                  <option value="Bac Pro MCV">Bac Pro MCV</option>
                  <option value="Autre formation commerciale">Autre formation commerciale</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Niveau de l'évaluation
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDifficulty('easy')}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    difficulty === 'easy'
                      ? 'border-[#5B35F5] bg-indigo-50/60 ring-2 ring-[#5B35F5]/15'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="text-sm font-extrabold text-slate-900 block">
                    Niveau Simple
                  </span>
                  <span className="text-xs text-slate-600">
                    Avec uniquement des nombres entiers
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDifficulty('hard')}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    difficulty === 'hard'
                      ? 'border-[#5B35F5] bg-indigo-50/60 ring-2 ring-[#5B35F5]/15'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="text-sm font-extrabold text-slate-900 block">
                    Niveau Complexe
                  </span>
                  <span className="text-xs text-slate-600">
                    Avec des nombres entiers et décimaux
                  </span>
                </button>
              </div>
            </div>

            {setupError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-700 font-semibold">
                <AlertCircle size={15} />
                <span>{setupError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-[#5B35F5] hover:bg-[#4B28D8] text-white font-bold rounded-xl text-sm shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play size={16} className="fill-current" />
              <span>Démarrer l'évaluation (10 questions)</span>
            </button>
          </form>
        </div>

        {/* History table if previous evaluations exist */}
        {history.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                Historique de vos évaluations
              </h3>
              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Effacer</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                    <th className="py-2 pr-3 font-bold">Date</th>
                    <th className="py-2 px-3 font-bold">Élève</th>
                    <th className="py-2 px-3 font-bold">Classe</th>
                    <th className="py-2 px-3 font-bold">Durée</th>
                    <th className="py-2 pl-3 font-bold text-right">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3 text-slate-500 font-mono tabular-nums">
                        {item.date}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {item.studentName}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{item.studentClass}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-600 tabular-nums">
                        {formatDuration(item.durationSeconds)}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono font-extrabold text-[#5B35F5] tabular-nums">
                        {item.scoreOutOf20} / 20
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (phase === 'running' && questions.length > 0) {
    const q = questions[currentIndex];
    const exMeta = EXERCISES_METADATA.find((e) => e.id === q.exerciseId);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Exam Status Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="text-xs text-slate-600 flex items-center gap-2 flex-wrap">
            <strong className="text-slate-900">{studentName}</strong>
            <span aria-hidden="true">·</span>
            <span>{studentClass}</span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-amber-700 font-semibold">
              <Lock size={13} />
              <span>Aide verrouillée</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono font-bold text-slate-800 tabular-nums">
              <Clock size={14} className="text-[#5B35F5]" />
              {formatDuration(elapsedSeconds)}
            </span>
            <span className="font-mono font-extrabold text-[#5B35F5] tabular-nums">
              {currentIndex + 1} / {questions.length}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#5B35F5] transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-6 md:p-8 bg-slate-50 border-b border-slate-200 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B35F5] block">
              Compétence évaluée : {exMeta?.title}
            </span>
            <p className="text-sm md:text-base text-slate-700 leading-relaxed font-medium">
              {q.scenario}
            </p>
            <div className="mt-2 p-3.5 md:p-4 rounded-xl bg-indigo-50/80 border border-indigo-200 border-l-4 border-l-[#5B35F5]">
              <p className="text-base md:text-lg text-[#1D2892] font-extrabold leading-snug flex items-center gap-2 flex-wrap">
                <span>Consigne : Calculez {q.targetAcronym === 'MARGE' ? 'la' : 'le'}</span>
                <ColorAcronym acronym={q.targetAcronym} variant="compact" />
                <span>de cette transaction.</span>
              </p>
            </div>
          </div>

          <div className="p-6 bg-white grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-200">
            <div className="space-y-2">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">
                Données de l'énoncé
              </span>
              <div className="flex flex-col gap-2">
                {q.givenValues.map((v, idx) => (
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

            <div className="space-y-2">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">
                Grandeur demandée
              </span>
              <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200">
                <ColorAcronym acronym={q.targetAcronym} variant="badge" showLabel />
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmitQuestion} className="p-6 md:p-8 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="eval-answer-input"
                className="text-xs font-bold text-slate-600 uppercase tracking-wider block"
              >
                Votre réponse ({q.answerUnit || 'coefficient sans unité'})
              </label>
              <div className="relative flex items-center">
                <input
                  id="eval-answer-input"
                  type="text"
                  inputMode="decimal"
                  autoFocus
                  placeholder="Saisissez votre résultat (arrondi au centième)"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  className="w-full pl-4 pr-12 py-3.5 bg-white border-2 border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#5B35F5] focus:ring-2 focus:ring-indigo-100 tabular-nums"
                />
                {q.answerUnit && (
                  <span className="absolute right-4 font-mono font-extrabold text-slate-500 text-sm">
                    {q.answerUnit}
                  </span>
                )}
              </div>
            </div>

            {inputError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-700 font-semibold">
                <AlertCircle size={15} />
                <span>{inputError}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 py-3.5 bg-[#5B35F5] hover:bg-[#4B28D8] text-white font-bold rounded-xl text-xs md:text-sm shadow-xs transition-all cursor-pointer"
              >
                {currentIndex + 1 === questions.length
                  ? 'Terminer et obtenir ma note'
                  : 'Enregistrer et passer à la question suivante'}
              </button>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="px-4 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Results phase
  if (!latestResult) return null;
  const mention = getMention(latestResult.scoreOutOf20);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Summary Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-200 pb-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B35F5]">
              <Award size={15} />
              <span>Relevé de compétences · {latestResult.date}</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {latestResult.studentName}
            </h2>
            <p className="text-xs text-slate-600">
              {latestResult.studentClass} · Durée :{' '}
              <span className="font-mono font-bold tabular-nums">
                {formatDuration(latestResult.durationSeconds)}
              </span>{' '}
              · {latestResult.correctCount} / {latestResult.totalQuestions} bonnes réponses
            </p>
          </div>
        </div>

        {/* Mention Banner + 4-level color scale */}
        <div className="space-y-3">
          <div className={`p-4 rounded-xl border ${mention.classes}`}>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: mention.dotColor }}
                aria-hidden="true"
              />
              <h3 className={`font-extrabold text-sm ${mention.textClass}`}>{mention.label}</h3>
            </div>
            <p className="text-xs opacity-90">{mention.desc}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {EVAL_MASTERY_LEVELS.map((lvl) => {
              const isActive = lvl.key === mention.key;
              return (
                <div
                  key={lvl.key}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold text-center transition-all ${
                    isActive
                      ? lvl.pillActiveClasses
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  {lvl.label}
                </div>
              );
            })}
          </div>
        </div>

        {/* Competency Breakdown Grid */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900">
            Grille détaillée par compétence
          </h3>
          <div className="space-y-2.5">
            {latestResult.competencyBreakdown.map((comp) => {
              const ratio = comp.total > 0 ? (comp.correct / comp.total) * 100 : 0;
              const statusLabel =
                comp.correct === comp.total
                  ? 'Très bien maîtrisée'
                  : comp.correct > 0
                    ? 'Insuffisamment maîtrisée'
                    : 'Non maîtrisé';
              const statusColor =
                comp.correct === comp.total
                  ? 'text-emerald-700'
                  : comp.correct > 0
                    ? 'text-orange-600'
                    : 'text-red-600';
              const barColor =
                comp.correct === comp.total
                  ? 'bg-emerald-600'
                  : comp.correct > 0
                    ? 'bg-orange-500'
                    : 'bg-red-600';

              return (
                <div
                  key={comp.exerciseId}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-800">{comp.label}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`font-bold ${statusColor}`}>{statusLabel}</span>
                      <span className="font-mono font-extrabold text-slate-900 tabular-nums">
                        {comp.correct} / {comp.total}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor} transition-all duration-500`}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions + Subtle Indicative Grade at Bottom */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 no-print">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(buildCopyText(latestResult));
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="px-4 py-2.5 bg-[#5B35F5] hover:bg-[#4B28D8] text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? 'Bilan copié !' : 'Copier le bilan (Pronote / Email)'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadEvaluationPdf(latestResult)}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer"
            >
              <FileDown size={15} className="text-[#5B35F5]" />
              <span>Télécharger le relevé PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw size={15} />
              <span>Nouvelle évaluation</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 self-start sm:self-auto shrink-0">
            <span className="font-semibold">Note indicative :</span>
            <span className="font-mono font-extrabold text-slate-800 tabular-nums">
              {latestResult.scoreOutOf20} / 20
            </span>
          </div>
        </div>
      </div>

      {/* Detailed Answer Correction */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-extrabold text-slate-900">
          Correction détaillée des 10 questions
        </h3>

        <div className="space-y-3">
          {questions.map((q, idx) => {
            const ans = answers[idx];
            return (
              <div
                key={q.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-600">
                    Question {idx + 1} · {q.targetAcronym}
                  </span>
                  {ans?.isCorrect ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                      <CheckCircle2 size={14} /> Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-bold text-rose-700">
                      <XCircle size={14} /> Incorrect
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{q.scenario}</p>

                <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-lg border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-500 block">Votre réponse :</span>
                    <strong
                      className={`font-mono tabular-nums ${
                        ans?.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {ans?.userAnswer} {q.answerUnit}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Réponse attendue :</span>
                    <strong className="font-mono text-slate-900 tabular-nums">
                      {q.correctAnswer} {q.answerUnit}
                    </strong>
                  </div>
                </div>

                {q.explanationSteps.map((step, sIdx) => (
                  <div
                    key={sIdx}
                    className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs font-mono text-slate-700 tabular-nums flex items-center flex-wrap gap-1.5"
                  >
                    <FormulaDisplay formula={step.formula} />
                    <span>→</span>
                    <span>
                      {step.calc} = <strong className="text-slate-900">{step.result}</strong>
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
