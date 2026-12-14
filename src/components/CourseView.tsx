import React, { useState } from 'react';
import {
  AlertTriangle,
  Percent,
  Layers,
  Info,
} from 'lucide-react';
import { AcronymType } from '../types';
import { acronymMetadata, ColorAcronym, FormulaDisplay } from './ColorAcronym';
import handshakeImg from '../assets/images/commercial_handshake_briefcase_1797066908024.jpg';

type ConceptId =
  | 'pa_ht'
  | 'marge'
  | 'pv_ht'
  | 'tva'
  | 'pv_ttc'
  | 'cm'
  | 'taux_marge'
  | 'taux_marque';

const Term: React.FC<{ acronym: AcronymType; children: React.ReactNode }> = ({
  acronym,
  children,
}) => {
  const needsShadow = acronym === 'PV TTC' || acronym === 'Taux de Marque';
  return (
    <span
      style={{
        color: acronymMetadata[acronym].ink,
        textShadow: needsShadow ? '0 0 1px rgba(15, 23, 42, 0.4)' : undefined,
      }}
      className="font-extrabold"
    >
      {children}
    </span>
  );
};

interface ConceptDetail {
  id: ConceptId;
  acronym: AcronymType;
  shortLabel: string;
  title: string;
  subtitle: string;
  definition: React.ReactNode;
  costNuances?: {
    term: string;
    desc: string;
  }[];
  formulas: string[];
  example: {
    context: React.ReactNode;
    calc: React.ReactNode;
    result: React.ReactNode;
  };
  examTip: React.ReactNode;
}

