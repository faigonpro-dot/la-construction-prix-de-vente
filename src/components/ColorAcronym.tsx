import React from 'react';
import { AcronymType } from '../types';

interface ColorAcronymProps {
  acronym: AcronymType;
  variant?: 'badge' | 'text' | 'compact';
  showLabel?: boolean;
}

export interface AcronymStyleMeta {
  short: string;
  long: string;
  swatch: string;
  tintBg: string;
  ink: string;
  solidText: string;
}

export const acronymMetadata: Record<AcronymType, AcronymStyleMeta> = {
  'PA HT': {
    short: 'PA HT',
    long: "Prix d'Achat Hors Taxes",
    swatch: '#46B0FD',
    tintBg: 'rgba(70, 176, 253, 0.14)',
    ink: '#46B0FD',
    solidText: '#082F49',
  },
  CM: {
    short: 'CM',
    long: 'Coefficient Multiplicateur',
    swatch: '#57A2FF',
    tintBg: 'rgba(87, 162, 255, 0.14)',
    ink: '#57A2FF',
    solidText: '#FFFFFF',
  },
  MARGE: {
    short: 'MARGE',
    long: 'Marge Commerciale',
    swatch: '#C369FF',
    tintBg: 'rgba(195, 105, 255, 0.14)',
    ink: '#C369FF',
    solidText: '#FFFFFF',
  },
  'PV HT': {
    short: 'PV HT',
    long: 'Prix de Vente Hors Taxes',
    swatch: '#FF27BB',
    tintBg: 'rgba(255, 39, 187, 0.12)',
    ink: '#FF27BB',
    solidText: '#FFFFFF',
  },
  'Taux de Marge': {
    short: 'Tx MARGE',
    long: 'Taux de Marge (sur le PA HT)',
    swatch: '#FF5F65',
    tintBg: 'rgba(255, 95, 101, 0.14)',
    ink: '#FF5F65',
    solidText: '#FFFFFF',
  },
  'TVA Montant': {
    short: 'Montant TVA',
    long: 'Montant de la TVA',
    swatch: '#FF8631',
    tintBg: 'rgba(255, 134, 49, 0.14)',
    ink: '#FF8631',
    solidText: '#FFFFFF',
  },
  'Taux TVA': {
    short: 'Taux TVA',
    long: 'Taux de la TVA',
    swatch: '#FF8631',
    tintBg: 'rgba(255, 134, 49, 0.14)',
    ink: '#FF8631',
    solidText: '#FFFFFF',
  },
  'Taux de Marque': {
    short: 'Tx MARQUE',
    long: 'Taux de Marque (sur le PV HT)',
    swatch: '#D3C800',
    tintBg: 'rgba(211, 200, 0, 0.16)',
    ink: '#D3C800',
    solidText: '#1E293B',
  },
  'PV TTC': {
    short: 'PV TTC',
    long: 'Prix de Vente Toutes Taxes Comprises',
    swatch: '#63FD46',
    tintBg: 'rgba(99, 253, 70, 0.16)',
    ink: '#63FD46',
    solidText: '#052E16',
  },
};

export const ColorAcronym: React.FC<ColorAcronymProps> = ({
  acronym,
  variant = 'badge',
  showLabel = false,
}) => {
  const meta = acronymMetadata[acronym];
  if (!meta) return <span className="font-bold">{acronym}</span>;

  if (variant === 'badge') {
    return (
      <span
        id={`acronym-badge-${acronym.replace(/\s+/g, '-')}`}
        style={{
          backgroundColor: meta.tintBg,
          borderColor: meta.swatch,
          color: meta.ink,
        }}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border"
      >
        <span
          className="w-2.5 h-2.5 rounded-xs shrink-0"
          style={{ backgroundColor: meta.swatch }}
          aria-hidden="true"
        />
        <span>{meta.short}</span>
        {showLabel && (
          <span className="font-semibold opacity-90 border-l pl-1.5 ml-0.5 border-current">
            {meta.long}
          </span>
        )}
      </span>
    );
  }

  if (variant === 'compact') {
    return (
      <span
        id={`acronym-compact-${acronym.replace(/\s+/g, '-')}`}
        style={{
          backgroundColor: meta.tintBg,
          borderColor: meta.swatch,
          color: meta.ink,
        }}
        className="inline-flex items-center font-bold px-1.5 py-0.5 rounded-sm border text-[0.92em]"
        title={meta.long}
      >
        {meta.short}
      </span>
    );
  }

  return (
    <span
      id={`acronym-text-${acronym.replace(/\s+/g, '-')}`}
      style={{ color: meta.ink }}
      className="font-extrabold"
      title={meta.long}
    >
      {meta.short}
      {showLabel && <span className="font-normal text-slate-500"> ({meta.long})</span>}
    </span>
  );
};

const FORMULA_TOKEN_REGEX =
  /(Taux de Marque|Taux de Marge|Taux Marque|Taux Marge|Montant TVA|Taux TVA|PV TTC|PV HT|PA HT|MARGE|TVA|CM)/g;

const TOKEN_TO_ACRONYM: Record<string, AcronymType> = {
  'PA HT': 'PA HT',
  CM: 'CM',
  MARGE: 'MARGE',
  'PV HT': 'PV HT',
  'Taux de Marge': 'Taux de Marge',
  'Taux Marge': 'Taux de Marge',
  'Montant TVA': 'TVA Montant',
  'Taux TVA': 'Taux TVA',
  TVA: 'TVA Montant',
  'Taux de Marque': 'Taux de Marque',
  'Taux Marque': 'Taux de Marque',
  'PV TTC': 'PV TTC',
};

interface FormulaDisplayProps {
  formula: string;
  className?: string;
}

export const FormulaDisplay: React.FC<FormulaDisplayProps> = ({
  formula,
  className = '',
}) => {
  const parts = formula.split(FORMULA_TOKEN_REGEX);

  return (
    <span className={`inline-flex items-center flex-wrap gap-1 ${className}`}>
      {parts.map((part, idx) => {
        if (!part) return null;
        const acronym = TOKEN_TO_ACRONYM[part];
        if (acronym) {
          const meta = acronymMetadata[acronym];
          return (
            <span
              key={idx}
              style={{
                backgroundColor: meta.tintBg,
                borderColor: meta.swatch,
                color: meta.ink,
              }}
              className="inline-flex items-center px-1.5 py-0.5 rounded-sm border font-mono font-extrabold leading-none"
              title={meta.long}
            >
              {part}
            </span>
          );
        }
        return (
          <span key={idx} className="font-mono font-bold text-slate-800">
            {part}
          </span>
        );
      })}
    </span>
  );
};
