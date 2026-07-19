/**
 * Outils de calcul de la Paie aux normes de la République de Côte d'Ivoire (DGI & CNPS 2024)
 */

/**
 * Calcule l'ancienneté en années à partir de la date d'embauche.
 * @param {string} dateEmbauche - Date au format 'YYYY-MM-DD'
 * @returns {number} Nombre d'années complètes d'ancienneté
 */
export const calculateSeniority = (dateEmbauche) => {
  if (!dateEmbauche) return 0;
  const embauche = new Date(dateEmbauche);
  const now = new Date();
  
  // Validation de la date
  if (isNaN(embauche.getTime())) return 0;

  let diffYears = now.getFullYear() - embauche.getFullYear();
  const diffMonths = now.getMonth() - embauche.getMonth();
  if (diffMonths < 0 || (diffMonths === 0 && now.getDate() < embauche.getDate())) {
    diffYears--;
  }
  return Math.max(0, diffYears);
};

/**
 * Calcule le nombre de parts pour le quotient familial Ivoirien (limité à 5 parts max).
 * @param {string} situationMatrimoniale - 'Célibataire', 'Marié', 'Divorcé', 'Veuf'
 * @param {number} nbEnfants - Nombre d'enfants à charge
 * @returns {number} Nombre de parts
 */
export const calculateParts = (situationMatrimoniale, nbEnfants) => {
  const enfants = Math.max(0, parseInt(nbEnfants) || 0);
  const situation = situationMatrimoniale || 'Célibataire';
  let parts = 1;

  if (situation === 'Marié') {
    parts = 2 + (enfants * 0.5);
  } else if (situation === 'Veuf') {
    if (enfants > 0) {
      parts = 2 + (enfants * 0.5); // Équivalent aux parts d'un couple marié s'il y a des enfants
    } else {
      parts = 1;
    }
  } else { // Célibataire ou Divorcé
    if (enfants > 0) {
      // 1.5 parts pour le parent célibataire + 0.5 part par enfant à charge (donc 2 parts pour 1 enfant)
      parts = 1.5 + (enfants * 0.5);
    } else {
      parts = 1;
    }
  }
  
  // Limite légale en Côte d'Ivoire de 5 parts max
  return Math.min(5, parts);
};

/**
 * Calcule la Réduction d'Impôt pour Charges de Famille (RICF).
 * @param {number} parts - Nombre de parts
 * @returns {number} Montant de la réduction en FCFA
 */
export const calculateRICF = (parts) => {
  // En Côte d'Ivoire, depuis 2024, la RICF est de 5 500 FCFA par demi-part au-delà de la 1ère part.
  // Ce qui donne 11 000 FCFA par part entière au-delà de 1.
  return Math.max(0, Math.round((parts - 1) * 11000));
};

/**
 * Calcule l'impôt ITS (Impôt unique sur les Traitements et Salaires) brut progressif par tranches mensuelles.
 * @param {number} salaireBrutImposable - Assiette de l'impôt
 * @returns {number} Impôt brut en FCFA
 */
export const calculateITSBrut = (salaireBrutImposable) => {
  const base = Math.max(0, Math.round(salaireBrutImposable));
  let tax = 0;

  if (base <= 75000) {
    tax = 0;
  } else if (base <= 240000) {
    tax = (base - 75000) * 0.16;
  } else if (base <= 800000) {
    tax = (240000 - 75000) * 0.16 + (base - 240000) * 0.21;
  } else if (base <= 2400000) {
    tax = (240000 - 75000) * 0.16 + (800000 - 240000) * 0.21 + (base - 800000) * 0.24;
  } else if (base <= 8000000) {
    tax = (240000 - 75000) * 0.16 + (800000 - 240000) * 0.21 + (2400000 - 800000) * 0.24 + (base - 2400000) * 0.28;
  } else {
    tax = (240000 - 75000) * 0.16 + (800000 - 240000) * 0.21 + (2400000 - 800000) * 0.24 + (8000000 - 2400000) * 0.28 + (base - 8000000) * 0.32;
  }

  return Math.round(tax);
};

/**
 * Calcule tous les éléments de la fiche de paie d'un employé.
 * @param {object} emp - Employé avec ses informations de salaire et familiales
 * @returns {object} Éléments détaillés de paie
 */
/**
 * Calcule tous les éléments de la fiche de paie d'un employé.
 * @param {object} emp - Employé avec ses informations de salaire et familiales
 * @param {number} advanceDeduction - Montant des avances ou retenues à déduire ce mois
 * @returns {object} Éléments détaillés de paie
 */
