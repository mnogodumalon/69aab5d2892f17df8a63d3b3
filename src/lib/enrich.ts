import type { EnrichedStrassenschadenmeldung } from '@/types/enriched';
import type { Schadenskategorien, Strassenschadenmeldung } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface StrassenschadenmeldungMaps {
  schadenskategorienMap: Map<string, Schadenskategorien>;
}

export function enrichStrassenschadenmeldung(
  strassenschadenmeldung: Strassenschadenmeldung[],
  maps: StrassenschadenmeldungMaps
): EnrichedStrassenschadenmeldung[] {
  return strassenschadenmeldung.map(r => ({
    ...r,
    schadenskategorieName: resolveDisplay(r.fields.schadenskategorie, maps.schadenskategorienMap, 'kategorie_name'),
  }));
}
