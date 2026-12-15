/**
 * Catàleg curricular d'iaDaina (v0.1.0-Alpha.1).
 */
export const OPERACIONS_DISPONIBLES = [
  { id: "sumes", nom: "Sumes" },
  { id: "restes", nom: "Restes" },
  { id: "multiplicacions", nom: "Multiplicacions" },
  { id: "divisions", nom: "Divisions" }
];

export const DENOMINADORS_DISPONIBLES = [
  { id: "igual", nom: "Igual" },
  { id: "diferent", nom: "Diferent" }
];

export const CATALEG_EDUCATIU = {
  infantil: {
    id: "infantil",
    nom: "Infantil (I3-I5)",
    teMateries: false,
    exercicis: [
      { id: "dibuix-animat", nom: "Dibuix animat", demoTipus: "dibuix" },
      { id: "lectoescriptura", nom: "Lectoescriptura", demoTipus: null }
    ]
  },

  primaria: {
    id: "primaria",
    nom: "Primària",
    teMateries: true,
    materies: {
      llengua: {
        id: "llengua",
        nom: "Llengua Catalana",
        exercicis: [
          { id: "accentuacio-paraules", nom: "Accentuació de paraules", demoTipus: null },
          { id: "accents-diacritics", nom: "Accents diacrítics", demoTipus: null },
          { id: "diftongs-hiats", nom: "Diftongs i hiats", demoTipus: null },
          { id: "regla-duc", nom: "Regla del DUC", demoTipus: null }
        ]
      },
      matematiques: {
        id: "matematiques",
        nom: "Matemàtiques",
        exercicis: [
          { id: "concepte-udc", nom: "Concepte UDC (Unitats, Desenes i Centenes)", demoTipus: null },
          { id: "factors-primers", nom: "Descomposició en factors primers", demoTipus: null },
          { id: "mcm-mcd", nom: "Mínim Comú Múltiple (m.c.m.) i Màxim Comú Divisor (M.C.D.)", demoTipus: null },
          { id: "operacions-nombres", nom: "Operacions amb nombres", demoTipus: null, teOperacions: true },
          { id: "operacions-fraccions", nom: "Operacions amb fraccions", demoTipus: null, teOperacions: true, teDenominadorEnSumaResta: true }
        ]
      }
    }
  },

  eso: {
    id: "eso",
    nom: "ESO",
    teMateries: true,
    materies: {
      llengua: {
        id: "llengua",
        nom: "Llengua Catalana",
        exercicis: [
          { id: "analisi-sintactica", nom: "Anàlisi sintàctica (Arbre sintàctic descendent)", demoTipus: null }
        ]
      },
      matematiques: {
        id: "matematiques",
        nom: "Matemàtiques",
        exercicis: [
          { id: "equacions-1r-2n", nom: "Equacions de 1r i 2n grau", demoTipus: null },
          { id: "operacions-polinomis", nom: "Operacions amb polinomis", demoTipus: null },
          { id: "sistemes-equacions", nom: "Sistemes d'equacions lineals (2 incògnites)", demoTipus: null }
        ]
      }
    }
  },

  batxillerat: {
    id: "batxillerat",
    nom: "Batxillerat",
    teMateries: true,
    materies: {
      matematiques: {
        id: "matematiques",
        nom: "Matemàtiques",
        exercicis: [
          { id: "derivades", nom: "Derivades pas a pas", demoTipus: null },
          { id: "integrals", nom: "Integrals pas a pas", demoTipus: null }
        ]
      }
    }
  }
};
