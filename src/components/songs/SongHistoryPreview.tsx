import React from 'react';
import { SongPreview, SongUsage } from '@/lib/songHistory';
import { cn } from '@/lib/utils';

export default function SongHistoryPreview({ preview, usage, loading, error, compact = false }: { preview?: SongPreview; usage?: SongUsage; loading?: boolean; error?: boolean; compact?: boolean }) {
  const label = loading ? 'Consultando historial…' : error ? 'Historial no disponible' : preview?.label || 'Sin servicio elegido';
  return <span className={cn('flex flex-wrap items-center gap-2 text-[11px]', compact && 'justify-center')} title={label}>
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className={cn('h-2.5 w-2.5 rounded-full shrink-0', !preview || loading || error ? 'bg-muted-foreground/40' : preview.color === 'green' ? 'bg-green-500' : preview.color === 'yellow' ? 'bg-yellow-500' : 'bg-red-500')} />
      <span>{compact && preview ? ({ green: 'Verde', yellow: 'Amarillo', red: 'Rojo' }[preview.color]) : label}</span>
    </span>
    {!compact && !loading && !error && <span className="text-muted-foreground">{usage?.count || 0} servicios en 2026{usage?.lastDate ? ` · Última: ${new Date(usage.lastDate).toLocaleDateString('es-DO', { timeZone: 'America/Santo_Domingo' })}` : ' · Sin uso registrado'}</span>}
  </span>;
}
