import React, {useState} from 'react';
import {WeightEntry} from '../../types/planner';
import {formatDateBR, formatShortDateBR} from '../../utils/format';

interface WeightChartProps {
  entries: WeightEntry[];
}

export const WeightChart: React.FC<WeightChartProps> = ({entries}) => {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (sorted.length === 0) {
    return null;
  }

  const latest = sorted[sorted.length - 1];
  const first = sorted[0];
  const delta = latest.weightKg - first.weightKg;
  const activeEntry = sorted.find((e) => e.id === selectedId) ?? latest;

  if (sorted.length === 1) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Último registro</p>
            <p className="mt-0.5 text-2xl font-bold text-slate-900 tabular-nums">
              {latest.weightKg.toFixed(1).replace('.', ',')} kg
            </p>
          </div>
          <p className="text-xs text-slate-500 tabular-nums">{formatDateBR(latest.date)}</p>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Adicione um segundo registro em outra data para visualizar a linha de evolução.
        </p>
      </div>
    );
  }

  const values = sorted.map((e) => e.weightKg);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const pad = Math.max(0.5, (rawMax - rawMin) * 0.25);
  const minVal = rawMin - pad;
  const maxVal = rawMax + pad;
  const range = maxVal - minVal || 1;

  const width = 560;
  const height = 190;
  const padLeft = 44;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 32;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const points = sorted.map((entry, idx) => {
    const x =
      sorted.length === 1
        ? padLeft + innerW / 2
        : padLeft + (idx / (sorted.length - 1)) * innerW;
    const y = padTop + ((maxVal - entry.weightKg) / range) * innerH;
    return {entry, x, y};
  });

  const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `M ${points[0].x.toFixed(1)},${(padTop + innerH).toFixed(1)} ${points
    .map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ')} L ${points[points.length - 1].x.toFixed(1)},${(padTop + innerH).toFixed(1)} Z`;

  const yTicks = [rawMax, (rawMax + rawMin) / 2, rawMin];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">Evolução registrada</p>
          <div className="mt-0.5 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {activeEntry.weightKg.toFixed(1).replace('.', ',')} kg
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {formatDateBR(activeEntry.date)}
            </span>
          </div>
        </div>

        <div className="text-right text-xs text-slate-600 tabular-nums">
          <span>
            Diferença no período:{' '}
            <strong className="font-semibold text-slate-900">
              {delta > 0 ? '+' : ''}
              {delta.toFixed(1).replace('.', ',')} kg
            </strong>
          </span>
        </div>
      </div>

      <div className="mt-4 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-44 w-full min-w-[300px] sm:h-48"
          role="img"
          aria-label="Gráfico simples da evolução do peso registrado"
        >
          {yTicks.map((tick, idx) => {
            const y = padTop + ((maxVal - tick) / range) * innerH;
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px]"
                  style={{fontFamily: 'var(--font-mono)'}}
                >
                  {tick.toFixed(1).replace('.', ',')}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="#047857" fillOpacity="0.09" />
          <polyline
            fill="none"
            stroke="#047857"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />

          {points.map((p, idx) => {
            const isSelected = p.entry.id === activeEntry.id;
            const showLabel =
              idx === 0 ||
              idx === points.length - 1 ||
              (points.length <= 6 && idx % 1 === 0) ||
              (points.length > 6 && idx === Math.floor(points.length / 2));

            return (
              <g key={p.entry.id}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isSelected ? 6 : 4.5}
                  fill={isSelected ? '#047857' : '#FFFFFF'}
                  stroke="#047857"
                  strokeWidth="2.5"
                  className="cursor-pointer"
                  onClick={() => setSelectedId(p.entry.id)}
                >
                  <title>
                    {formatDateBR(p.entry.date)}: {p.entry.weightKg.toFixed(1).replace('.', ',')} kg
                  </title>
                </circle>
                {showLabel && (
                  <text
                    x={p.x}
                    y={height - 8}
                    textAnchor={
                      idx === 0 ? 'start' : idx === points.length - 1 ? 'end' : 'middle'
                    }
                    className="fill-slate-500 text-[10px]"
                    style={{fontFamily: 'var(--font-mono)'}}
                  >
                    {formatShortDateBR(p.entry.date)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
