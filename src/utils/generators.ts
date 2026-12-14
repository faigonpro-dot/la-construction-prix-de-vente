import { Difficulty, ExerciseId, Question } from '../types';

// Helper to round numbers to 2 decimals
export const roundToTwo = (num: number): number => {
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

// Return a random element from an array
const randomChoice = <T>(arr: T[]): T => {
  return arr[Math.floor(Math.random() * arr.length)];
};

// Generates a random number depending on difficulty
const getRandomNumber = (
  min: number,
  max: number,
  difficulty: Difficulty,
  allowCleanDecimal: boolean = true
): number => {
  const value = Math.random() * (max - min) + min;
  if (difficulty === 'easy') {
    return Math.round(value);
  } else if (difficulty === 'medium' && allowCleanDecimal) {
    // Generate .50, .25, .75, or round integers
    const steps = [0, 0.5, 0.25, 0.75, 0.2, 0.8];
    const base = Math.floor(value);
    const decimal = randomChoice(steps);
    return base + decimal;
  } else {
    // Complex decimals like .89, .99, .45, .67
    return roundToTwo(value);
  }
};

const SCENARIOS = [
  { shop: "un magasin de sport", product: "une paire de baskets", manager: "Votre responsable" },
  { shop: "une boutique de prêt-à-porter", product: "un blouson d'hiver", manager: "Le gérant" },
  { shop: "un magasin d'informatique", product: "un écran d'ordinateur 27\"", manager: "Votre cheffe de rayon" },
  { shop: "une épicerie fine", product: "un panier garni de produits du terroir", manager: "Le propriétaire" },
  { shop: "un magasin de meubles", product: "une table basse en chêne", manager: "Votre tuteur" },
  { shop: "une bijouterie", product: "une montre connectée", manager: "La directrice de la boutique" },
  { shop: "un magasin de jeux vidéo", product: "une console de salon", manager: "Le gérant" },
  { shop: "un fleuriste", product: "un grand bouquet de fleurs exotiques", manager: "Votre maître d'apprentissage" },
  { shop: "une papeterie", product: "un lot de stylos plume haut de gamme", manager: "Le chef d'entreprise" },
  { shop: "un magasin de bricolage", product: "une perceuse sans fil", manager: "La responsable du rayon outillage" },
];

export const generateQuestionsForExercise = (
  exerciseId: ExerciseId,
  difficulty: Difficulty,
  count: number = 5
): Question[] => {
  const questions: Question[] = [];

  for (let i = 0; i < count; i++) {
    const scenarioMeta = randomChoice(SCENARIOS);
    const id = `ex-${exerciseId}-${difficulty}-${i}-${Math.random().toString(36).substr(2, 5)}`;

    switch (exerciseId) {
      case 1: {
        // Ex 1: PA HT, PV HT, MARGE
        // PV HT = PA HT + MARGE / PA HT = PV HT - MARGE / MARGE = PV HT - PA HT
        // Let's pick a random sub-type: A (find PV HT), B (find PA HT), C (find MARGE)
        const subType = randomChoice(['A', 'B', 'C']);
        const pa_ht = getRandomNumber(20, 150, difficulty);
        const marge_val = getRandomNumber(10, 80, difficulty);
        const pv_ht = roundToTwo(pa_ht + marge_val);

        if (subType === 'A') {
          // Find PV HT
          questions.push({
            id,
            scenario: `Dans ${scenarioMeta.shop}, ${scenarioMeta.manager} vient d'acheter ${scenarioMeta.product} au prix d'achat de ${pa_ht.toFixed(2)} € HT. Il souhaite appliquer une marge commerciale de ${marge_val.toFixed(2)} €.`,
            givenValues: [
              { label: "Prix d'Achat (PA HT)", value: `${pa_ht.toFixed(2)} €`, acronym: 'PA HT' },
              { label: "Marge Commerciale (MARGE)", value: `${marge_val.toFixed(2)} €`, acronym: 'MARGE' },
            ],
            targetAcronym: 'PV HT',
            correctAnswer: pv_ht,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PV HT = PA HT + MARGE",
                calc: `${pa_ht.toFixed(2)} € + ${marge_val.toFixed(2)} €`,
                result: `${pv_ht.toFixed(2)} €`
              }
            ],
            hintText: "PV HT = PA HT + MARGE"
          });
        } else if (subType === 'B') {
          // Find PA HT
          questions.push({
            id,
            scenario: `Pour ${scenarioMeta.product} vendu dans ${scenarioMeta.shop}, le gérant a fixé un prix de vente de ${pv_ht.toFixed(2)} € HT. La marge commerciale convenue est de ${marge_val.toFixed(2)} €.`,
            givenValues: [
              { label: "Prix de Vente (PV HT)", value: `${pv_ht.toFixed(2)} €`, acronym: 'PV HT' },
              { label: "Marge Commerciale (MARGE)", value: `${marge_val.toFixed(2)} €`, acronym: 'MARGE' },
            ],
            targetAcronym: 'PA HT',
            correctAnswer: pa_ht,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PA HT = PV HT - MARGE",
                calc: `${pv_ht.toFixed(2)} € - ${marge_val.toFixed(2)} €`,
                result: `${pa_ht.toFixed(2)} €`
              }
            ],
            hintText: "PA HT = PV HT - MARGE"
          });
        } else {
          // Find MARGE
          questions.push({
            id,
            scenario: `Dans ${scenarioMeta.shop}, un produit acheté à un fournisseur pour ${pa_ht.toFixed(2)} € HT est revendu au tarif de ${pv_ht.toFixed(2)} € HT aux clients.`,
            givenValues: [
              { label: "Prix de Vente (PV HT)", value: `${pv_ht.toFixed(2)} €`, acronym: 'PV HT' },
              { label: "Prix d'Achat (PA HT)", value: `${pa_ht.toFixed(2)} €`, acronym: 'PA HT' },
            ],
            targetAcronym: 'MARGE',
            correctAnswer: marge_val,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "MARGE = PV HT - PA HT",
                calc: `${pv_ht.toFixed(2)} € - ${pa_ht.toFixed(2)} €`,
                result: `${marge_val.toFixed(2)} €`
              }
            ],
            hintText: "MARGE = PV HT - PA HT"
          });
        }
        break;
      }

      case 2: {
        // Ex 2: Passer du PV HT au PV TTC
        // Rates of TVA: 20% or 10% for easy, 5.5% or 20% for medium and hard.
        const tvaRatePercentage = difficulty === 'easy' ? randomChoice([20, 10]) : randomChoice([20, 10, 5.5]);
        const tvaRate = tvaRatePercentage / 100;
        
        const pv_ht = getRandomNumber(15, 200, difficulty);
        const tva_amount = roundToTwo(pv_ht * tvaRate);
        const pv_ttc = roundToTwo(pv_ht + tva_amount);

        const subType = randomChoice(['A', 'B', 'C', 'D', 'E']);

        if (subType === 'A') {
          // Find Montant TVA
          questions.push({
            id,
            scenario: `Dans ${scenarioMeta.shop}, ${scenarioMeta.manager} doit calculer la taxe d'un article affiché à un prix hors taxe de ${pv_ht.toFixed(2)} € HT. Le taux de TVA applicable est de ${tvaRatePercentage} %.`,
            givenValues: [
              { label: "Prix de Vente (PV HT)", value: `${pv_ht.toFixed(2)} €`, acronym: 'PV HT' },
              { label: "Taux TVA", value: `${tvaRatePercentage} %`, acronym: 'Taux TVA' },
            ],
            targetAcronym: 'TVA Montant',
            correctAnswer: tva_amount,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "Montant TVA = PV HT x Taux TVA",
                calc: `${pv_ht.toFixed(2)} € x ${tvaRate}`,
                result: `${tva_amount.toFixed(2)} €`
              }
            ],
            hintText: "Montant TVA = PV HT x (Taux TVA % / 100)"
          });
        } else if (subType === 'B') {
          // Find PV TTC (given PV HT and TVA Montant)
          questions.push({
            id,
            scenario: `Dans ${scenarioMeta.shop}, un article a un prix de vente hors taxe de ${pv_ht.toFixed(2)} €. La taxe sur la valeur ajoutée collectée sur ce produit s'élève à ${tva_amount.toFixed(2)} €.`,
            givenValues: [
              { label: "Prix de Vente (PV HT)", value: `${pv_ht.toFixed(2)} €`, acronym: 'PV HT' },
              { label: "Montant TVA", value: `${tva_amount.toFixed(2)} €`, acronym: 'TVA Montant' },
            ],
            targetAcronym: 'PV TTC',
            correctAnswer: pv_ttc,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PV TTC = PV HT + Montant TVA",
                calc: `${pv_ht.toFixed(2)} € + ${tva_amount.toFixed(2)} €`,
                result: `${pv_ttc.toFixed(2)} €`
              }
            ],
            hintText: "PV TTC = PV HT + Montant TVA"
          });
        } else if (subType === 'C') {
          // Find PV HT (given PV TTC and TVA Montant)
          questions.push({
            id,
            scenario: `Le ticket de caisse de ${scenarioMeta.product} vendu chez ${scenarioMeta.shop} indique un prix de vente de ${pv_ttc.toFixed(2)} € TTC. Le montant exact de la TVA inclus est de ${tva_amount.toFixed(2)} €.`,
            givenValues: [
              { label: "Prix de Vente (PV TTC)", value: `${pv_ttc.toFixed(2)} €`, acronym: 'PV TTC' },
              { label: "Montant TVA", value: `${tva_amount.toFixed(2)} €`, acronym: 'TVA Montant' },
            ],
            targetAcronym: 'PV HT',
            correctAnswer: pv_ht,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PV HT = PV TTC - Montant TVA",
                calc: `${pv_ttc.toFixed(2)} € - ${tva_amount.toFixed(2)} €`,
                result: `${pv_ht.toFixed(2)} €`
              }
            ],
            hintText: "PV HT = PV TTC - Montant TVA"
          });
        } else if (subType === 'D') {
          // Find PV TTC directly with Taux TVA
          questions.push({
            id,
            scenario: `${scenarioMeta.manager} de chez ${scenarioMeta.shop} désire étiqueter un produit à ${pv_ht.toFixed(2)} € HT. Le taux de TVA en vigueur est de ${tvaRatePercentage} %. Déterminez le prix TTC.`,
            givenValues: [
              { label: "Prix de Vente (PV HT)", value: `${pv_ht.toFixed(2)} €`, acronym: 'PV HT' },
              { label: "Taux TVA", value: `${tvaRatePercentage} %`, acronym: 'Taux TVA' },
            ],
            targetAcronym: 'PV TTC',
            correctAnswer: pv_ttc,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PV TTC = PV HT x (1 + Taux TVA)",
                calc: `${pv_ht.toFixed(2)} € x (1 + ${tvaRate})`,
                result: `${pv_ttc.toFixed(2)} €`
              }
            ],
            hintText: "PV TTC = PV HT x (1 + Taux TVA / 100)"
          });
        } else {
          // Find PV HT directly from PV TTC and Taux TVA
          questions.push({
            id,
            scenario: `Dans ${scenarioMeta.shop}, ${scenarioMeta.product} est exposé en vitrine au prix public de ${pv_ttc.toFixed(2)} € TTC. La taxe sur ce type de produit s'élève à ${tvaRatePercentage} %.`,
            givenValues: [
              { label: "Prix de Vente (PV TTC)", value: `${pv_ttc.toFixed(2)} €`, acronym: 'PV TTC' },
              { label: "Taux TVA", value: `${tvaRatePercentage} %`, acronym: 'Taux TVA' },
            ],
            targetAcronym: 'PV HT',
            correctAnswer: pv_ht,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PV HT = PV TTC ÷ (1 + Taux TVA)",
                calc: `${pv_ttc.toFixed(2)} € ÷ (1 + ${tvaRate})`,
                result: `${pv_ht.toFixed(2)} €`
              }
            ],
            hintText: "PV HT = PV TTC ÷ (1 + Taux TVA / 100)"
          });
        }
        break;
      }

      case 3: {
        // Ex 3: Coefficient Multiplicateur (CM)
        // CM = PV TTC ÷ PA HT | PV TTC = PA HT x CM | PA HT = PV TTC ÷ CM
        const subType = randomChoice(['A', 'B', 'C']);

        // Let's generate simple coefficients: e.g. 1.2, 1.4, 1.5, 1.8, 2.0, 2.5
        const cm = difficulty === 'easy' 
          ? randomChoice([1.5, 2.0, 2.5]) 
          : difficulty === 'medium' 
            ? randomChoice([1.2, 1.4, 1.6, 1.8]) 
            : roundToTwo(Math.random() * (2.8 - 1.15) + 1.15);

        const pa_ht = getRandomNumber(10, 100, difficulty);
        const pv_ttc = roundToTwo(pa_ht * cm);

        if (subType === 'A') {
          // Find CM
          questions.push({
            id,
            scenario: `Un lot de marchandises dans ${scenarioMeta.shop} est acheté ${pa_ht.toFixed(2)} € HT au grossiste et revendu final à ${pv_ttc.toFixed(2)} € TTC en rayon.`,
            givenValues: [
              { label: "Prix de Vente (PV TTC)", value: `${pv_ttc.toFixed(2)} €`, acronym: 'PV TTC' },
              { label: "Prix d'Achat (PA HT)", value: `${pa_ht.toFixed(2)} €`, acronym: 'PA HT' },
            ],
            targetAcronym: 'CM',
            correctAnswer: cm,
            answerUnit: '',
            explanationSteps: [
              {
                formula: "CM = PV TTC ÷ PA HT",
                calc: `${pv_ttc.toFixed(2)} € ÷ ${pa_ht.toFixed(2)} €`,
                result: `${cm}`
              }
            ],
            hintText: "CM = PV TTC ÷ PA HT"
          });
        } else if (subType === 'B') {
          // Find PV TTC with CM and PA HT
          questions.push({
            id,
            scenario: `Un produit acheté ${pa_ht.toFixed(2)} € HT par ${scenarioMeta.manager} de chez ${scenarioMeta.shop} se voit appliquer un coefficient multiplicateur de ${cm.toFixed(2)} pour fixer son prix public.`,
            givenValues: [
              { label: "Prix d'Achat (PA HT)", value: `${pa_ht.toFixed(2)} €`, acronym: 'PA HT' },
              { label: "Coefficient Multiplicateur (CM)", value: `${cm.toFixed(2)}`, acronym: 'CM' },
            ],
            targetAcronym: 'PV TTC',
            correctAnswer: pv_ttc,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PV TTC = PA HT x CM",
                calc: `${pa_ht.toFixed(2)} € x ${cm.toFixed(2)}`,
                result: `${pv_ttc.toFixed(2)} €`
              }
            ],
            hintText: "PV TTC = PA HT x CM"
          });
        } else {
          // Find PA HT with PV TTC and CM
          questions.push({
            id,
            scenario: `Dans ${scenarioMeta.shop}, ${scenarioMeta.product} est commercialisé à ${pv_ttc.toFixed(2)} € TTC. On sait que l'entreprise applique un coefficient multiplicateur de ${cm.toFixed(2)} sur son prix d'achat grossiste.`,
            givenValues: [
              { label: "Prix de Vente (PV TTC)", value: `${pv_ttc.toFixed(2)} €`, acronym: 'PV TTC' },
              { label: "Coefficient Multiplicateur (CM)", value: `${cm.toFixed(2)}`, acronym: 'CM' },
            ],
            targetAcronym: 'PA HT',
            correctAnswer: pa_ht,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PA HT = PV TTC ÷ CM",
                calc: `${pv_ttc.toFixed(2)} € ÷ ${cm.toFixed(2)}`,
                result: `${pa_ht.toFixed(2)} €`
              }
            ],
            hintText: "PA HT = PV TTC ÷ CM"
          });
        }
        break;
      }

      case 4: {
        // Ex 4: Taux de Marge (base PA HT)
        // Taux MarGE = (MARGE ÷ PA HT) x 100
        // MARGE = PA HT x Taux de MarGE
        // PA HT = MARGE ÷ Taux MarGE
        // PA HT = PV HT ÷ (1 + Taux MarGE)
        const subType = randomChoice(['A', 'B', 'C', 'D']);
        
        const rateMargePercentage = difficulty === 'easy'
          ? randomChoice([20, 25, 40, 50, 100])
          : difficulty === 'medium'
            ? randomChoice([15, 30, 35, 45, 60])
            : roundToTwo(Math.random() * (85 - 12) + 12);

        const pa_ht = getRandomNumber(15, 120, difficulty);
        const marge_val = roundToTwo(pa_ht * (rateMargePercentage / 100));
        const pv_ht = roundToTwo(pa_ht + marge_val);

        if (subType === 'A') {
          // Find Taux MarGE
          questions.push({
            id,
            scenario: `Un produit acheté ${pa_ht.toFixed(2)} € HT est revendu après application d'une marge brute de ${marge_val.toFixed(2)} € dans ${scenarioMeta.shop}.`,
            givenValues: [
              { label: "Prix d'Achat (PA HT)", value: `${pa_ht.toFixed(2)} €`, acronym: 'PA HT' },
              { label: "Marge Commerciale (MARGE)", value: `${marge_val.toFixed(2)} €`, acronym: 'MARGE' },
            ],
            targetAcronym: 'Taux de Marge',
            correctAnswer: rateMargePercentage,
            answerUnit: '%',
            explanationSteps: [
              {
                formula: "Taux de Marge = (MARGE ÷ PA HT) x 100",
                calc: `(${marge_val.toFixed(2)} € ÷ ${pa_ht.toFixed(2)} €) x 100`,
                result: `${rateMargePercentage}%`
              }
            ],
            hintText: "Taux de Marge = (MARGE ÷ PA HT) x 100"
          });
        } else if (subType === 'B') {
          // Find MARGE
          questions.push({
            id,
            scenario: `Le chef de produit de ${scenarioMeta.shop} achète un article à ${pa_ht.toFixed(2)} € HT. Il décide d'appliquer un taux de marge de ${rateMargePercentage} %. Calculer sa marge brute.`,
            givenValues: [
              { label: "Prix d'Achat (PA HT)", value: `${pa_ht.toFixed(2)} €`, acronym: 'PA HT' },
              { label: "Taux de Marge", value: `${rateMargePercentage} %`, acronym: 'Taux de Marge' },
            ],
            targetAcronym: 'MARGE',
            correctAnswer: marge_val,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "MARGE = PA HT x Taux de Marge",
                calc: `${pa_ht.toFixed(2)} € x ${rateMargePercentage / 100}`,
                result: `${marge_val.toFixed(2)} €`
              }
            ],
            hintText: "MARGE = PA HT x (Taux de Marge / 100)"
          });
        } else if (subType === 'C') {
          // Find PA HT from MARGE and Taux de Marge
          questions.push({
            id,
            scenario: `Dans ${scenarioMeta.shop}, un responsable affiche une marge brute de ${marge_val.toFixed(2)} € sur un article, ce qui correspond à un taux de marge de ${rateMargePercentage} % appliqué au fournisseur.`,
            givenValues: [
              { label: "Marge Commerciale (MARGE)", value: `${marge_val.toFixed(2)} €`, acronym: 'MARGE' },
              { label: "Taux de Marge", value: `${rateMargePercentage} %`, acronym: 'Taux de Marge' },
            ],
            targetAcronym: 'PA HT',
            correctAnswer: pa_ht,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PA HT = MARGE ÷ Taux de Marge",
                calc: `${marge_val.toFixed(2)} € ÷ (${rateMargePercentage / 100})`,
                result: `${pa_ht.toFixed(2)} €`
              }
            ],
            hintText: "PA HT = MARGE ÷ (Taux de Marge / 100)"
          });
        } else {
          // Find PA HT from PV HT and Taux de Marge
          questions.push({
            id,
            scenario: `Nous connaissons le prix de vente final hors taxes: ${pv_ht.toFixed(2)} € HT pour ${scenarioMeta.product} chez ${scenarioMeta.shop}. Le taux de marge appliqué par le pôle d'achat est de ${rateMargePercentage} %.`,
            givenValues: [
              { label: "Prix de Vente (PV HT)", value: `${pv_ht.toFixed(2)} €`, acronym: 'PV HT' },
              { label: "Taux de Marge", value: `${rateMargePercentage} %`, acronym: 'Taux de Marge' },
            ],
            targetAcronym: 'PA HT',
            correctAnswer: pa_ht,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PA HT = PV HT ÷ (1 + Taux de Marge)",
                calc: `${pv_ht.toFixed(2)} € ÷ (1 + ${rateMargePercentage / 100})`,
                result: `${pa_ht.toFixed(2)} €`
              }
            ],
            hintText: "PA HT = PV HT ÷ (1 + Taux de Marge / 100)"
          });
        }
        break;
      }

      case 5: {
        // Ex 5: Taux de Marque (base PV HT)
        // Taux de MarQUE = MARGE ÷ PV HT
        // MARGE = PV HT x Taux de MarQUE
        // PV HT = MARGE ÷ Taux de MarQUE
        // PV HT = PA HT ÷ (1 - Taux MarQUE)
        const subType = randomChoice(['A', 'B', 'C', 'D']);
        
        // Taux de marque is usually strict lower than 100%. Usually between 10% and 60%
        const rateMarquePercentage = difficulty === 'easy'
          ? randomChoice([20, 25, 40, 50])
          : difficulty === 'medium'
            ? randomChoice([10, 15, 30, 35, 45, 60])
            : roundToTwo(Math.random() * (55 - 8) + 8);

        const pv_ht = getRandomNumber(30, 200, difficulty);
        const marge_val = roundToTwo(pv_ht * (rateMarquePercentage / 100));
        const pa_ht = roundToTwo(pv_ht - marge_val);

        if (subType === 'A') {
          // Find Taux de Marque
          questions.push({
            id,
            scenario: `Dans ${scenarioMeta.shop}, ${scenarioMeta.product} est proposé à la clientèle au prix de ${pv_ht.toFixed(2)} € HT. La marge que réalise l'enseigne est de ${marge_val.toFixed(2)} €.`,
            givenValues: [
              { label: "Prix de Vente (PV HT)", value: `${pv_ht.toFixed(2)} €`, acronym: 'PV HT' },
              { label: "Marge Commerciale (MARGE)", value: `${marge_val.toFixed(2)} €`, acronym: 'MARGE' },
            ],
            targetAcronym: 'Taux de Marque',
            correctAnswer: rateMarquePercentage,
            answerUnit: '%',
            explanationSteps: [
              {
                formula: "Taux de Marque = (MARGE ÷ PV HT) x 100",
                calc: `(${marge_val.toFixed(2)} € ÷ ${pv_ht.toFixed(2)} €) x 100`,
                result: `${rateMarquePercentage}%`
              }
            ],
            hintText: "Taux de Marque = (MARGE ÷ PV HT) x 100"
          });
        } else if (subType === 'B') {
          // Find MARGE from PV HT & Taux de Marque
          questions.push({
            id,
            scenario: `Un commerçant de chez ${scenarioMeta.shop} vend un produit ${pv_ht.toFixed(2)} € HT avec l'objectif de dégager un taux de marque de ${rateMarquePercentage} %.`,
            givenValues: [
              { label: "Prix de Vente (PV HT)", value: `${pv_ht.toFixed(2)} €`, acronym: 'PV HT' },
              { label: "Taux de Marque", value: `${rateMarquePercentage} %`, acronym: 'Taux de Marque' },
            ],
            targetAcronym: 'MARGE',
            correctAnswer: marge_val,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "MARGE = PV HT x Taux de Marque",
                calc: `${pv_ht.toFixed(2)} € x ${rateMarquePercentage / 100}`,
                result: `${marge_val.toFixed(2)} €`
              }
            ],
            hintText: "MARGE = PV HT x (Taux de Marque / 100)"
          });
        } else if (subType === 'C') {
          // Find PV HT from MARGE & Taux de Marque
          questions.push({
            id,
            scenario: `Pour rentabiliser l'activité de ${scenarioMeta.shop}, un nouveau produit doit offrir une marge de ${marge_val.toFixed(2)} € avec un taux de marque visé de ${rateMarquePercentage} %.`,
            givenValues: [
              { label: "Marge Commerciale (MARGE)", value: `${marge_val.toFixed(2)} €`, acronym: 'MARGE' },
              { label: "Taux de Marque", value: `${rateMarquePercentage} %`, acronym: 'Taux de Marque' },
            ],
            targetAcronym: 'PV HT',
            correctAnswer: pv_ht,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PV HT = MARGE ÷ Taux de Marque",
                calc: `${marge_val.toFixed(2)} € ÷ (${rateMarquePercentage / 100})`,
                result: `${pv_ht.toFixed(2)} €`
              }
            ],
            hintText: "PV HT = MARGE ÷ (Taux de Marque / 100)"
          });
        } else {
          // Find PV HT from PA HT & Taux de Marque
          questions.push({
            id,
            scenario: `${scenarioMeta.manager} de chez ${scenarioMeta.shop} achète un article à ${pa_ht.toFixed(2)} € HT. Il applique un taux de marque standard de ${rateMarquePercentage} % pour déterminer le prix de revente.`,
            givenValues: [
              { label: "Prix d'Achat (PA HT)", value: `${pa_ht.toFixed(2)} €`, acronym: 'PA HT' },
              { label: "Taux de Marque", value: `${rateMarquePercentage} %`, acronym: 'Taux de Marque' },
            ],
            targetAcronym: 'PV HT',
            correctAnswer: pv_ht,
            answerUnit: '€',
            explanationSteps: [
              {
                formula: "PV HT = PA HT ÷ (1 - Taux de Marque)",
                calc: `${pa_ht.toFixed(2)} € ÷ (1 - ${rateMarquePercentage / 100})`,
                result: `${pv_ht.toFixed(2)} €`
              }
            ],
            hintText: "PV HT = PA HT ÷ (1 - Taux de Marque / 100)"
          });
        }
        break;
      }
    }
  }

  return questions.map((q) => ({ ...q, exerciseId }));
};