export const calculateDetailedPaie = (emp, advanceDeduction = 0) => {
  const base = emp.salaireBase || 0;
  
  // 1. Prime d'Ancienneté (CCI Côte d'Ivoire : 1% par an après 2 ans)
  const seniorityYears = calculateSeniority(emp.dateEmbauche);
  const primeAnc = seniorityYears >= 2 ? Math.round(base * (seniorityYears / 100)) : 0;
  
  // 2. Indemnités
  const transport = 30000; // Indemnité de transport obligatoire (Abidjan)
  const logement = Math.round(base * 0.15); // Indemnité de logement standard (15%)
  const risque = (emp.departement === 'Sécurité' || emp.departement === 'BTP') ? 25000 : 0;
  
  // 3. Salaire Brut Total
  const brutTotal = base + primeAnc + transport + logement + risque;
  
  // Exemption Transport en Côte d'Ivoire (non imposable & non cotisable jusqu'à 30 000 FCFA)
  const transportExempte = Math.min(transport, 30000);
  
  // 4. Assiette Fiscale et Sociale (Salaire Brut Imposable)
  const brutImposable = brutTotal - transportExempte;
  
  // 5. CNPS Salariale (6.3% Retraite, Plafond mensuel de 3 375 000 FCFA depuis 2023)
  const cnpsBase = Math.min(brutImposable, 3375000);
  const cnpsSalarial = Math.round(cnpsBase * 0.063);
  
  // 6. CNPS Patronale
  // - Retraite Régime Général : 7.7% (plafond 3 375 000 FCFA)
  // - Prestations Familiales : 5.75% (plafond 70 000 FCFA)
  // - Accidents du Travail : 3% (plafond 70 000 FCFA, taux standard moyen)
  const cnpsPatronalRetraite = cnpsBase * 0.077;
  const cnpsPatronalPF = Math.min(brutImposable, 70000) * 0.0575;
  const cnpsPatronalAT = Math.min(brutImposable, 70000) * 0.03;
  const cnpsPatronal = Math.round(cnpsPatronalRetraite + cnpsPatronalPF + cnpsPatronalAT);
  
  // 7. Taxes Patronales Directes (DGI Côte d'Ivoire)
  // - ITS Patronal: 1.2% pour les ivoiriens, 12% pour les expatriés
  const isExpat = emp.nationalite === 'Expatrié';
  const tauxItsPatronal = isExpat ? 0.12 : 0.012;
  const itsPatronal = Math.round(brutImposable * tauxItsPatronal);
  const taxeApprentissage = Math.round(brutImposable * 0.004); // TA 0.4%
  const fdfp = Math.round(brutImposable * 0.006); // FDFP 0.6%
  const totalTaxesPatronales = itsPatronal + taxeApprentissage + fdfp;
  
  // 8. Impôts sur Salaires (ITS Salarial 2024)
  const itsBrut = calculateITSBrut(brutImposable);
  const parts = calculateParts(emp.situationMatrimoniale, emp.nbEnfants);
  const ricf = calculateRICF(parts);
  const itsNet = Math.max(0, itsBrut - ricf);
  
  // 9. Salaire Net à Payer (déduction de l'avance sur salaire)
  const avanceSurSalaire = Math.max(0, Math.round(advanceDeduction));
  const netAPayer = Math.max(0, brutTotal - cnpsSalarial - itsNet - avanceSurSalaire);

  return {
    base,
    seniorityYears,
    primeAnc,
    transport,
    transportExempte,
    logement,
    risque,
    brutTotal,
    brutImposable,
    cnpsBase,
    cnpsSalarial,
    cnpsPatronal,
    cnpsPatronalDetails: {
      retraite: Math.round(cnpsPatronalRetraite),
      prestationsFamiliales: Math.round(cnpsPatronalPF),
      accidentTravail: Math.round(cnpsPatronalAT)
    },
    taxesPatronalesDetails: {
      itsPatronal,
      tauxItsPatronal,
      taxeApprentissage,
      fdfp,
      totalTaxesPatronales
    },
    parts,
    itsBrut,
    ricf,
    itsNet,
    avanceSurSalaire,
    netAPayer
  };
};

/**
 * Calcule la Gratification (13ème mois) selon la convention collective ivoirienne (75% du salaire de base).
 */
export const calculateGratification = (salaireBase, tauxPercentage = 75) => {
  return Math.round((salaireBase || 0) * (tauxPercentage / 100));
};

/**
 * Calcule l'Indemnité de Fin de CDD / Précarité (3% de la masse brute totale).
 */
export const calculateIndemnitePrecariteCDD = (totalSalairesBrutsAccumules) => {
  return Math.round((totalSalairesBrutsAccumules || 0) * 0.03);
};

