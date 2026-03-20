import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichStrassenschadenmeldung } from '@/lib/enrich';
import type { EnrichedStrassenschadenmeldung } from '@/types/enriched';
import type { Strassenschadenmeldung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { formatDate } from '@/lib/formatters';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { StrassenschadenmeldungDialog } from '@/components/dialogs/StrassenschadenmeldungDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StatCard } from '@/components/StatCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  IconAlertCircle,
  IconPlus,
  IconPencil,
  IconTrash,
  IconMapPin,
  IconUser,
  IconCalendar,
  IconTag,
  IconAlertTriangle,
  IconShield,
  IconFlame,
  IconActivity,
  IconSearch,
} from '@tabler/icons-react';
import { Input } from '@/components/ui/input';

const SEVERITY_COLUMNS = [
  {
    key: 'gering',
    label: 'Gering',
    icon: <IconShield size={16} className="shrink-0" />,
    color: 'bg-emerald-50 border-emerald-200',
    headerColor: 'bg-emerald-100 text-emerald-800',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  {
    key: 'maessig',
    label: 'Mäßig',
    icon: <IconActivity size={16} className="shrink-0" />,
    color: 'bg-yellow-50 border-yellow-200',
    headerColor: 'bg-yellow-100 text-yellow-800',
    badgeClass: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    dotClass: 'bg-yellow-500',
  },
  {
    key: 'erheblich',
    label: 'Erheblich',
    icon: <IconAlertTriangle size={16} className="shrink-0" />,
    color: 'bg-orange-50 border-orange-200',
    headerColor: 'bg-orange-100 text-orange-800',
    badgeClass: 'bg-orange-100 text-orange-700 border-orange-200',
    dotClass: 'bg-orange-500',
  },
  {
    key: 'kritisch',
    label: 'Kritisch',
    icon: <IconFlame size={16} className="shrink-0" />,
    color: 'bg-red-50 border-red-200',
    headerColor: 'bg-red-100 text-red-800',
    badgeClass: 'bg-red-100 text-red-700 border-red-200',
    dotClass: 'bg-red-500',
  },
  {
    key: '__none__',
    label: 'Ohne Schweregrad',
    icon: <IconTag size={16} className="shrink-0" />,
    color: 'bg-muted/40 border-border',
    headerColor: 'bg-muted text-muted-foreground',
    badgeClass: 'bg-muted text-muted-foreground border-border',
    dotClass: 'bg-muted-foreground',
  },
];

export default function DashboardOverview() {
  const {
    schadenskategorien,
    strassenschadenmeldung,
    schadenskategorienMap,
    loading,
    error,
    fetchAll,
  } = useDashboardData();

  const enrichedMeldungen = enrichStrassenschadenmeldung(strassenschadenmeldung, {
    schadenskategorienMap,
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<EnrichedStrassenschadenmeldung | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EnrichedStrassenschadenmeldung | null>(null);
  const [search, setSearch] = useState('');
  const [filterKategorie, setFilterKategorie] = useState<string>('');

  const filteredMeldungen = useMemo(() => {
    let list = enrichedMeldungen;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (m) =>
          (m.fields.schadensbeschreibung ?? '').toLowerCase().includes(q) ||
          (m.fields.strasse ?? '').toLowerCase().includes(q) ||
          (m.fields.stadt ?? '').toLowerCase().includes(q) ||
          (m.schadenskategorieName ?? '').toLowerCase().includes(q) ||
          (`${m.fields.melder_vorname ?? ''} ${m.fields.melder_nachname ?? ''}`).toLowerCase().includes(q)
      );
    }
    if (filterKategorie) {
      list = list.filter((m) => m.schadenskategorieName === filterKategorie);
    }
    return list;
  }, [enrichedMeldungen, search, filterKategorie]);

  const byColumn = useMemo(() => {
    const map: Record<string, EnrichedStrassenschadenmeldung[]> = {};
    for (const col of SEVERITY_COLUMNS) map[col.key] = [];
    for (const m of filteredMeldungen) {
      const key = m.fields.schweregrad?.key ?? '__none__';
      const colKey = SEVERITY_COLUMNS.find((c) => c.key === key) ? key : '__none__';
      map[colKey].push(m);
    }
    return map;
  }, [filteredMeldungen]);

  const totalMeldungen = strassenschadenmeldung.length;
  const kritischCount = strassenschadenmeldung.filter(
    (m) => m.fields.schweregrad?.key === 'kritisch'
  ).length;
  const kategorienCount = schadenskategorien.length;
  const uniqueKategorien = useMemo(
    () => [...new Set(enrichedMeldungen.map((m) => m.schadenskategorieName).filter(Boolean))],
    [enrichedMeldungen]
  );

  const handleCreate = async (fields: Strassenschadenmeldung['fields']) => {
    await LivingAppsService.createStrassenschadenmeldungEntry(fields);
    fetchAll();
  };

  const handleEdit = async (fields: Strassenschadenmeldung['fields']) => {
    if (!editRecord) return;
    await LivingAppsService.updateStrassenschadenmeldungEntry(editRecord.record_id, fields);
    fetchAll();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteStrassenschadenmeldungEntry(deleteTarget.record_id);
    setDeleteTarget(null);
    fetchAll();
  };

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Schadensmeldungen</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Alle gemeldeten Straßenschäden im Überblick
          </p>
        </div>
        <Button
          onClick={() => {
            setEditRecord(null);
            setDialogOpen(true);
          }}
          className="shrink-0 w-full sm:w-auto"
        >
          <IconPlus size={16} className="mr-2 shrink-0" />
          Neue Meldung
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Meldungen gesamt"
          value={String(totalMeldungen)}
          description="Alle Schadensmeldungen"
          icon={<IconActivity size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Kritisch"
          value={String(kritischCount)}
          description="Sofortiger Handlungsbedarf"
          icon={<IconFlame size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Kategorien"
          value={String(kategorienCount)}
          description="Schadenskategorien"
          icon={<IconTag size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Betroffene Kategorien"
          value={String(uniqueKategorien.length)}
          description="Mit aktiven Meldungen"
          icon={<IconAlertCircle size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 max-w-sm">
          <IconSearch
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Suche nach Ort, Beschreibung, Melder…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilterKategorie('')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
              filterKategorie === ''
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background border-border text-muted-foreground hover:bg-muted'
            }`}
          >
            Alle
          </button>
          {uniqueKategorien.map((k) => (
            <button
              key={k}
              onClick={() => setFilterKategorie(filterKategorie === k ? '' : k)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
                filterKategorie === k
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background border-border text-muted-foreground hover:bg-muted'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {SEVERITY_COLUMNS.filter((col) => col.key !== '__none__' || byColumn['__none__'].length > 0).map((col) => {
          const cards = byColumn[col.key] ?? [];
          return (
            <div key={col.key} className={`rounded-2xl border ${col.color} flex flex-col min-h-[200px] overflow-hidden`}>
              {/* Column Header */}
              <div className={`flex items-center justify-between px-4 py-3 ${col.headerColor}`}>
                <div className="flex items-center gap-2 font-semibold text-sm">
                  {col.icon}
                  {col.label}
                </div>
                <Badge className={`text-xs border ${col.badgeClass} bg-transparent`}>
                  {cards.length}
                </Badge>
              </div>

              {/* Cards */}
              <div className="flex flex-col gap-2 p-3 flex-1">
                {cards.length === 0 && (
                  <div className="flex-1 flex items-center justify-center py-8">
                    <p className="text-xs text-muted-foreground text-center">Keine Meldungen</p>
                  </div>
                )}
                {cards.map((m) => (
                  <MeldungCard
                    key={m.record_id}
                    meldung={m}
                    colBadgeClass={col.badgeClass}
                    dotClass={col.dotClass}
                    onEdit={() => {
                      setEditRecord(m);
                      setDialogOpen(true);
                    }}
                    onDelete={() => setDeleteTarget(m)}
                  />
                ))}

                {/* Add button */}
                <button
                  onClick={() => {
                    setEditRecord(null);
                    setDialogOpen(true);
                  }}
                  className="w-full mt-1 py-2 rounded-xl border-2 border-dashed border-border text-xs text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors flex items-center justify-center gap-1"
                >
                  <IconPlus size={14} />
                  Meldung hinzufügen
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dialogs */}
      <StrassenschadenmeldungDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditRecord(null);
        }}
        onSubmit={editRecord ? handleEdit : handleCreate}
        defaultValues={editRecord?.fields}
        schadenskategorienList={schadenskategorien}
        enablePhotoScan={AI_PHOTO_SCAN['Strassenschadenmeldung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Strassenschadenmeldung']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Meldung löschen"
        description={`Soll die Schadensmeldung${deleteTarget?.fields.strasse ? ` in der ${deleteTarget.fields.strasse}` : ''} wirklich gelöscht werden? Diese Aktion kann nicht rückgängig gemacht werden.`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function MeldungCard({
  meldung,
  colBadgeClass,
  dotClass,
  onEdit,
  onDelete,
}: {
  meldung: EnrichedStrassenschadenmeldung;
  colBadgeClass: string;
  dotClass: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const f = meldung.fields;
  const address = [f.strasse, f.hausnummer, f.stadt].filter(Boolean).join(' ') || f.standort_gps?.info || null;
  const melder = [f.melder_vorname, f.melder_nachname].filter(Boolean).join(' ') || null;

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm p-3 flex flex-col gap-2 hover:shadow-md transition-shadow">
      {/* Top row: kategorie + actions */}
      <div className="flex items-start justify-between gap-2 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${dotClass}`} />
          <span className="text-xs font-medium text-muted-foreground truncate">
            {meldung.schadenskategorieName || 'Keine Kategorie'}
          </span>
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={onEdit}
            className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title="Bearbeiten"
          >
            <IconPencil size={14} />
          </button>
          <button
            onClick={onDelete}
            className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
            title="Löschen"
          >
            <IconTrash size={14} />
          </button>
        </div>
      </div>

      {/* Description */}
      {f.schadensbeschreibung && (
        <p className="text-sm text-foreground line-clamp-2 leading-snug">{f.schadensbeschreibung}</p>
      )}

      {/* Photo thumbnail */}
      {f.foto && (
        <div className="w-full h-24 rounded-lg overflow-hidden bg-muted">
          <img
            src={f.foto}
            alt="Schadensfoto"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      )}

      {/* Meta info */}
      <div className="flex flex-col gap-1">
        {address && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
            <IconMapPin size={12} className="shrink-0" />
            <span className="truncate">{address}</span>
          </div>
        )}
        {melder && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
            <IconUser size={12} className="shrink-0" />
            <span className="truncate">{melder}</span>
          </div>
        )}
        {f.meldedatum && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <IconCalendar size={12} className="shrink-0" />
            <span>{formatDate(f.meldedatum)}</span>
          </div>
        )}
      </div>

      {/* Severity badge */}
      {f.schweregrad && (
        <div className="mt-1">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${colBadgeClass} bg-transparent`}>
            {f.schweregrad.label}
          </span>
        </div>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-64 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Erneut versuchen
      </Button>
    </div>
  );
}
