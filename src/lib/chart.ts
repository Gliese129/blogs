import { extent, ticks as evenTicks } from 'd3-array';
import { csvParse } from 'd3-dsv';
import { format } from 'd3-format';
import { scaleLinear, scaleLog } from 'd3-scale';
import { area, line } from 'd3-shape';

export interface Axis {
  /** Column in the CSV. */
  col: string;
  /** Name with its unit, as readers see it. */
  label: string;
  scale?: 'linear' | 'log2' | 'log10';
  /** Ends of the axis; by default the data decides. */
  domain?: [number, number];
}
export interface ChartProps {
  /** CSV text (import it with ?raw), one row per point. */
  csv: string;
  x: Axis;
  /** `band` names two columns that are shaded between, such as min and max. */
  y: Axis & { band?: [string, string] };
  /** Column that says which line a row belongs to. Leave out for one line. */
  by?: string;
  /** Value in `by` → name shown. Colours follow this order; `color` pins one. */
  series?: Record<string, string | { label: string; color?: number }>;
  /** Dashed lines across the plot. */
  refs?: { y: number; label: string }[];
}

const COLORS = 6;
const MAX_POINTS = 500;
const TABLE_ROWS = 12;
/** Least height between two line ends, as a share of the plot, for names beside them. */
const LABEL_GAP = 0.09;

/** 1234 → 1,234 · 0.27451 → 0.275 · 0.00001 → 1e-5 */
export const show = (v: number) => {
  const size = Math.abs(v);
  if (size >= 1000) return format(',.0f')(v);
  if (size && size < 1e-3) return format('.3~e')(v);
  return format('.3~r')(v);
};

const scaleOf = (axis: Axis, values: number[]) => {
  const [lo, hi] = axis.domain ?? (extent(values) as [number, number]);
  if (!axis.scale || axis.scale === 'linear') {
    return scaleLinear().domain(lo === hi ? [lo - 1, hi + 1] : [lo, hi]);
  }
  return scaleLog().base(axis.scale === 'log2' ? 2 : 10).domain([lo, hi]);
};

const ticksOf = (axis: Axis, scale: ReturnType<typeof scaleOf>, count: number) => {
  const [lo, hi] = scale.domain();
  if (!axis.scale || axis.scale === 'linear') return scale.ticks(count);
  // Whole powers, thinned evenly. A range within one power falls back to even steps.
  const log = axis.scale === 'log2' ? Math.log2 : Math.log10;
  const base = axis.scale === 'log2' ? 2 : 10;
  const [from, to] = [Math.ceil(log(lo) - 1e-9), Math.floor(log(hi) + 1e-9)];
  if (to - from < 1) return evenTicks(lo, hi, 3);
  const step = Math.ceil((to - from) / (count - 1));
  return Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => base ** (from + i * step));
};

