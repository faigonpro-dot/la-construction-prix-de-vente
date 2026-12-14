import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, AlertTriangle, Lightbulb } from 'lucide-react';
import { ExerciseId } from '../types';
import { ColorAcronym } from './ColorAcronym';

interface FormulaHelpProps {
  isOpen: boolean;
  onClose: () => void;
  activeExerciseId: ExerciseId;
}

export const FormulaHelp: React.FC<FormulaHelpProps> = ({
  isOpen,
  onClose,
  activeExerciseId,
}) => {
  const [selectedTab, setSelectedTab] = useState<ExerciseId>(activeExerciseId);

  if (!isOpen) return null;

  const exercises = [
    {
      id: 1 as ExerciseId,
      name: "1. PA HT ➔ PV HT",
      desc: "Construction de base de la marge brute.",
      formulas: [
        {
          target: "PV HT" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PA HT" variant="compact" />
              <span>+</span>
              <ColorAcronym acronym="MARGE" variant="compact" />
            </div>
          ),
          text: "Pour fixer le prix de vente conseillé, on ajoute la marge commerciale au coût d'achat.",
        },
        {
          target: "PA HT" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PA HT" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>-</span>
              <ColorAcronym acronym="MARGE" variant="compact" />
            </div>
          ),
          text: "Pour retrouver le coût d'achat maximum toléré, on soustrait la marge du prix de vente.",
        },
        {
          target: "MARGE" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="MARGE" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>-</span>
              <ColorAcronym acronym="PA HT" variant="compact" />
            </div>
          ),
          text: "La marge brute est l'écart monétaire entre le prix de vente HT et le coût d'achat HT.",
        },
      ],
    },
    {
      id: 2 as ExerciseId,
      name: "2. PV HT ➔ PV TTC",
      desc: "Application de la TVA française.",
      formulas: [
        {
          target: "TVA Montant" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="TVA Montant" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>x</span>
              <ColorAcronym acronym="Taux TVA" variant="compact" />
              <span className="text-xs text-slate-400 font-mono">(ex: 20% = 0,20)</span>
            </div>
          ),
          text: "Le montant de la taxe se calcule sur la base hors taxe du produit.",
        },
        {
          target: "PV TTC" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PV TTC" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>+</span>
              <ColorAcronym acronym="TVA Montant" variant="compact" />
            </div>
          ),
          text: "Le prix public payé en caisse est l'addition du prix de vente HT et du montant de la taxe.",
        },
        {
          target: "PV HT" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PV TTC" variant="compact" />
              <span>-</span>
              <ColorAcronym acronym="TVA Montant" variant="compact" />
            </div>
          ),
          text: "Le chiffre d'affaires conservé par l'entreprise exclut la TVA.",
        },
        {
          target: "PV TTC" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PV TTC" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>x (1 +</span>
              <ColorAcronym acronym="Taux TVA" variant="compact" />
              <span>)</span>
            </div>
          ),
          text: "Passage direct direct PV HT vers PV TTC (ex: multiplier par 1,20 pour un taux de TVA de 20%).",
        },
        {
          target: "PV HT" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PV TTC" variant="compact" />
              <span>÷ (1 +</span>
              <ColorAcronym acronym="Taux TVA" variant="compact" />
              <span>)</span>
            </div>
          ),
          text: "Opération de 'calcul inverse' pour retrouver la valeur HT nette à partir du prix TTC d'étalage.",
        },
      ],
    },
    {
      id: 3 as ExerciseId,
      name: "3. Coefficient (CM)",
      desc: "Raccourcis indispensables d'étiquetage.",
      formulas: [
        {
          target: "CM" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="CM" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PV TTC" variant="compact" />
              <span>÷</span>
              <ColorAcronym acronym="PA HT" variant="compact" />
            </div>
          ),
          text: "Rapport global permettant de passer directement du coût d'achat HT au prix de vente TTC final.",
        },
        {
          target: "PV TTC" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PV TTC" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PA HT" variant="compact" />
              <span>x</span>
              <ColorAcronym acronym="CM" variant="compact" />
            </div>
          ),
          text: "Pratique en magasin : on applique le coefficient sur le prix d'achat pour obtenir immédiatement le prix TTC étiqueté.",
        },
        {
          target: "PA HT" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PA HT" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PV TTC" variant="compact" />
              <span>÷</span>
              <ColorAcronym acronym="CM" variant="compact" />
            </div>
          ),
          text: "Retrouver le prix d'achat maximum nécessaire si l'on vise un prix de vente TTC de marché.",
        },
      ],
    },
    {
      id: 4 as ExerciseId,
      name: "4. Taux de Marge",
      desc: "Gains calculés sur le coût d'achat (PA HT).",
      formulas: [
        {
          target: "Taux de Marge" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="Taux de Marge" variant="compact" />
              <span>= (</span>
              <ColorAcronym acronym="MARGE" variant="compact" />
              <span>÷</span>
              <ColorAcronym acronym="PA HT" variant="compact" />
              <span>) x 100</span>
            </div>
          ),
          text: "Mesure le pourcentage de gain commercial réalisé sur le prix d'achat.",
        },
        {
          target: "MARGE" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="MARGE" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PA HT" variant="compact" />
              <span>x</span>
              <ColorAcronym acronym="Taux de Marge" variant="compact" />
            </div>
          ),
          text: "Calcul de la marge à appliquer à partir d'un taux de marge imposé par l'acheteur.",
        },
        {
          target: "PA HT" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PA HT" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="MARGE" variant="compact" />
              <span>÷</span>
              <ColorAcronym acronym="Taux de Marge" variant="compact" />
            </div>
          ),
          text: "Déterminer le prix d'achat requis pour assurer une marge stable selon le taux.",
        },
        {
          target: "PA HT" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PA HT" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>÷ (1 +</span>
              <ColorAcronym acronym="Taux de Marge" variant="compact" />
              <span>)</span>
            </div>
          ),
          text: "Calculer son prix d'achat limite à partir d'un prix de vente hors taxe programmé.",
        },
      ],
    },
    {
      id: 5 as ExerciseId,
      name: "5. Taux de Marque",
      desc: "Gains mesurés sur le prix de vente (PV HT).",
      formulas: [
        {
          target: "Taux de Marque" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="Taux de Marque" variant="compact" />
              <span>= (</span>
              <ColorAcronym acronym="MARGE" variant="compact" />
              <span>÷</span>
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>) x 100</span>
            </div>
          ),
          text: "Mesure la part de marge brute présente dans le chiffre d'affaires hors taxe généré.",
        },
        {
          target: "MARGE" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="MARGE" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>x</span>
              <ColorAcronym acronym="Taux de Marque" variant="compact" />
            </div>
          ),
          text: "Extraire le gain brut directement de la vente HT effective.",
        },
        {
          target: "PV HT" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="MARGE" variant="compact" />
              <span>÷</span>
              <ColorAcronym acronym="Taux de Marque" variant="compact" />
            </div>
          ),
          text: "Calcul de rentabilité pour définir le PV HT cible selon le gain souhaité.",
        },
        {
          target: "PV HT" as const,
          equation: (
            <div className="flex items-center gap-1.5 flex-wrap">
              <ColorAcronym acronym="PV HT" variant="compact" />
              <span>=</span>
              <ColorAcronym acronym="PA HT" variant="compact" />
              <span>÷ (1 -</span>
              <ColorAcronym acronym="Taux de Marque" variant="compact" />
              <span>)</span>
            </div>
          ),
          text: "La formule de référence des commerçants pour établir directement leur PV HT à partir d'un coût d'achat HT imposé.",
        },
      ],
    },
  ];

  const currentTabInfo = exercises.find((ex) => ex.id === selectedTab);

  return (
    <div
      id="formula-help-overlay"
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        id="formula-help-modal"
        className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden border border-slate-200"
      >
        {/* Header */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 rounded-lg text-[#5B35F5]">
              <BookOpen size={20} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900">
                Formulaire Officiel d'Examen
              </h3>
              <p className="text-xs text-slate-500">
                Retrouvez les formules clés pour résoudre vos exercices
              </p>
            </div>
          </div>
          <button
            id="close-formula-help-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Warning Badge inside help */}
        <div className="bg-amber-50/70 border-b border-amber-200 px-6 py-2.5 flex items-center gap-2 text-xs text-amber-900">
          <AlertTriangle size={15} className="shrink-0 text-amber-600" />
          <span>
            <strong>Note de progression :</strong> L'utilisation de ce formulaire sera consignée dans le bilan final.
          </span>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 p-1.5 gap-1">
          {exercises.map((ex) => {
            const isCurrentEx = ex.id === activeExerciseId;
            const isTabActive = ex.id === selectedTab;
            return (
              <button
                key={ex.id}
                id={`tab-btn-${ex.id}`}
                type="button"
                onClick={() => setSelectedTab(ex.id)}
                className={`flex-1 min-w-[90px] py-2 px-1 text-center rounded-lg text-xs font-semibold select-none transition-all duration-200 cursor-pointer ${
                  isTabActive
                    ? 'bg-[#5B35F5] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                } ${isCurrentEx && !isTabActive ? 'ring-2 ring-inset ring-indigo-200' : ''}`}
              >
                Ex {ex.id}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-6 max-h-[380px] overflow-y-auto space-y-4">
          {currentTabInfo && (
            <div>
              <div className="mb-4">
                <span className="text-xs uppercase tracking-wider font-bold text-[#5B35F5] block mb-0.5">
                  Fiche Technique
                </span>
                <h4 className="font-extrabold text-base text-slate-800">
                  {currentTabInfo.name}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {currentTabInfo.desc}
                </p>
                {currentTabInfo.id === 1 && (
                  <p className="text-[11px] text-slate-700 bg-sky-50 border border-[#46B0FD] rounded-lg px-3 py-2 mt-2 leading-relaxed">
                    <strong className="text-[#46B0FD]">Précision :</strong> Selon les exercices,{' '}
                    <ColorAcronym acronym="PA HT" variant="compact" /> peut désigner le{' '}
                    <strong>prix d'achat HT</strong> (facture fournisseur), le{' '}
                    <strong>coût d'achat HT</strong> (+ frais de transport/livraison) ou le{' '}
                    <strong>coût de revient HT</strong> (+ charges de distribution et fonctionnement).
                  </p>
                )}
              </div>

              <div className="space-y-3.5">
                {currentTabInfo.formulas.map((frm, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono tracking-wider text-slate-500 uppercase font-bold">
                        Calcul de : {frm.target}
                      </span>
                      <span className="text-[11px] text-[#5B35F5] font-semibold">
                        Formule {idx + 1}
                      </span>
                    </div>

                    <div className="py-2.5 px-3 bg-white rounded-lg border border-slate-200 font-mono font-bold text-slate-900 text-xs md:text-sm">
                      {frm.equation}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed pl-1 flex gap-1.5 items-start">
                      <Lightbulb size={13} className="text-amber-500 shrink-0 mt-0.5" />
                      <span>{frm.text}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
          <span>Conseil : Préparez vos calculs sur brouillon</span>
          <button
            id="close-formula-bottom-btn"
            type="button"
            onClick={onClose}
            className="font-bold text-[#5B35F5] hover:text-[#4B28D8] cursor-pointer"
          >
            Fermer l'aide
          </button>
        </div>
      </motion.div>
    </div>
  );
};