const CONCEPTS: Record<ConceptId, ConceptDetail> = {
  pa_ht: {
    id: 'pa_ht',
    acronym: 'PA HT',
    shortLabel: 'PA HT',
    title: "Prix d'Achat Hors Taxes (PA HT)",
    subtitle: "Le coût d'acquisition (ou coût d'achat / coût de revient selon les cas)",
    definition: (
      <>
        C'est le montant de départ sur lequel s'appuie la construction du prix de vente avant
        l'ajout de la <Term acronym="MARGE">marge commerciale</Term> et de la{' '}
        <Term acronym="TVA Montant">TVA</Term>. Selon le sujet d'examen, cet élément de départ
        peut être abordé sous trois notions complémentaires :
      </>
    ),
    costNuances: [
      {
        term: "Prix d'achat HT",
        desc: 'Uniquement le montant facturé par le fournisseur pour la marchandise.',
      },
      {
        term: "Coût d'achat HT",
        desc: "Prix d'achat HT auquel on ajoute les frais directs liés à l'acquisition (transport, livraison, assurance).",
      },
      {
        term: 'Coût de revient HT',
        desc: "Tout ce qu'a coûté le produit jusqu'à sa vente : le coût d'achat HT plus les charges de distribution, de stockage et de fonctionnement liées à sa mise sur le marché.",
      },
    ],
    formulas: [
      'PA HT = PV HT - MARGE',
      'PA HT = PV TTC ÷ CM',
      'PA HT = PV HT ÷ (1 + Taux de Marge)',
    ],
    example: {
      context: (
        <>
          Un article est vendu <Term acronym="PV HT">35,00 € HT</Term> avec une marge commerciale
          de <Term acronym="MARGE">15,00 €</Term>.
        </>
      ),
      calc: (
        <>
          <Term acronym="PV HT">35,00 €</Term> - <Term acronym="MARGE">15,00 €</Term>
        </>
      ),
      result: <Term acronym="PA HT">20,00 € HT</Term>,
    },
    examTip: (
      <>
        Ne confondez jamais le <Term acronym="PA HT">PA HT</Term> et le{' '}
        <Term acronym="PV HT">PV HT</Term> : toutes les factures fournisseurs professionnelles
        servent de base HT. Vérifiez aussi si l'énoncé donne un prix d'achat, un coût d'achat ou un
        coût de revient.
      </>
    ),
  },
  marge: {
    id: 'marge',
    acronym: 'MARGE',
    shortLabel: 'MARGE',
    title: 'Marge Commerciale Brute',
    subtitle: 'Le gain ou profit réalisé par le point de vente',
    definition: (
      <>
        La <Term acronym="MARGE">marge</Term> commerciale (ou{' '}
        <Term acronym="MARGE">marge brute</Term>) est la différence entre le{' '}
        <Term acronym="PV HT">Prix de Vente HT</Term> et le{' '}
        <Term acronym="PA HT">Prix d'Achat HT</Term>. Elle sert à couvrir les frais de
        fonctionnement du magasin (loyer, salaires, électricité) et à dégager un bénéfice en fin
        d'année.
      </>
    ),
    formulas: [
      'MARGE = PV HT - PA HT',
      'MARGE = PA HT × Taux de Marge',
      'MARGE = PV HT × Taux de Marque',
    ],
    example: {
      context: (
        <>
          Une paire de baskets achetée <Term acronym="PA HT">20,00 € HT</Term> est revendue{' '}
          <Term acronym="PV HT">35,00 € HT</Term>.
        </>
      ),
      calc: (
        <>
          <Term acronym="PV HT">35,00 €</Term> - <Term acronym="PA HT">20,00 €</Term>
        </>
      ),
      result: <Term acronym="MARGE">15,00 € de marge</Term>,
    },
    examTip: (
      <>
        La <Term acronym="MARGE">marge</Term> se calcule toujours sur des montants Hors Taxes (HT).
        Ne soustrayez jamais le <Term acronym="PA HT">PA HT</Term> directement du{' '}
        <Term acronym="PV TTC">PV TTC</Term> !
      </>
    ),
  },
  pv_ht: {
    id: 'pv_ht',
    acronym: 'PV HT',
    shortLabel: 'PV HT',
    title: 'Prix de Vente Hors Taxes (PV HT)',
    subtitle: "Le Prix de Vente souhaité par le magasin avant d'ajouter la taxe.",
    definition: (
      <>
        C'est le <Term acronym="PV HT">prix de vente du commerçant</Term> avant l'ajout de la{' '}
        <Term acronym="TVA Montant">TVA</Term> imposée et collectée pour l'État. Il correspond à la
        somme du <Term acronym="PA HT">Prix d'Achat HT</Term> et de la{' '}
        <Term acronym="MARGE">Marge Commerciale</Term>.
      </>
    ),
    formulas: [
      'PV HT = PA HT + MARGE',
      'PV HT = PV TTC ÷ (1 + Taux TVA)',
      'PV HT = PA HT ÷ (1 - Taux de Marque)',
    ],
    example: {
      context: (
        <>
          Prix d'achat de <Term acronym="PA HT">20,00 € HT</Term> + Marge commerciale de{' '}
          <Term acronym="MARGE">15,00 €</Term>.
        </>
      ),
      calc: (
        <>
          <Term acronym="PA HT">20,00 €</Term> + <Term acronym="MARGE">15,00 €</Term>
        </>
      ),
      result: <Term acronym="PV HT">35,00 € HT</Term>,
    },
    examTip: (
      <>
        Pour passer d'un <Term acronym="PV TTC">PV TTC</Term> à un{' '}
        <Term acronym="PV HT">PV HT</Term>, on divise toujours par (1 +{' '}
        <Term acronym="Taux TVA">Taux TVA</Term>) et on ne soustrait jamais directement le
        pourcentage de <Term acronym="TVA Montant">TVA</Term>.
      </>
    ),
  },
  tva: {
    id: 'tva',
    acronym: 'TVA Montant',
    shortLabel: 'TVA',
    title: 'Taxe sur la Valeur Ajoutée (TVA)',
    subtitle: "La taxe imposée par l'État (collectée par le magasin)",
    definition: (
      <>
        La <Term acronym="TVA Montant">TVA</Term> s'ajoute au{' '}
        <Term acronym="PV HT">Prix de Vente Hors Taxes (PV HT)</Term>. Le magasin l'ajoute au{' '}
        <Term acronym="PV HT">PV HT</Term> et la fait payer au client final. Le magasin collecte la{' '}
        <Term acronym="TVA Montant">TVA</Term> lors de la vente, puis la reverse au Trésor Public
        (l’État). Le magasin ne gagne pas d’argent sur la <Term acronym="TVA Montant">TVA</Term>,
        elle n’augmente pas la <Term acronym="MARGE">marge</Term> du magasin.
      </>
    ),
    formulas: [
      'Montant TVA = PV HT × Taux TVA',
      'Montant TVA = PV TTC - PV HT',
      'PV TTC = PV HT × (1 + Taux TVA)',
    ],
    example: {
      context: (
        <>
          Produit vendu <Term acronym="PV HT">35,00 € HT</Term> soumis au taux normal de{' '}
          <Term acronym="Taux TVA">TVA de 20 %</Term>.
        </>
      ),
      calc: (
        <>
          <Term acronym="PV HT">35,00 €</Term> × <Term acronym="Taux TVA">0,20</Term>
        </>
      ),
      result: <Term acronym="TVA Montant">7,00 € de TVA</Term>,
    },
    examTip:
      'Connaissez par cœur les 4 taux français : 20 % (normal), 10 % (intermédiaire), 5,5 % (réduit) et 2,1 % (particulier).',
  },
  pv_ttc: {
    id: 'pv_ttc',
    acronym: 'PV TTC',
    shortLabel: 'PV TTC',
    title: 'Prix de Vente Toutes Taxes Comprises (PV TTC)',
    subtitle: 'Le prix affiché en rayon et payé par le client final (le consommateur).',
    definition: (
      <>
        C'est le <Term acronym="PV TTC">prix final étiqueté</Term> en magasin et réglé en caisse par
        le client. Il regroupe le <Term acronym="PA HT">prix d'achat</Term>, la{' '}
        <Term acronym="MARGE">marge commerciale</Term> et le{' '}
        <Term acronym="TVA Montant">montant de la TVA</Term>.
      </>
    ),
    formulas: [
      'PV TTC = PV HT + Montant TVA',
      'PV TTC = PV HT × (1 + Taux TVA)',
      'PV TTC = PA HT × CM',
    ],
    example: {
      context: (
        <>
          <Term acronym="PV HT">PV HT de 35,00 €</Term> avec une{' '}
          <Term acronym="Taux TVA">TVA à 20 %</Term> (soit × 1,20).
        </>
      ),
      calc: (
        <>
          <Term acronym="PV HT">35,00 €</Term> × <Term acronym="Taux TVA">1,20</Term>
        </>
      ),
      result: <Term acronym="PV TTC">42,00 € TTC</Term>,
    },
    examTip: (
      <>
        En point de vente, les prix affichés pour les particuliers doivent légalement être exprimés
        en <Term acronym="PV TTC">TTC</Term> et en euros.
      </>
    ),
  },
  cm: {
    id: 'cm',
    acronym: 'CM',
    shortLabel: 'CM',
    title: 'Coefficient Multiplicateur (CM)',
    subtitle:
      'L’outil commercial qui permet de passer directement du PA HT au PV TTC et vice versa.',
    definition: (
      <>
        Très utilisé en magasin lors de la réception des marchandises, le{' '}
        <Term acronym="CM">Coefficient Multiplicateur</Term> est un outil permettant de calculer
        directement le <Term acronym="PV TTC">Prix de Vente TTC</Term> à partir du{' '}
        <Term acronym="PA HT">Prix d'Achat HT</Term> en une seule multiplication. Il permet de
        gagner du temps pour déterminer le <Term acronym="PV TTC">Prix de Vente TTC</Term> en rayon.
        Mais il est également un excellent outil de négociation auprès des fournisseurs afin de
        négocier le <Term acronym="PA HT">Prix d'Achat Hors Taxes</Term>.
      </>
    ),
    formulas: ['CM = PV TTC ÷ PA HT', 'PV TTC = PA HT × CM', 'PA HT = PV TTC ÷ CM'],
    example: {
      context: (
        <>
          Article acheté <Term acronym="PA HT">20,00 € HT</Term> et vendu{' '}
          <Term acronym="PV TTC">42,00 € TTC</Term> en rayon.
        </>
      ),
      calc: (
        <>
          <Term acronym="PV TTC">42,00 €</Term> ÷ <Term acronym="PA HT">20,00 €</Term>
        </>
      ),
      result: <Term acronym="CM">CM = 2,10</Term>,
    },
    examTip: (
      <>
        Un <Term acronym="CM">coefficient multiplicateur</Term> n'a pas d'unité (€ ou %) et
        s'arrondit généralement à 2 ou 3 décimales selon la consigne.
      </>
    ),
  },
  taux_marge: {
    id: 'taux_marge',
    acronym: 'Taux de Marge',
    shortLabel: 'Tx MARGE',
    title: 'Taux de Marge Commerciale',
    subtitle: 'Indicateur de rentabilité mesuré par rapport au Prix d’Achat HT',
    definition: (
      <>
        Le <Term acronym="Taux de Marge">taux de marge</Term> exprime le pourcentage (%) de{' '}
        <Term acronym="MARGE">gain/profit</Term> réalisé par le magasin, par rapport au{' '}
        <Term acronym="PA HT">
          Prix d'achat hors taxes (PA HT ou Coût d'Achat ou Coût de Revient)
        </Term>
        . Il mesure donc la rentabilité du produit par rapport à ce qu'il a coûté à l'achat.
      </>
    ),
    formulas: [
      'Taux de Marge = (MARGE ÷ PA HT) × 100',
      'MARGE = PA HT × Taux de Marge',
      'PA HT = PV HT ÷ (1 + Taux de Marge)',
    ],
    example: {
      context: (
        <>
          <Term acronym="MARGE">Marge de 15,00 €</Term> sur un article acheté{' '}
          <Term acronym="PA HT">20,00 € HT</Term>.
        </>
      ),
      calc: (
        <>
          (<Term acronym="MARGE">15,00 €</Term> ÷ <Term acronym="PA HT">20,00 €</Term>) × 100
        </>
      ),
      result: <Term acronym="Taux de Marge">75 %</Term>,
    },
    examTip: (
      <div className="flex items-center gap-3">
        <div className="shrink-0 w-12 h-14 rounded-lg bg-white border border-amber-200 flex items-center justify-center p-1">
          <svg
            viewBox="0 0 64 76"
            className="w-full h-full"
            aria-label="Illustration mnémotechnique d'une cliente au supermarché"
          >
            {/* Tall blue beehive hair caricature */}
            <rect x="20" y="3" width="24" height="27" rx="12" fill="#2563EB" />
            <circle cx="24" cy="14" r="5" fill="#1D4ED8" />
            <circle cx="40" cy="14" r="5" fill="#1D4ED8" />
            <circle cx="32" cy="8" r="6" fill="#3B82F6" />
            {/* Face */}
            <ellipse cx="32" cy="36" rx="11" ry="10" fill="#FDE047" stroke="#0F172A" strokeWidth="1.4" />
            {/* Eyes & smile */}
            <circle cx="28" cy="34" r="2.6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
            <circle cx="36" cy="34" r="2.6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
            <circle cx="28.5" cy="34" r="1" fill="#0F172A" />
            <circle cx="36.5" cy="34" r="1" fill="#0F172A" />
            <path d="M27 40 Q32 43 37 40" fill="none" stroke="#0F172A" strokeWidth="1.4" strokeLinecap="round" />
            {/* Red pearl necklace */}
            <circle cx="26" cy="47" r="2" fill="#EF4444" />
            <circle cx="30" cy="48.5" r="2" fill="#EF4444" />
            <circle cx="34" cy="48.5" r="2" fill="#EF4444" />
            <circle cx="38" cy="47" r="2" fill="#EF4444" />
            {/* Dress & mini shopping basket */}
            <path d="M22 50 L42 50 L45 72 L19 72 Z" fill="#84CC16" stroke="#0F172A" strokeWidth="1.4" />
            <rect x="40" y="54" width="18" height="12" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="1.4" />
            <path d="M44 54 L49 48 L54 54" fill="none" stroke="#475569" strokeWidth="1.4" />
          </svg>
        </div>
        <div>
          Moyen mnémotechnique :{' '}
          <span className="italic">
            « C'est <Term acronym="Taux de Marge">Marge</Term> (Simpson) qui fait les{' '}
            <Term acronym="PA HT">Achats (PA HT)</Term> au supermarché »
          </span>
        </div>
      </div>
    ),
  },
  taux_marque: {
    id: 'taux_marque',
    acronym: 'Taux de Marque',
    shortLabel: 'Tx MARQUE',
    title: 'Taux de Marque Commerciale',
    subtitle: 'Indicateur de rentabilité mesuré par rapport au Prix de Vente HT',
    definition: (
      <>
        Le <Term acronym="Taux de Marque">taux de marque</Term> représente la part en % de la{' '}
        <Term acronym="MARGE">marge</Term> contenue dans le{' '}
        <Term acronym="PV HT">Prix de Vente Hors Taxes (PV HT)</Term>. Il aide le commerçant à fixer
        le prix de vente d'un produit en choisissant quelle part de ce prix doit être de la{' '}
        <Term acronym="MARGE">marge</Term>.{' '}
        <span className="block italic text-xs text-slate-600 mt-1">
          (NB : le <Term acronym="Taux de Marque">Taux de Marque</Term> ne peut pas être supérieur à
          100 %)
        </span>
      </>
    ),
    formulas: [
      'Taux de Marque = (MARGE ÷ PV HT) × 100',
      'MARGE = PV HT × Taux de Marque',
      'PV HT = PA HT ÷ (1 - Taux de Marque)',
    ],
    example: {
      context: (
        <>
          <Term acronym="MARGE">Marge de 15,00 €</Term> pour un{' '}
          <Term acronym="PV HT">prix de vente de 35,00 € HT</Term>.
        </>
      ),
      calc: (
        <>
          (<Term acronym="MARGE">15,00 €</Term> ÷ <Term acronym="PV HT">35,00 €</Term>) × 100
        </>
      ),
      result: <Term acronym="Taux de Marque">42,86 %</Term>,
    },
    examTip: (
      <div className="flex items-center gap-3">
        <div className="shrink-0 w-16 h-16 rounded-lg bg-white border border-amber-200 overflow-hidden flex items-center justify-center">
          <img
            src={handshakeImg}
            alt="Deux professionnels en costume se serrant la main lors d'une vente commerciale avec une mallette"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          Moyen mnémotechnique :{' '}
          <span className="italic">
            « C'est <Term acronym="Taux de Marque">Marc</Term> (la{' '}
            <Term acronym="MARGE">Marge</Term>) qui réalise les{' '}
            <Term acronym="PV HT">Ventes (PV HT)</Term> avec ses clients »
          </span>
        </div>
      </div>
    ),
  },
};