/** Reads the CSV and works out everything the component draws, in percent of the plot. */
export function chart({ csv, x, y, by, series, refs = [] }: ChartProps, where: string) {
  const fail = (message: string): never => {
    throw new Error(`LineChart "${where}": ${message}`);
  };
  const table = csvParse(csv.trim());
  for (const col of [x.col, y.col, ...(y.band ?? []), ...(by ? [by] : [])])
    if (!table.columns.includes(col)) fail(`no column "${col}" (found: ${table.columns.join(', ')})`);
  if (!by !== !series) fail('`by` and `series` go together');

  // An empty cell is a gap in the line; anything else has to be a number.
  const num = (cell: string, col: string) => {
    if (cell.trim() === '') return NaN;
    const v = Number(cell);
    return Number.isFinite(v) ? v : fail(`"${cell}" in column "${col}" is not a number`);
  };

  const names = Object.entries(series ?? { '': y.label });
  if (names.length > COLORS) fail(`at most ${COLORS} lines; split it into several charts`);
  const lines = names.map(([key, name], i) => {
    const { label, color = i + 1 } = typeof name === 'string' ? { label: name } : name;
    if (color < 1 || color > COLORS) fail(`color is 1 to ${COLORS}`);
    const points = table
      .filter((row) => !by || row[by] === key)
      .map((row) => {
        const at = num(row[x.col], x.col);
        if (Number.isNaN(at)) fail(`a row has no "${x.col}"`);
        const [lo, hi] = y.band ? y.band.map((col) => num(row[col], col)) : [NaN, NaN];
        return { x: at, y: num(row[y.col], y.col), lo, hi };
      })
      .sort((a, b) => a.x - b.x);
    if (!points.some((p) => !Number.isNaN(p.y))) fail(`no values for "${key || y.col}"`);
    if (points.length > MAX_POINTS) fail(`"${key || y.col}" has ${points.length} points; average or thin them to ${MAX_POINTS} where the CSV is written`);
    const twice = points.find((p, j) => j && p.x === points[j - 1].x);
    if (twice) fail(`"${key || y.col}" has two rows at ${x.col} = ${twice.x}; summarise repeated runs first`);
    return { key, label, color, points };
  });
  if (new Set(lines.map((l) => l.color)).size < lines.length) fail('two lines share a color');

  const all = lines.flatMap((l) => l.points);
  const given = (values: number[]) => values.filter((v) => !Number.isNaN(v));
  const xs = [...new Set(all.map((p) => p.x))].sort((a, b) => a - b);
  const ys = [...given(all.flatMap((p) => [p.y, p.lo, p.hi])), ...refs.map((r) => r.y)];
  for (const [axis, values] of [[x, xs], [y, ys]] as const) {
    if (axis.scale && axis.scale !== 'linear' && values.some((v) => v <= 0)) fail(`"${axis.col}" has values ≤ 0, which a log scale cannot show`);
    if (axis.domain && values.some((v) => v < axis.domain![0] || v > axis.domain![1])) fail(`"${axis.col}" has values outside its domain`);
  }
  const sx = scaleOf(x, xs);
  const sy = scaleOf(y, ys);
  if (!y.domain && (!y.scale || y.scale === 'linear')) sy.nice(5);
  sx.range([0, 100]);
  sy.range([100, 0]);

  const pos = (v: number) => Math.round(v * 100) / 100;
  const tick = (axis: Axis, scale: typeof sx, count: number) => {
    const at = ticksOf(axis, scale, count);
    const linear = !axis.scale || axis.scale === 'linear';
    // One style per axis: powers of ten that go very low are all written 1e-n.
    const tiny = at.some((v) => Math.abs(v) < 1e-3);
    const label = linear ? scale.tickFormat(count) : tiny ? format('.0e') : show;
    return at.map((v) => ({ at: pos(scale(v)), label: label(v) }));
  };

  const path = line<(typeof all)[0]>((p) => pos(sx(p.x)), (p) => pos(sy(p.y))).defined((p) => !Number.isNaN(p.y)).digits(2);
  const shade = area<(typeof all)[0]>((p) => pos(sx(p.x)), (p) => pos(sy(p.lo)), (p) => pos(sy(p.hi))).defined((p) => !Number.isNaN(p.lo + p.hi)).digits(2);
  const drawn = lines.map((l) => {
    const last = l.points.findLast((p) => !Number.isNaN(p.y))!;
    return {
      ...l,
      path: path(l.points)!,
      band: y.band && shade(l.points),
      end: { x: pos(sx(last.x)), y: pos(sy(last.y)) },
      // A short sweep marks every measurement; a long curve only its end.
      dots: (l.points.length <= 16 ? l.points.filter((p) => !Number.isNaN(p.y)) : [last]).map((p) => ({ x: pos(sx(p.x)), y: pos(sy(p.y)) })),
    };
  });

  // Names go beside the line ends only when every end has room for one.
  const ends = drawn.map((l) => l.end).sort((a, b) => a.y - b.y);
  const named = drawn.length > 1 && ends.every((e, i) => e.x > 97 && (!i || e.y - ends[i - 1].y >= LABEL_GAP * 100));

  const read = (p?: (typeof all)[0]) => {
    if (!p || Number.isNaN(p.y)) return null;
    return Number.isNaN(p.lo + p.hi) ? show(p.y) : `${show(p.y)} (${show(p.lo)} – ${show(p.hi)})`;
  };
  const maps = lines.map((l) => new Map(l.points.map((p) => [p.x, p])));
  const rows = xs.map((v) => ({ at: pos(sx(v)), x: show(v), values: maps.map((m) => read(m.get(v))), ys: maps.map((m) => {
    const p = m.get(v);
    return p && !Number.isNaN(p.y) ? pos(sy(p.y)) : null;
  }) }));
  const every = Math.ceil(rows.length / TABLE_ROWS);

  return {
    lines: drawn,
    named,
    refs: refs.map((r) => ({ ...r, at: pos(sy(r.y)) })),
    xTicks: tick(x, sx, 5),
    yTicks: tick(y, sy, 5),
    rows,
    table: { every, rows: rows.filter((_, i) => i % every === 0 || i === rows.length - 1) },
  };
}

/** Rough width of a label in em: CJK is square, the rest about half. */
export const ems = (text: string) => [...text].reduce((w, c) => w + (c > '⹿' ? 1 : 0.58), 0);
