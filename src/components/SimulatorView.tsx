import React, { useState, useMemo } from 'react';
import {
  RotateCcw,
  AlertTriangle,
  SlidersHorizontal,
  TrendingUp,
  Info,
} from 'lucide-react';
import { acronymMetadata, ColorAcronym, FormulaDisplay } from './ColorAcronym';

type MarginDriver = 'amount' | 'taux_marge' | 'taux_marque';

const TVA_OPTIONS = [20, 10, 5.5, 2.1];

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const round3 = (n: number) => Math.round((n + Number.EPSILON) * 1000) / 1000;
const parseInputNumber = (val: string) => {
  const n = parseFloat(val.replace(',', '.'));
  return Number.isFinite(n) ? Math.max(0, n) : 0;
};

export const SimulatorView: React.FC = () => {
  const [marginDriver, setMarginDriver] = useState<MarginDriver>('amount');

  const [paHtStr, setPaHtStr] = useState<string>('20');
  const [margeEuroStr, setMargeEuroStr] = useState<string>('15');
  const [tauxMargeStr, setTauxMargeStr] = useState<string>('75');
  const [tauxMarqueStr, setTauxMarqueStr] = useState<string>('42.86');
  const [tvaRate, setTvaRate] = useState<number>(20);

  const paHt = parseInputNumber(paHtStr);
  const margeEuro = parseInputNumber(margeEuroStr);
  const tauxMargeInput = parseInputNumber(tauxMargeStr);
  const tauxMarqueInput = Math.min(95, parseInputNumber(tauxMarqueStr));

  const handleReset = () => {
    setMarginDriver('amount');
    setPaHtStr('20');
    setMargeEuroStr('15');
    setTauxMargeStr('75');
    setTauxMarqueStr('42.86');
    setTvaRate(20);
  };

  const metrics = useMemo(() => {
    const safePa = Math.max(0, paHt);
    const tvaDecimal = tvaRate / 100;

    let pvHt = 0;
    let marge = 0;

    if (marginDriver === 'amount') {
      marge = Math.max(0, margeEuro);
      pvHt = round2(safePa + marge);
    } else if (marginDriver === 'taux_marge') {
      const tm = Math.max(0, tauxMargeInput) / 100;
      marge = round2(safePa * tm);
      pvHt = round2(safePa + marge);
    } else {
      const tmq = Math.min(95, Math.max(0, tauxMarqueInput)) / 100;
      pvHt = safePa > 0 ? round2(safePa / (1 - tmq)) : 0;
      marge = round2(pvHt - safePa);
    }

    const pvTtc = round2(pvHt * (1 + tvaDecimal));
    const tvaMontant = round2(pvTtc - pvHt);
    const cm = safePa > 0 ? round3(pvTtc / safePa) : 0;
    const tauxMarge = safePa > 0 ? round2((marge / safePa) * 100) : 0;
    const tauxMarque = pvHt > 0 ? round2((marge / pvHt) * 100) : 0;

    const totalForBar = pvTtc > 0 ? pvTtc : 1;
    const paShare = Math.max(0, Math.min(100, (safePa / totalForBar) * 100));
    const margeShare = Math.max(
      0,
      Math.min(100 - paShare, (Math.max(0, marge) / totalForBar) * 100)
    );
    const tvaShare = Math.max(0, 100 - paShare - margeShare);

    return {
      paHt: safePa,
      marge,
      pvHt,
      tvaMontant,
      pvTtc,
      cm,
      tauxMarge,
      tauxMarque,
      paShare,
      margeShare,
      tvaShare,
      isLoss: safePa > 0 && marge <= 0,
    };
  }, [marginDriver, paHt, margeEuro, tauxMargeInput, tauxMarqueInput, tvaRate]);

  const cPA = acronymMetadata['PA HT'];
  const cMarge = acronymMetadata['MARGE'];
  const cPVHT = acronymMetadata['PV HT'];
  const cPVTTC = acronymMetadata['PV TTC'];
  const cTVA = acronymMetadata['TVA Montant'];
  const cCM = acronymMetadata['CM'];
  const cTxMarge = acronymMetadata['Taux de Marge'];
  const cTxMarque = acronymMetadata['Taux de Marque'];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Main Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Control Deck (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={18} className="text-[#5B35F5]" />
              <h2 className="text-base font-extrabold text-slate-900">
                Paramètres de simulation
              </h2>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Réinitialiser</span>
            </button>
          </div>

          {/* PA HT Control */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="sim-pa-ht"
                className="text-xs font-bold text-slate-700 flex items-center gap-2"
              >
                <ColorAcronym acronym="PA HT" variant="compact" />
                <span>Prix d'achat / Coût HT</span>
              </label>
              <div className="flex items-center gap-1">
                <input
                  id="sim-pa-ht"
                  type="number"
                  min={0}
                  max={500}
                  step={0.5}
                  value={paHtStr}
                  onChange={(e) => setPaHtStr(e.target.value)}
                  onBlur={() => {
                    if (paHtStr.trim() === '') setPaHtStr('0');
                  }}
                  className="w-24 px-2.5 py-1.5 text-right font-mono text-sm font-bold border border-slate-200 rounded-lg focus:outline-none focus:border-[#46B0FD] tabular-nums"
                />
                <span className="text-xs font-bold text-slate-500">€</span>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={200}
              step={0.5}
              value={Math.min(200, Math.max(0, paHt))}
              onChange={(e) => setPaHtStr(e.target.value)}
              style={{ accentColor: cPA.swatch }}
              className="w-full cursor-pointer"
              aria-label="Curseur Prix d'achat HT"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
              <span>0 €</span>
              <span>100 €</span>
              <span>200 €</span>
            </div>
          </div>

          {/* Margin Controls */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700 block">
                Méthode de calcul de la marge :
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setMarginDriver('amount')}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    marginDriver === 'amount'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Marge (€)
                </button>
                <button
                  type="button"
                  onClick={() => setMarginDriver('taux_marge')}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    marginDriver === 'taux_marge'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tx Marge (%)
                </button>
                <button
                  type="button"
                  onClick={() => setMarginDriver('taux_marque')}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    marginDriver === 'taux_marque'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tx Marque (%)
                </button>
              </div>
            </div>

            {marginDriver === 'amount' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="sim-marge-euro"
                    className="text-xs font-bold text-slate-700 flex items-center gap-2"
                  >
                    <ColorAcronym acronym="MARGE" variant="compact" />
                    <span>Marge commerciale</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      id="sim-marge-euro"
                      type="number"
                      min={0}
                      max={500}
                      step={0.5}
                      value={margeEuroStr}
                      onChange={(e) => setMargeEuroStr(e.target.value)}
                      onBlur={() => {
                        if (margeEuroStr.trim() === '') setMargeEuroStr('0');
                      }}
                      className="w-24 px-2.5 py-1.5 text-right font-mono text-sm font-bold border border-slate-200 rounded-lg focus:outline-none focus:border-[#C369FF] tabular-nums"
                    />
                    <span className="text-xs font-bold text-slate-500">€</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={150}
                  step={0.5}
                  value={Math.min(150, margeEuro)}
                  onChange={(e) => setMargeEuroStr(e.target.value)}
                  style={{ accentColor: cMarge.swatch }}
                  className="w-full cursor-pointer"
                  aria-label="Curseur Marge en euros"
                />
              </div>
            )}

            {marginDriver === 'taux_marge' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="sim-taux-marge"
                    className="text-xs font-bold text-slate-700 flex items-center gap-2"
                  >
                    <ColorAcronym acronym="Taux de Marge" variant="compact" />
                    <span>Sur le PA HT</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      id="sim-taux-marge"
                      type="number"
                      min={0}
                      max={300}
                      step={1}
                      value={tauxMargeStr}
                      onChange={(e) => setTauxMargeStr(e.target.value)}
                      onBlur={() => {
                        if (tauxMargeStr.trim() === '') setTauxMargeStr('0');
                      }}
                      className="w-24 px-2.5 py-1.5 text-right font-mono text-sm font-bold border border-slate-200 rounded-lg focus:outline-none focus:border-[#FF5F65] tabular-nums"
                    />
                    <span className="text-xs font-bold text-slate-500">%</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={200}
                  step={1}
                  value={Math.min(200, tauxMargeInput)}
                  onChange={(e) => setTauxMargeStr(e.target.value)}
                  style={{ accentColor: cTxMarge.swatch }}
                  className="w-full cursor-pointer"
                  aria-label="Curseur Taux de marge"
                />
              </div>
            )}

            {marginDriver === 'taux_marque' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="sim-taux-marque"
                    className="text-xs font-bold text-slate-700 flex items-center gap-2"
                  >
                    <ColorAcronym acronym="Taux de Marque" variant="compact" />
                    <span>Sur le PV HT</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      id="sim-taux-marque"
                      type="number"
                      min={0}
                      max={95}
                      step={0.5}
                      value={tauxMarqueStr}
                      onChange={(e) => setTauxMarqueStr(e.target.value)}
                      onBlur={() => {
                        if (tauxMarqueStr.trim() === '') setTauxMarqueStr('0');
                        else if (parseInputNumber(tauxMarqueStr) > 95) setTauxMarqueStr('95');
                      }}
                      className="w-24 px-2.5 py-1.5 text-right font-mono text-sm font-bold border border-slate-200 rounded-lg focus:outline-none focus:border-[#D3C800] tabular-nums"
                    />
                    <span className="text-xs font-bold text-slate-500">%</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={90}
                  step={0.5}
                  value={Math.min(90, tauxMarqueInput)}
                  onChange={(e) => setTauxMarqueStr(e.target.value)}
                  style={{ accentColor: cTxMarque.swatch }}
                  className="w-full cursor-pointer"
                  aria-label="Curseur Taux de marque"
                />
                <p className="text-[11px] text-slate-500">
                  Un taux de marque est toujours inférieur à 100 % du prix de vente HT.
                </p>
              </div>
            )}
          </div>

          {/* TVA Selector */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                <ColorAcronym acronym="Taux TVA" variant="compact" />
                <span>Taux légal applicable</span>
              </span>
              <span
                style={{ color: cTVA.ink }}
                className="font-mono text-xs font-extrabold tabular-nums"
              >
                {tvaRate} %
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {TVA_OPTIONS.map((rate) => {
                const isSelected = tvaRate === rate;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setTvaRate(rate)}
                    style={
                      isSelected
                        ? {
                            backgroundColor: cTVA.swatch,
                            borderColor: cTVA.swatch,
                            color: cTVA.solidText,
                          }
                        : undefined
                    }
                    className={`py-2 px-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer tabular-nums ${
                      isSelected
                        ? 'shadow-2xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#FF8631]'
                    }`}
                  >
                    {rate} %
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Visualization Stage (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {metrics.isLoss && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-900">
              <AlertTriangle size={18} className="text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <strong className="font-bold block">
                  Attention : Marge nulle ou négative ({metrics.marge.toFixed(2)} €)
                </strong>
                En France, la revente à perte est interdite hors exceptions légales. Augmentez votre prix de vente ou négociez le prix d'achat.
              </div>
            </div>
          )}

          {/* 4-column Key Output Strip matching new 8-color palette */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div
              style={{ borderColor: cPA.swatch }}
              className="bg-white rounded-xl border-2 p-4 shadow-2xs"
            >
              <span
                style={{ color: cPA.ink }}
                className="text-[11px] font-extrabold uppercase tracking-wider block"
              >
                PA HT
              </span>
              <span className="text-xl font-extrabold font-mono text-slate-900 tabular-nums block mt-1">
                {metrics.paHt.toFixed(2)} €
              </span>
              <span className="text-[11px] text-slate-500">Prix fournisseur</span>
            </div>

            <div
              style={{ borderColor: cMarge.swatch }}
              className="bg-white rounded-xl border-2 p-4 shadow-2xs"
            >
              <span
                style={{ color: cMarge.ink }}
                className="text-[11px] font-extrabold uppercase tracking-wider block"
              >
                MARGE
              </span>
              <span
                className={`text-xl font-extrabold font-mono tabular-nums block mt-1 ${
                  metrics.isLoss ? 'text-rose-600' : 'text-slate-900'
                }`}
              >
                {metrics.marge.toFixed(2)} €
              </span>
              <span className="text-[11px] text-slate-500">Gain / Profit</span>
            </div>

            <div
              style={{ borderColor: cPVHT.swatch }}
              className="bg-white rounded-xl border-2 p-4 shadow-2xs"
            >
              <span
                style={{ color: cPVHT.ink }}
                className="text-[11px] font-extrabold uppercase tracking-wider block"
              >
                PV HT
              </span>
              <span className="text-xl font-extrabold font-mono text-slate-900 tabular-nums block mt-1">
                {metrics.pvHt.toFixed(2)} €
              </span>
              <span className="text-[11px] text-slate-500">Prix magasin HT</span>
            </div>

            <div
              style={{
                borderColor: cPVTTC.swatch,
                backgroundColor: cPVTTC.tintBg,
              }}
              className="rounded-xl border-2 p-4 shadow-2xs"
            >
              <span
                style={{ color: cPVTTC.ink }}
                className="text-[11px] font-extrabold uppercase tracking-wider block"
              >
                PV TTC
              </span>
              <span className="text-xl font-extrabold font-mono text-slate-900 tabular-nums block mt-1">
                {metrics.pvTtc.toFixed(2)} €
              </span>
              <span style={{ color: cPVTTC.ink }} className="text-[11px] font-bold">
                Prix étiquette client
              </span>
            </div>
          </div>

          {/* Stacked Decomposition Visualization */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <TrendingUp size={16} className="text-[#5B35F5]" />
                <span>Décomposition visuelle du Prix de Vente TTC</span>
              </h3>
              <span className="text-xs font-mono font-bold text-slate-600 tabular-nums">
                Total = {metrics.pvTtc.toFixed(2)} € TTC (100 %)
              </span>
            </div>

            {/* Stacked Progress Bar */}
            <div className="h-10 w-full rounded-xl overflow-hidden flex bg-slate-100 border border-slate-200">
              {metrics.paShare > 0 && (
                <div
                  style={{
                    width: `${metrics.paShare}%`,
                    backgroundColor: cPA.swatch,
                    color: cPA.solidText,
                  }}
                  className="h-full flex items-center justify-center text-[11px] font-mono font-extrabold transition-all duration-200 overflow-hidden px-1 tabular-nums"
                  title={`PA HT : ${metrics.paHt.toFixed(2)} € (${metrics.paShare.toFixed(1)} %)`}
                >
                  {metrics.paShare > 14 ? `${metrics.paShare.toFixed(0)} %` : ''}
                </div>
              )}
              {metrics.margeShare > 0 && (
                <div
                  style={{
                    width: `${metrics.margeShare}%`,
                    backgroundColor: cMarge.swatch,
                    color: cMarge.solidText,
                  }}
                  className="h-full flex items-center justify-center text-[11px] font-mono font-extrabold transition-all duration-200 overflow-hidden px-1 tabular-nums"
                  title={`Marge : ${metrics.marge.toFixed(2)} € (${metrics.margeShare.toFixed(1)} %)`}
                >
                  {metrics.margeShare > 14 ? `${metrics.margeShare.toFixed(0)} %` : ''}
                </div>
              )}
              {metrics.tvaShare > 0 && (
                <div
                  style={{
                    width: `${metrics.tvaShare}%`,
                    backgroundColor: cTVA.swatch,
                    color: cTVA.solidText,
                  }}
                  className="h-full flex items-center justify-center text-[11px] font-mono font-extrabold transition-all duration-200 overflow-hidden px-1 tabular-nums"
                  title={`TVA : ${metrics.tvaMontant.toFixed(2)} € (${metrics.tvaShare.toFixed(1)} %)`}
                >
                  {metrics.tvaShare > 12 ? `${metrics.tvaShare.toFixed(0)} %` : ''}
                </div>
              )}
            </div>

            {/* Legend with exact figures */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
              <div
                style={{ backgroundColor: cPA.tintBg, borderColor: cPA.swatch, color: cPA.ink }}
                className="flex items-center justify-between p-2.5 rounded-lg border font-bold"
              >
                <span>PA HT</span>
                <span className="font-mono tabular-nums">
                  {metrics.paHt.toFixed(2)} € ({metrics.paShare.toFixed(1)} %)
                </span>
              </div>
              <div
                style={{
                  backgroundColor: cMarge.tintBg,
                  borderColor: cMarge.swatch,
                  color: cMarge.ink,
                }}
                className="flex items-center justify-between p-2.5 rounded-lg border font-bold"
              >
                <span>MARGE</span>
                <span className="font-mono tabular-nums">
                  {metrics.marge.toFixed(2)} € ({metrics.margeShare.toFixed(1)} %)
                </span>
              </div>
              <div
                style={{ backgroundColor: cTVA.tintBg, borderColor: cTVA.swatch, color: cTVA.ink }}
                className="flex items-center justify-between p-2.5 rounded-lg border font-bold"
              >
                <span>TVA ({tvaRate} %)</span>
                <span className="font-mono tabular-nums">
                  {metrics.tvaMontant.toFixed(2)} € ({metrics.tvaShare.toFixed(1)} %)
                </span>
              </div>
            </div>

            {/* Key Commercial Ratios */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
              <div
                style={{ borderColor: cCM.swatch }}
                className="p-3 rounded-xl bg-slate-50 border"
              >
                <span className="text-[11px] font-bold text-slate-600 block">
                  Coeff. Multiplicateur
                </span>
                <span
                  style={{ color: cCM.ink }}
                  className="text-base font-extrabold font-mono tabular-nums"
                >
                  {metrics.paHt > 0 ? `× ${metrics.cm.toFixed(3)}` : '—'}
                </span>
              </div>
              <div
                style={{ borderColor: cTxMarge.swatch }}
                className="p-3 rounded-xl bg-slate-50 border"
              >
                <span className="text-[11px] font-bold text-slate-600 block">
                  Taux de Marge
                </span>
                <span
                  style={{ color: cTxMarge.ink }}
                  className="text-base font-extrabold font-mono tabular-nums"
                >
                  {metrics.paHt > 0 ? `${metrics.tauxMarge.toFixed(2)} %` : '—'}
                </span>
              </div>
              <div
                style={{ borderColor: cTxMarque.swatch }}
                className="p-3 rounded-xl bg-slate-50 border"
              >
                <span className="text-[11px] font-bold text-slate-600 block">
                  Taux de Marque
                </span>
                <span
                  style={{ color: cTxMarque.ink }}
                  className="text-base font-extrabold font-mono tabular-nums"
                >
                  {metrics.tauxMarque.toFixed(2)} %
                </span>
              </div>
              <div
                style={{ borderColor: cTVA.swatch }}
                className="p-3 rounded-xl bg-slate-50 border"
              >
                <span className="text-[11px] font-bold text-slate-600 block">Montant TVA</span>
                <span
                  style={{ color: cTVA.ink }}
                  className="text-base font-extrabold font-mono tabular-nums"
                >
                  {metrics.tvaMontant.toFixed(2)} €
                </span>
              </div>
            </div>
          </div>

          {/* Live Step-by-Step Calculation Cascade with colored formulas */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Info size={16} className="text-[#5B35F5]" />
              <h3 className="text-sm font-extrabold text-slate-900">
                Détail des calculs en temps réel
              </h3>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <FormulaDisplay formula="1. PV HT = PA HT + MARGE" />
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {metrics.paHt.toFixed(2)} + {metrics.marge.toFixed(2)} = {metrics.pvHt.toFixed(2)} €
                </span>
              </div>
              <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <FormulaDisplay formula="2. Montant TVA = PV HT × Taux TVA" />
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {metrics.pvHt.toFixed(2)} × {(tvaRate / 100).toFixed(3)} ={' '}
                  {metrics.tvaMontant.toFixed(2)} €
                </span>
              </div>
              <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <FormulaDisplay formula="3. PV TTC = PV HT × (1 + Taux TVA)" />
                <span
                  style={{ color: cPVTTC.ink }}
                  className="font-mono font-extrabold tabular-nums"
                >
                  {metrics.pvHt.toFixed(2)} × {(1 + tvaRate / 100).toFixed(3)} ={' '}
                  {metrics.pvTtc.toFixed(2)} €
                </span>
              </div>
              <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <FormulaDisplay formula="4. CM = PV TTC ÷ PA HT" />
                <span style={{ color: cCM.ink }} className="font-mono font-extrabold tabular-nums">
                  {metrics.paHt > 0
                    ? `${metrics.pvTtc.toFixed(2)} ÷ ${metrics.paHt.toFixed(2)} = ${metrics.cm.toFixed(3)}`
                    : 'Non défini (PA HT = 0 €)'}
                </span>
              </div>
              <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <FormulaDisplay formula="5. Taux de Marge = (MARGE ÷ PA HT) × 100" />
                <span
                  style={{ color: cTxMarge.ink }}
                  className="font-mono font-extrabold tabular-nums"
                >
                  {metrics.paHt > 0
                    ? `(${metrics.marge.toFixed(2)} ÷ ${metrics.paHt.toFixed(2)}) × 100 = ${metrics.tauxMarge.toFixed(2)} %`
                    : 'Non défini (PA HT = 0 €)'}
                </span>
              </div>
              <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <FormulaDisplay formula="6. Taux de Marque = (MARGE ÷ PV HT) × 100" />
                <span
                  style={{ color: cTxMarque.ink }}
                  className="font-mono font-extrabold tabular-nums"
                >
                  ({metrics.marge.toFixed(2)} ÷ {metrics.pvHt.toFixed(2)}) × 100 ={' '}
                  {metrics.tauxMarque.toFixed(2)} %
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