const CHAIN_STEPS: {
  id: ConceptId;
  acronym: AcronymType;
  stepTitle: string;
  label: string;
  value: string;
}[] = [
  {
    id: 'pa_ht',
    acronym: 'PA HT',
    stepTitle: '1. Prix payé au fournisseur',
    label: 'PA HT',
    value: '20,00 €',
  },
  {
    id: 'marge',
    acronym: 'MARGE',
    stepTitle: '2. + Gain ou profit réalisé',
    label: 'MARGE',
    value: '+ 15,00 €',
  },
  {
    id: 'pv_ht',
    acronym: 'PV HT',
    stepTitle: '3. = Prix fixé par le magasin',
    label: 'PV HT',
    value: '35,00 €',
  },
  {
    id: 'tva',
    acronym: 'TVA Montant',
    stepTitle: "4. + Taxe imposée par l'État (20 %)",
    label: 'TVA',
    value: '+ 7,00 €',
  },
  {
    id: 'pv_ttc',
    acronym: 'PV TTC',
    stepTitle: '5. = Prix étiquette client',
    label: 'PV TTC',
    value: '42,00 €',
  },
];

const TRANSVERSE_ITEMS: {
  id: ConceptId;
  acronym: AcronymType;
  label: string;
  value: string;
}[] = [
  {
    id: 'cm',
    acronym: 'CM',
    label: 'Coefficient Multiplicateur',
    value: '× 2,10',
  },
  {
    id: 'taux_marge',
    acronym: 'Taux de Marge',
    label: 'Taux de Marge',
    value: '75,00 %',
  },
  {
    id: 'taux_marque',
    acronym: 'Taux de Marque',
    label: 'Taux de Marque',
    value: '42,86 %',
  },
];

