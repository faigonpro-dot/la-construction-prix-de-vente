import React, { useState } from 'react';
import { motion } from 'motion/react';
import { jsPDF } from 'jspdf';
import {
  Award,
  RefreshCw,
  BarChart2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  FileDown,
  ArrowRight,
  User,
} from 'lucide-react';
import { QuizSession } from '../types';
import { EXERCISES_METADATA } from '../utils/generators';
import { ColorAcronym, FormulaDisplay } from './ColorAcronym';

interface TeacherReportProps {
  session: QuizSession;
  onRetry: () => void;
  onHome: () => void;
  onNextDifficulty?: () => void;
}

type MasteryLevelKey = 'non_maitrise' | 'insuffisant' | 'maitrise' | 'tres_bien';

interface MasteryLevelInfo {
  key: MasteryLevelKey;
  label: string;
  desc: string;
  cardClasses: string;
  textColorClass: string;
  pillActiveClasses: string;
  dotColor: string;
  pdfRgb: [number, number, number];
  pdfBgRgb: [number, number, number];
}

const MASTERY_LEVELS: MasteryLevelInfo[] = [
  {
    key: 'non_maitrise',
    label: 'Non maîtrisé',
    desc: 'Des difficultés importantes persistent. Relisez attentivement la fiche de cours correspondante puis reprenez la série au niveau Simple.',
    cardClasses: 'border-red-300 bg-red-50 text-red-800',
    textColorClass: 'text-red-600',
    pillActiveClasses: 'bg-red-600 text-white border-red-600',
    dotColor: '#DC2626',
    pdfRgb: [220, 38, 38],
    pdfBgRgb: [254, 242, 242],
  },
  {
    key: 'insuffisant',
    label: 'Insuffisamment maîtrisée',
    desc: 'Quelques bases sont présentes mais la compétence reste fragile. Entraînez-vous à nouveau en vérifiant chaque étape de calcul.',
    cardClasses: 'border-orange-300 bg-orange-50 text-orange-900',
    textColorClass: 'text-orange-600',
    pillActiveClasses: 'bg-orange-500 text-white border-orange-500',
    dotColor: '#EA580C',
    pdfRgb: [234, 88, 12],
    pdfBgRgb: [255, 247, 237],
  },
  {
    key: 'maitrise',
    label: 'Maîtrisée',
    desc: 'Les formules sont comprises et correctement appliquées. Poursuivez votre entraînement pour consolider votre pleine autonomie.',
    cardClasses: 'border-lime-400 bg-lime-50 text-lime-900',
    textColorClass: 'text-lime-600',
    pillActiveClasses: 'bg-lime-500 text-white border-lime-500',
    dotColor: '#65A30D',
    pdfRgb: [101, 163, 13],
    pdfBgRgb: [247, 254, 231],
  },
  {
    key: 'tres_bien',
    label: 'Très bien maîtrisée',
    desc: "Félicitations ! La compétence est parfaitement maîtrisée en totale autonomie, sans consulter le formulaire d'aide.",
    cardClasses: 'border-emerald-400 bg-emerald-50 text-emerald-900',
    textColorClass: 'text-emerald-700',
    pillActiveClasses: 'bg-emerald-600 text-white border-emerald-600',
    dotColor: '#15803D',
    pdfRgb: [21, 128, 61],
    pdfBgRgb: [236, 253, 245],
  },
];

const formatValueWithUnit = (val: number | null | undefined, unit: string): string => {
  if (val === null || val === undefined) return 'Vide';
  const formatted = Number.isInteger(val) ? String(val) : val.toFixed(2).replace('.', ',');
  return unit ? `${formatted} ${unit}` : formatted;
};

const toSafePdfText = (text: string): string =>
  text
    .replace(/€/g, 'EUR')
    .replace(/÷/g, '/')
    .replace(/×/g, 'x')
    .replace(/’/g, "'")
    .replace(/·/g, '-');

type OpType = 'addition' | 'soustraction' | 'multiplication' | 'division';

const OP_LABELS: Record<OpType, string> = {
  addition: 'additions',
  soustraction: 'soustractions',
  multiplication: 'multiplications',
  division: 'divisions',
};

const detectFormulaOperation = (formula: string): OpType => {
  if (formula.includes('÷')) return 'division';
  if (formula.includes('x') || formula.includes('×')) return 'multiplication';
  if (formula.includes('-')) return 'soustraction';
  return 'addition';
};

