// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Schadenskategorien {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kategorie_name?: string;
    kategorie_beschreibung?: string;
    prioritaetsstufe?: LookupValue;
  };
}

export interface Strassenschadenmeldung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    schadenskategorie?: string; // applookup -> URL zu 'Schadenskategorien' Record
    schadensbeschreibung?: string;
    schweregrad?: LookupValue;
    standort_gps?: GeoLocation; // { lat, long, info }
    strasse?: string;
    hausnummer?: string;
    postleitzahl?: string;
    stadt?: string;
    foto?: string;
    meldedatum?: string; // Format: YYYY-MM-DD oder ISO String
    melder_vorname?: string;
    melder_nachname?: string;
    melder_email?: string;
    melder_telefon?: string;
  };
}

export const APP_IDS = {
  SCHADENSKATEGORIEN: '69aab5b823cfd635524e3e0f',
  STRASSENSCHADENMELDUNG: '69aab5bc491fe0712c0cfeb5',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  schadenskategorien: {
    prioritaetsstufe: [{ key: "mittel", label: "Mittel" }, { key: "hoch", label: "Hoch" }, { key: "sehr_hoch", label: "Sehr hoch" }, { key: "niedrig", label: "Niedrig" }],
  },
  straßenschadenmeldung: {
    schweregrad: [{ key: "gering", label: "Gering" }, { key: "maessig", label: "Mäßig" }, { key: "erheblich", label: "Erheblich" }, { key: "kritisch", label: "Kritisch" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'schadenskategorien': {
    'kategorie_name': 'string/text',
    'kategorie_beschreibung': 'string/textarea',
    'prioritaetsstufe': 'lookup/select',
  },
  'straßenschadenmeldung': {
    'schadenskategorie': 'applookup/select',
    'schadensbeschreibung': 'string/textarea',
    'schweregrad': 'lookup/select',
    'standort_gps': 'geo',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'postleitzahl': 'string/text',
    'stadt': 'string/text',
    'foto': 'file',
    'meldedatum': 'date/datetimeminute',
    'melder_vorname': 'string/text',
    'melder_nachname': 'string/text',
    'melder_email': 'string/email',
    'melder_telefon': 'string/tel',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateSchadenskategorien = StripLookup<Schadenskategorien['fields']>;
export type CreateStrassenschadenmeldung = StripLookup<Strassenschadenmeldung['fields']>;