const TVA_RATES = [
  {
    rate: '20 %',
    coef: '× 1,20',
    name: 'Taux normal',
    examples: 'Vêtements, high-tech, mobilier, cosmétiques, boissons alcoolisées',
  },
  {
    rate: '10 %',
    coef: '× 1,10',
    name: 'Taux intermédiaire',
    examples: 'Restauration sur place ou à emporter, transports de voyageurs, hôtellerie',
  },
  {
    rate: '5,5 %',
    coef: '× 1,055',
    name: 'Taux réduit',
    examples: 'Produits alimentaires de base, livres, équipements pour handicapés',
  },
  {
    rate: '2,1 %',
    coef: '× 1,021',
    name: 'Taux particulier',
    examples: 'Médicaments remboursables par la Sécurité sociale, presse imprimée',
  },
];

export const CourseView: React.FC = () => {
  const [selectedConcept, setSelectedConcept] = useState<ConceptId>('pa_ht');
  const activeDetail = CONCEPTS[selectedConcept];
  const activeColorMeta = acronymMetadata[activeDetail.acronym];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Section 1: Interactive Price Chain Diagram */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#5B35F5] block">
            Schéma interactif de référence
          </span>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">
            La chaîne de construction du prix de vente étape par étape
          </h2>
          <p className="text-sm text-slate-600">
            Cliquez sur chaque étape (ou élément) ci-dessous pour afficher sa définition, ses formules et un exemple chiffré.
          </p>
        </div>

        {/* Interactive Flow Diagram */}
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 md:p-6 space-y-4">
          <div className="text-xs font-medium text-slate-600">
            Produit en exemple : T-SHIRT acheté au fournisseur à l'unité au prix de{' '}
            <span className="font-mono font-bold text-slate-900 tabular-nums">20,00 € HT</span>
          </div>

          {/* Primary horizontal chain */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-stretch">
            {CHAIN_STEPS.map((step) => {
              const color = acronymMetadata[step.acronym];
              const isSelected = selectedConcept === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setSelectedConcept(step.id)}
                  style={
                    isSelected
                      ? {
                          backgroundColor: color.swatch,
                          borderColor: color.swatch,
                          color: color.solidText,
                        }
                      : {
                          borderColor: color.swatch,
                        }
                  }
                  className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'shadow-md'
                      : 'bg-white text-slate-800 hover:bg-slate-50/80'
                  }`}
                >
                  <span
                    style={!isSelected ? { color: color.ink } : undefined}
                    className={`text-[11px] font-bold block leading-snug ${
                      isSelected ? 'opacity-90' : ''
                    }`}
                  >
                    {step.stepTitle}
                  </span>
                  <span className="text-lg font-extrabold block mt-1">{step.label}</span>
                  <span
                    className={`text-sm font-mono font-bold tabular-nums block mt-1 ${
                      isSelected ? '' : 'text-slate-600'
                    }`}
                  >
                    {step.value}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Transverse tools & profitability indicators bar */}
          <div className="pt-3 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-700 shrink-0">
              Un outil et deux indicateurs de rentabilité :
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 max-w-3xl">
              {TRANSVERSE_ITEMS.map((item) => {
                const color = acronymMetadata[item.acronym];
                const isSelected = selectedConcept === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedConcept(item.id)}
                    style={
                      isSelected
                        ? {
                            backgroundColor: color.swatch,
                            borderColor: color.swatch,
                            color: color.solidText,
                          }
                        : {
                            borderColor: color.swatch,
                          }
                    }
                    className={`px-3.5 py-2.5 rounded-xl border-2 text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'shadow-xs'
                        : 'bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      style={!isSelected ? { color: color.ink } : undefined}
                      className="whitespace-nowrap flex items-center gap-1.5"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{
                          backgroundColor: isSelected ? color.solidText : color.swatch,
                          opacity: isSelected ? 0.45 : 1,
                        }}
                        aria-hidden="true"
                      />
                      {item.label}
                    </span>
                    <span className="font-mono tabular-nums ml-2 whitespace-nowrap shrink-0">
                      {item.value}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Concept Detail Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Fiche Notion Sélectionnée
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-slate-900 mt-0.5">
                {activeDetail.title}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{activeDetail.subtitle}</p>
            </div>
            <span
              style={{
                backgroundColor: activeColorMeta.tintBg,
                borderColor: activeColorMeta.swatch,
                color: activeColorMeta.ink,
              }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-extrabold border self-start"
            >
              <span
                className="w-2.5 h-2.5 rounded-xs"
                style={{ backgroundColor: activeColorMeta.swatch }}
              />
              {activeDetail.shortLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Definition & Formulas */}
            <div className="lg:col-span-2 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Définition commerciale
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeDetail.definition}
                </p>
              </div>

              {/* Special 3-level cost distinction for PA HT */}
              {activeDetail.costNuances && (
                <div className="p-4 rounded-xl bg-sky-50/60 border border-[#46B0FD] space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#46B0FD]">
                    <Info size={15} />
                    <span>
                      À retenir : ces 3 notions regroupent l'élément de départ selon les exercices
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                    {activeDetail.costNuances.map((nuance) => (
                      <div
                        key={nuance.term}
                        className="p-3 rounded-lg bg-white border border-slate-200 space-y-1"
                      >
                        <strong className="text-[#46B0FD] font-extrabold block">
                          {nuance.term}
                        </strong>
                        <p className="text-slate-600 leading-relaxed">{nuance.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Formules à connaître pour l'examen
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeDetail.formulas.map((f, idx) => (
                    <div
                      key={idx}
                      className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    >
                      <FormulaDisplay formula={f} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Concrete example + Exam tip */}
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5B35F5] block">
                  Exemple d'application
                </span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeDetail.example.context}
                </p>
                <div className="pt-2 border-t border-slate-200 font-mono text-xs flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-bold text-slate-600 tabular-nums">
                    {activeDetail.example.calc}
                  </span>
                  <span className="font-extrabold text-slate-900 tabular-nums">
                    = {activeDetail.example.result}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start gap-2.5">
                <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-950 leading-relaxed">
                  <strong className="block font-bold mb-0.5">Réflexe d'examen :</strong>
                  {activeDetail.examTip}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Comparison Taux de Marge vs Taux de Marque + TVA Rates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Taux de Marge vs Taux de Marque */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 text-[#5B35F5] rounded-lg">
              <Percent size={18} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Ne plus confondre : Taux de Marge vs Taux de Marque
              </h3>
              <p className="text-xs text-slate-500">
                La différence repose uniquement sur le prix placé au dénominateur.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div
              style={{
                backgroundColor: acronymMetadata['Taux de Marge'].tintBg,
                borderColor: acronymMetadata['Taux de Marge'].swatch,
              }}
              className="p-4 rounded-xl border space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <ColorAcronym acronym="Taux de Marge" variant="badge" />
                <span className="text-[11px] font-bold text-[#FF5F65]">Base : PA HT</span>
              </div>
              <div className="bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs">
                <FormulaDisplay formula="(MARGE ÷ PA HT) × 100" />
              </div>
              <ul className="text-xs text-slate-700 space-y-1.5">
                <li>• Mesure la rentabilité par rapport au coût d'achat.</li>
                <li>• Peut dépasser 100 %.</li>
                <li className="pt-0.5">
                  • Calcul inverse : <FormulaDisplay formula="PA HT = PV HT ÷ (1 + Taux de Marge)" className="text-[11px]" />
                </li>
              </ul>
            </div>

            <div
              style={{
                backgroundColor: acronymMetadata['Taux de Marque'].tintBg,
                borderColor: acronymMetadata['Taux de Marque'].swatch,
              }}
              className="p-4 rounded-xl border space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <ColorAcronym acronym="Taux de Marque" variant="badge" />
                <span className="text-[11px] font-bold text-[#D3C800]">Base : PV HT</span>
              </div>
              <div className="bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs">
                <FormulaDisplay formula="(MARGE ÷ PV HT) × 100" />
              </div>
              <ul className="text-xs text-slate-700 space-y-1.5">
                <li>• Mesure la part de marge dans le prix de vente HT.</li>
                <li>• Toujours strictement inférieur à 100 %.</li>
                <li className="pt-0.5">
                  • Calcul direct : <FormulaDisplay formula="PV HT = PA HT ÷ (1 - Taux de Marque)" className="text-[11px]" />
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* French VAT Rates Reference */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div
              style={{
                backgroundColor: acronymMetadata['Taux TVA'].tintBg,
                color: acronymMetadata['Taux TVA'].ink,
              }}
              className="p-2 rounded-lg"
            >
              <Layers size={18} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Les 4 taux de TVA applicables en France
              </h3>
              <p className="text-xs text-slate-500">
                À mémoriser impérativement pour l'épreuve E2 / EP2.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                  <th className="py-2 pr-3 font-bold">Taux</th>
                  <th className="py-2 px-3 font-bold">Coef. TTC</th>
                  <th className="py-2 px-3 font-bold">Catégorie</th>
                  <th className="py-2 pl-3 font-bold">Exemples courants</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TVA_RATES.map((row) => (
                  <tr key={row.rate} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pr-3 font-mono font-extrabold text-[#FF8631] tabular-nums whitespace-nowrap">
                      {row.rate}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-700 tabular-nums whitespace-nowrap">
                      {row.coef}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800 whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="py-2.5 pl-3 text-slate-600">{row.examples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