export const generateEvaluationQuestions = (difficulty: Difficulty): Question[] => {
  const allQuestions: Question[] = [];
  const exerciseIds: ExerciseId[] = [1, 2, 3, 4, 5];

  for (const exId of exerciseIds) {
    const qs = generateQuestionsForExercise(exId, difficulty, 2);
    allQuestions.push(...qs);
  }

  return allQuestions;
};

export const EXERCISES_METADATA = [
  {
    id: 1 as ExerciseId,
    title: "1. Du PA HT au PV HT",
    subtitle: "Maîtriser la base de la marge",
    description: "Apprenez à calculer le prix de vente hors taxe à partir du coût d'achat et de la marge brute ajoutée, et vice-versa.",
    formulas: [
      "PV HT = PA HT + MARGE",
      "PA HT = PV HT - MARGE",
      "MARGE = PV HT - PA HT"
    ]
  },
  {
    id: 2 as ExerciseId,
    title: "2. Du PV HT au PV TTC",
    subtitle: "Intégrer le calcul de la TVA",
    description: "Multiples scénarios d'application de la Taxe sur la Valeur Ajoutée (TVA) nationale pour calculer les prix TTC et HT.",
    formulas: [
      "Montant TVA = PV HT x Taux TVA",
      "PV TTC = PV HT + Montant TVA",
      "PV HT = PV TTC - Montant TVA",
      "PV TTC = PV HT x (1 + Taux TVA)",
      "PV HT = PV TTC ÷ (1 + Taux TVA)"
    ]
  },
  {
    id: 3 as ExerciseId,
    title: "3. Coefficient Multiplicateur",
    subtitle: "Raccourcis de calcul direct",
    description: "Pratiquez l'utilisation du Coefficient Multiplicateur (CM) pour passer instantanément du prix d'achat au prix TTC.",
    formulas: [
      "CM = PV TTC ÷ PA HT",
      "PV TTC = PA HT x CM",
      "PA HT = PV TTC ÷ CM"
    ]
  },
  {
    id: 4 as ExerciseId,
    title: "4. Taux de Marge commerciale",
    subtitle: "Calcul basé sur le prix d'achat",
    description: "Déterminez et manipulez le taux de marge, qui représente le pourcentage de gain calculé par rapport au coût de revient.",
    formulas: [
      "Taux Marge = (MARGE ÷ PA HT) x 100",
      "MARGE = PA HT x Taux de Marge",
      "PA HT = MARGE ÷ Taux Marge",
      "PA HT = PV HT ÷ (1 + Taux Marge)"
    ]
  },
  {
    id: 5 as ExerciseId,
    title: "5. Taux de Marque commerciale",
    subtitle: "Calcul basé sur le prix de vente",
    description: "Manipulez le taux de marque, qui mesure la part de la marge commerciale dans le prix de vente final de l'article.",
    formulas: [
      "Taux Marque = (MARGE ÷ PV HT) x 100",
      "MARGE = PV HT x Taux Marque",
      "PV HT = MARGE ÷ Taux Marque",
      "PV HT = PA HT ÷ (1 - Taux Marque)"
    ]
  }
];
