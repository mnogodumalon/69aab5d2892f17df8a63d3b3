import type { Strassenschadenmeldung } from './app';

export type EnrichedStrassenschadenmeldung = Strassenschadenmeldung & {
  schadenskategorieName: string;
};