export const TeacherReport: React.FC<TeacherReportProps> = ({
  session,
  onRetry,
  onHome,
  onNextDifficulty,
}) => {
  const [studentName, setStudentName] = useState('');

  const meta = EXERCISES_METADATA.find((ex) => ex.id === session.exerciseId);
  const totalQuestions = session.questions.length;
  const correctCount = session.answers.reduce((acc, ans) => acc + (ans.isCorrect ? 1 : 0), 0);
  const percentage = Math.round((correctCount / totalQuestions) * 100);
  const helpCount = session.answers.filter((ans) => ans.helpUsed).length;

  let masteryKey: MasteryLevelKey = 'non_maitrise';
  if (percentage >= 80 && helpCount === 0) {
    masteryKey = 'tres_bien';
  } else if (percentage >= 60) {
    masteryKey = 'maitrise';
  } else if (percentage >= 40) {
    masteryKey = 'insuffisant';
  }
  const masteryInfo =
    MASTERY_LEVELS.find((lvl) => lvl.key === masteryKey) ?? MASTERY_LEVELS[0];

  const frenchDifficulty = {
    easy: 'Simple (Entiers)',
    medium: 'Intermédiaire (Décimaux)',
    hard: 'Difficile (Mixte)',
  }[session.difficulty];

  const failedItems = session.questions
    .map((q, idx) => ({ question: q, answer: session.answers[idx] }))
    .filter((item) => !item.answer?.isCorrect);

  let adviceText =
    'Aucune erreur ! Continuez ainsi en vérifiant toujours vos résultats.';
  if (failedItems.length === 0 && helpCount > 0) {
    adviceText =
      "Aucune erreur ! Refaites une série sans le formulaire d'aide pour valider l'autonomie.";
  } else if (failedItems.length > 0) {
    const failedOps = failedItems.map((item) =>
      detectFormulaOperation(item.question.explanationSteps[0]?.formula ?? '')
    );
    const uniqueOps: OpType[] = Array.from(new Set<OpType>(failedOps));

    if (uniqueOps.length === 1) {
      const opLabel = OP_LABELS[uniqueOps[0]];
      const count = failedItems.length;
      adviceText = `Attention aux ${opLabel} (${count} erreur${
        count > 1 ? 's' : ''
      }). Pensez à vérifier deux fois vos calculs à la calculatrice.`;
    } else {
      const opsSummary = uniqueOps.map((op) => OP_LABELS[op]).join(', ');
      adviceText = `Erreurs sur plusieurs formules (${opsSummary}). Attention aux opérations de base utilisées : vérifiez deux fois à la calculatrice.`;
    }
  }

  const todayFormatted = new Date().toLocaleDateString('fr-FR');

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const marginX = 16;
    const contentWidth = pageWidth - marginX * 2;

    // Header banner
    doc.setFillColor(29, 40, 146); // #1D2892
    doc.rect(0, 0, pageWidth, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text("BILAN D'ENTRAINEMENT - CONSTRUCTION DU PRIX DE VENTE", marginX, 14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text('Bac Pro MCV (Options A & B) / CAP EPC - Fiche de suivi élève', marginX, 22);

    // Student & module summary box
    let y = 42;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(marginX, y, contentWidth, 34, 3, 3, 'FD');

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Élève :', marginX + 5, y + 8);
    doc.setFont('helvetica', 'normal');
    doc.text(
      toSafePdfText(studentName.trim() || 'Non renseigné'),
      marginX + 22,
      y + 8
    );

    doc.setFont('helvetica', 'bold');
    doc.text('Date :', marginX + 115, y + 8);
    doc.setFont('helvetica', 'normal');
    doc.text(todayFormatted, marginX + 130, y + 8);

    doc.setFont('helvetica', 'bold');
    doc.text('Module :', marginX + 5, y + 16);
    doc.setFont('helvetica', 'normal');
    doc.text(
      toSafePdfText(meta?.title || `Exercice ${session.exerciseId}`),
      marginX + 22,
      y + 16
    );

    doc.setFont('helvetica', 'bold');
    doc.text('Difficulté :', marginX + 5, y + 24);
    doc.setFont('helvetica', 'normal');
    doc.text(toSafePdfText(frenchDifficulty), marginX + 26, y + 24);

    doc.setFont('helvetica', 'bold');
    doc.text('Score :', marginX + 115, y + 24);
    doc.setFont('helvetica', 'normal');
    doc.text(`${correctCount} / ${totalQuestions} (${percentage} %)`, marginX + 130, y + 24);

    doc.setFont('helvetica', 'bold');
    doc.text("Formulaire d'aide :", marginX + 5, y + 31);
    doc.setFont('helvetica', 'normal');
    doc.text(
      helpCount === 0
        ? 'Jamais utilisé (0)'
        : `Consulté ${helpCount} fois sur ${totalQuestions} questions`,
      marginX + 42,
      y + 31
    );

    // Mastery level box
    y += 42;
    const [r, g, b] = masteryInfo.pdfRgb;
    const [bgR, bgG, bgB] = masteryInfo.pdfBgRgb;
    doc.setFillColor(bgR, bgG, bgB);
    doc.setDrawColor(r, g, b);
    doc.roundedRect(marginX, y, contentWidth, 25, 3, 3, 'FD');

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text("RÉSULTAT DE L'EXERCICE - NIVEAU DE MAÎTRISE", marginX + 5, y + 7);

    doc.setTextColor(r, g, b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(toSafePdfText(masteryInfo.label), marginX + 5, y + 14);

    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    const wrappedDesc = doc.splitTextToSize(toSafePdfText(masteryInfo.desc), contentWidth - 10);
    doc.text(wrappedDesc, marginX + 5, y + 20);

    // Pedagogical advice box
    y += 29;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(marginX, y, contentWidth, 16, 3, 3, 'FD');
    doc.setTextColor(91, 53, 245);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('Conseils :', marginX + 5, y + 6);
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');
    const wrappedAdvice = doc.splitTextToSize(toSafePdfText(adviceText), contentWidth - 28);
    doc.text(wrappedAdvice, marginX + 24, y + 6);

    // Questions table
    y += 24;
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Détail des réponses', marginX, y);
    y += 5;

    // Table header
    const colX = {
      q: marginX + 3,
      notion: marginX + 18,
      user: marginX + 64,
      expected: marginX + 100,
      help: marginX + 135,
      status: marginX + 154,
    };

    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.rect(marginX, y, contentWidth, 9, 'FD');
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text('Q.', colX.q, y + 6);
    doc.text('Notion calculée', colX.notion, y + 6);
    doc.text('Votre saisie', colX.user, y + 6);
    doc.text('Attendu', colX.expected, y + 6);
    doc.text('Aide', colX.help, y + 6);
    doc.text('Résultat', colX.status, y + 6);
    y += 9;

    // Table rows
    session.questions.forEach((q, idx) => {
      const userAns = session.answers[idx];
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(marginX, y, contentWidth, 9, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(marginX, y + 9, marginX + contentWidth, y + 9);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(`Q${idx + 1}`, colX.q, y + 6);

      doc.setFont('helvetica', 'normal');
      doc.text(toSafePdfText(q.targetAcronym), colX.notion, y + 6);
      doc.text(
        toSafePdfText(formatValueWithUnit(userAns.userAnswer, q.answerUnit)),
        colX.user,
        y + 6
      );
      doc.text(
        toSafePdfText(formatValueWithUnit(q.correctAnswer, q.answerUnit)),
        colX.expected,
        y + 6
      );
      doc.text(userAns.helpUsed ? 'Oui' : 'Non', colX.help, y + 6);

      doc.setFont('helvetica', 'bold');
      if (userAns.isCorrect) {
        doc.setTextColor(21, 128, 61);
        doc.text('Réussie', colX.status, y + 6);
      } else {
        doc.setTextColor(220, 38, 38);
        doc.text('Échouée', colX.status, y + 6);
      }

      y += 9;
    });

    // Footer
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      'Document généré depuis le module pédagogique La construction du prix de vente - F. AIGON',
      marginX,
      282
    );

    const slugName = studentName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const fileName = slugName
      ? `bilan-exercice-${session.exerciseId}-${slugName}.pdf`
      : `bilan-exercice-${session.exerciseId}-${session.difficulty}.pdf`;

    doc.save(fileName);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      id="teacher-report-container"
      className="max-w-3xl mx-auto space-y-6"
    >
      {/* Title block */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 text-[#5B35F5] text-xs font-bold uppercase tracking-wider">
          <Award size={15} />
          <span>Série d'entraînement terminée</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
          Bilan de fin d'exercice
        </h2>
        <p className="text-slate-600 max-w-lg mx-auto text-sm leading-relaxed">
          Récapitulatif de votre performance à conserver ou transmettre à votre enseignant.
        </p>
      </div>

      {/* Main Score & Mastery Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-col items-center justify-center text-center shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
            Score global
          </span>
          <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="54"
                className="stroke-slate-200"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r="54"
                className="stroke-[#5B35F5] transition-all duration-700"
                strokeWidth="10"
                strokeDasharray={2 * Math.PI * 54}
                strokeDashoffset={2 * Math.PI * 54 * (1 - percentage / 100)}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                {correctCount}/{totalQuestions}
              </span>
              <span className="text-xs font-mono font-bold text-slate-500 tabular-nums">
                {percentage}%
              </span>
            </div>
          </div>
          <span className="text-xs text-slate-500 mt-4">
            Niveau : <strong className="text-slate-800">{frenchDifficulty}</strong>
          </span>
        </div>

        <div className="md:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 flex flex-col justify-between shadow-xs space-y-4">
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Résultat de l'exercice
            </span>

            <div className={`p-4 rounded-xl border ${masteryInfo.cardClasses}`}>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: masteryInfo.dotColor }}
                  aria-hidden="true"
                />
                <h3 className={`font-extrabold text-base ${masteryInfo.textColorClass}`}>
                  {masteryInfo.label}
                </h3>
              </div>
              <p className="text-xs leading-relaxed opacity-90">{masteryInfo.desc}</p>
            </div>

            {/* 4-level competency mastery color scale */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {MASTERY_LEVELS.map((lvl) => {
                const isActive = lvl.key === masteryKey;
                return (
                  <div
                    key={lvl.key}
                    className={`px-2 py-1.5 rounded-lg border text-[10px] font-bold text-center transition-all ${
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-200 pt-4 text-xs">
            <div className="space-y-1 sm:col-span-1">
              <span className="text-slate-500 block font-medium">Formulaire d'aide :</span>
              <span className="font-extrabold flex items-center gap-1.5 text-slate-800">
                <HelpCircle size={15} className="text-[#5B35F5]" />
                {helpCount === 0 ? (
                  <span className="text-emerald-700">Jamais utilisé (0)</span>
                ) : (
                  <span className="text-amber-700">Consulté {helpCount} fois</span>
                )}
              </span>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <span className="text-slate-800 block font-extrabold">Conseils :</span>
              <p className="text-slate-700 font-medium leading-relaxed">{adviceText}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Formatted Report Preview + PDF Download */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-extrabold text-slate-900 text-base">
              Transmettre ce bilan à votre enseignant
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed max-w-lg">
              Téléchargez le rapport propre au format PDF pour le déposer sur Pronote, Moodle ou l'envoyer par messagerie.
            </p>
          </div>
          <button
            id="download-teacher-report-pdf-btn"
            type="button"
            onClick={handleDownloadPdf}
            className="px-4 py-2.5 bg-[#5B35F5] hover:bg-[#4B28D8] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap shadow-xs"
          >
            <FileDown size={15} />
            <span>Télécharger le rapport (PDF)</span>
          </button>
        </div>

        {/* Optional Student Name for PDF */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3">
          <label
            htmlFor="report-student-name"
            className="text-xs font-bold text-slate-700 flex items-center gap-1.5 shrink-0"
          >
            <User size={14} className="text-[#5B35F5]" />
            <span>Nom et prénom sur le PDF :</span>
          </label>
          <input
            id="report-student-name"
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Ex : Camille Martin (facultatif)"
            className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#5B35F5]"
          />
        </div>

        {/* Clean Formatted Summary + Results Table */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 block">Module</span>
              <span className="font-bold text-slate-900">
                {meta?.title || `Exercice ${session.exerciseId}`}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 block">Difficulté</span>
              <span className="font-bold text-slate-900">{frenchDifficulty}</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 block">Date</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {todayFormatted}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 block">Maîtrise</span>
              <span className={`font-extrabold ${masteryInfo.textColorClass}`}>
                {masteryInfo.label}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-white border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3 font-bold">Question</th>
                  <th className="py-2.5 px-3 font-bold">Notion calculée</th>
                  <th className="py-2.5 px-3 font-bold">Votre saisie</th>
                  <th className="py-2.5 px-3 font-bold">Réponse attendue</th>
                  <th className="py-2.5 px-3 font-bold">Aide</th>
                  <th className="py-2.5 px-3 font-bold text-right">Résultat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {session.questions.map((q, idx) => {
                  const userAns = session.answers[idx];
                  return (
                    <tr key={q.id} className="hover:bg-slate-50/60">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                        Q{idx + 1}
                      </td>
                      <td className="py-2.5 px-3">
                        <ColorAcronym acronym={q.targetAcronym} variant="compact" />
                      </td>
                      <td
                        className={`py-2.5 px-3 font-mono font-bold tabular-nums ${
                          userAns.isCorrect ? 'text-slate-800' : 'text-red-600'
                        }`}
                      >
                        {formatValueWithUnit(userAns.userAnswer, q.answerUnit)}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900 tabular-nums">
                        {formatValueWithUnit(q.correctAnswer, q.answerUnit)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 font-medium">
                        {userAns.helpUsed ? 'Oui' : 'Non'}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {userAns.isCorrect ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                            <CheckCircle2 size={13} /> Réussie
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-bold text-red-600">
                            <XCircle size={13} /> Échouée
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detailed Question Review List */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-extrabold text-slate-900 text-base">
          Correction détaillée question par question
        </h3>
        <div className="space-y-3.5">
          {session.questions.map((q, idx) => {
            const userAnsVal = session.answers[idx];
            return (
              <div
                key={q.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs text-slate-500 font-bold font-mono">
                    Question {idx + 1} · {q.targetAcronym}
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    {userAnsVal.helpUsed && (
                      <span className="text-[#5B35F5] font-semibold">Aide consultée ·</span>
                    )}
                    {userAnsVal.isCorrect ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                        <CheckCircle2 size={14} /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-bold text-rose-700">
                        <XCircle size={14} /> Incorrect
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {q.scenario}
                </p>

                <div className="flex gap-2 flex-wrap">
                  {q.givenValues.map((v, vidx) => (
                    <div
                      key={vidx}
                      className="inline-flex items-center gap-1.5 text-xs bg-white border border-slate-200 px-2.5 py-1 rounded-md"
                    >
                      <ColorAcronym acronym={v.acronym} variant="compact" />
                      <span className="font-mono font-bold text-slate-800 tabular-nums">
                        {v.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4 bg-white p-3 rounded-lg border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-500 block mb-0.5 font-medium">
                      Votre réponse :
                    </span>
                    <span
                      className={`font-mono font-extrabold tabular-nums ${
                        userAnsVal.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {formatValueWithUnit(userAnsVal.userAnswer, q.answerUnit)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-0.5 font-medium">
                      Réponse correcte :
                    </span>
                    <span className="font-mono font-extrabold text-slate-900 tabular-nums">
                      {formatValueWithUnit(q.correctAnswer, q.answerUnit)}
                    </span>
                  </div>
                </div>

                <div className="pt-1">
                  {q.explanationSteps.map((step, sidx) => (
                    <div
                      key={sidx}
                      className="font-mono text-xs text-slate-700 bg-white border border-slate-200 p-3 rounded-lg"
                    >
                      <div className="font-sans font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
                        <span>Formule :</span>
                        <FormulaDisplay formula={step.formula} />
                      </div>
                      <div className="mt-1 tabular-nums">
                        Calcul : {step.calc} ={' '}
                        <strong className="text-slate-900">{step.result}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          id="retry-same-ex-btn"
          type="button"
          onClick={onRetry}
          className="flex-1 px-5 py-3.5 bg-[#5B35F5] hover:bg-[#4B28D8] text-white font-bold rounded-xl text-xs md:text-sm shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw size={16} />
          <span>Refaire cette série</span>
        </button>

        {onNextDifficulty && percentage >= 80 && (
          <button
            id="next-difficulty-btn"
            type="button"
            onClick={onNextDifficulty}
            className="flex-1 px-5 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs md:text-sm shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Difficulté supérieure</span>
            <ArrowRight size={16} />
          </button>
        )}

        <button
          id="back-to-home-btn"
          type="button"
          onClick={onHome}
          className="px-5 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs md:text-sm transition-all flex items-center justify-center gap-2 border border-slate-200 cursor-pointer"
        >
          <BarChart2 size={16} />
          <span>Liste des exercices</span>
        </button>
      </div>
    </motion.div>
  );
};
