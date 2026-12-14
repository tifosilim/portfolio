"use client";
import { useMemo, useRef, useState } from "react";

// ---------------------------------------------------------------
// 가벼운 SVG 선 그래프 (외부 라이브러리 없음)
// series: [{ name, x:[], y:[], color, width, dash, opacity, points, legend }]
// ---------------------------------------------------------------

function niceStep(range, count) {
  const raw = range / Math.max(count, 1);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / mag;
  const step = n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10;
  return step * mag;
}
function linTicks(min, max, count = 5) {
  if (!(max > min)) return [min];
  const st = niceStep(max - min, count);
  const out = [];
  for (let v = Math.ceil(min / st) * st; v <= max + st * 1e-6; v += st) out.push(+v.toFixed(10));
  return out;
}
function logTicks(min, max) {
  const out = [];
  for (let e = Math.floor(Math.log10(min)); e <= Math.ceil(Math.log10(max)); e++) {
    for (const m of [1, 2, 5]) {
      const v = m * Math.pow(10, e);
      if (v >= min * 0.999 && v <= max * 1.001) out.push(v);
    }
  }
  return out;
}
const defaultFmt = (v) => {
  const a = Math.abs(v);
  if (a >= 1000) return `${+(v / 1000).toFixed(a >= 10000 ? 0 : 1)}k`;
  if (a === 0) return "0";
  if (a < 0.01) return v.toExponential(0);
  return `${+v.toFixed(a < 1 ? 2 : a < 10 ? 1 : 0)}`;
};

function extent(series, key) {
  let lo = Infinity, hi = -Infinity;
  for (const s of series)
    for (const v of s[key]) if (v != null && Number.isFinite(v)) { if (v < lo) lo = v; if (v > hi) hi = v; }
  return [lo, hi];
}

export default function LineChart({
  series = [],
  width = 640,
  height = 300,
  xLog = false,
  xDomain,
  yDomain,
  yReverse = false,
  xLabel,
  yLabel,
  xFmt = defaultFmt,
  yFmt = defaultFmt,
  vlines = [],
  hlines = [],
  bands = [],
  hover = true,
  hoverFmt,
  legend = true,
  margin = { t: 12, r: 16, b: 44, l: 56 },
}) {
  const ref = useRef(null);
  const [hx, setHx] = useState(null);

  const geo = useMemo(() => {
    const [x0a, x1a] = xDomain || extent(series, "x");
    let [y0a, y1a] = yDomain || extent(series, "y");
    if (!yDomain) {
      const pad = (y1a - y0a || 1) * 0.06;
      y0a -= pad; y1a += pad;
    }
    const iw = width - margin.l - margin.r;
    const ih = height - margin.t - margin.b;
    const sx = xLog
      ? (v) => margin.l + ((Math.log10(v) - Math.log10(x0a)) / (Math.log10(x1a) - Math.log10(x0a))) * iw
      : (v) => margin.l + ((v - x0a) / (x1a - x0a || 1)) * iw;
    const syRaw = (v) => ((v - y0a) / (y1a - y0a || 1)) * ih;
    const sy = yReverse ? (v) => margin.t + syRaw(v) : (v) => margin.t + ih - syRaw(v);
    const xt = xLog ? logTicks(x0a, x1a) : linTicks(x0a, x1a, 6);
    const yt = linTicks(y0a, y1a, 5);
    return { x0: x0a, x1: x1a, y0: y0a, y1: y1a, iw, ih, sx, sy, xt, yt };
  }, [series, width, height, xLog, xDomain, yDomain, yReverse, margin.l, margin.r, margin.t, margin.b]);

  const { sx, sy, x0, x1, y0, y1, xt, yt, ih, iw } = geo;
  const clipX = (v) => v >= Math.min(x0, x1) && v <= Math.max(x0, x1);
  const clampY = (v) => Math.max(Math.min(v, Math.max(y0, y1)), Math.min(y0, y1));

  const paths = series.map((s) => {
    let d = "";
    let pen = false;
    for (let i = 0; i < s.x.length; i++) {
      const xv = s.x[i], yv = s.y[i];
      if (yv == null || !Number.isFinite(yv) || !clipX(xv)) { pen = false; continue; }
      d += `${pen ? "L" : "M"}${sx(xv).toFixed(1)},${sy(clampY(yv)).toFixed(1)}`;
      pen = true;
    }
    return d;
  });

  const onMove = (e) => {
    if (!hover || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * width;
    if (px < margin.l || px > margin.l + iw) { setHx(null); return; }
    const t = (px - margin.l) / iw;
    const v = xLog
      ? Math.pow(10, Math.log10(x0) + t * (Math.log10(x1) - Math.log10(x0)))
      : x0 + t * (x1 - x0);
    setHx(v);
  };

  const hoverVals =
    hx == null
      ? []
      : series
          .filter((s) => s.legend !== false && s.name)
          .map((s) => {
            let best = -1, bd = Infinity;
            for (let i = 0; i < s.x.length; i++) {
              const dd = Math.abs((xLog ? Math.log10(s.x[i]) - Math.log10(hx) : s.x[i] - hx));
              if (dd < bd && s.y[i] != null) { bd = dd; best = i; }
            }
            return best < 0 ? null : { name: s.name, color: s.color, x: s.x[best], y: s.y[best] };
          })
          .filter(Boolean);

  const tipX = hx == null ? 0 : sx(hx);
  const tipLeft = tipX > margin.l + iw * 0.62;

  return (
    <div>
      <svg
        ref={ref}
        className="chart"
        viewBox={`0 0 ${width} ${height}`}
        onMouseMove={onMove}
        onMouseLeave={() => setHx(null)}
      >
        {/* bands */}
        {bands.map((b, i) => (
          <rect
            key={`b${i}`}
            x={sx(Math.max(b.x0, x0))}
            y={margin.t}
            width={Math.max(0, sx(Math.min(b.x1, x1)) - sx(Math.max(b.x0, x0)))}
            height={ih}
            fill={b.color || "#fde2e2"}
            opacity={b.opacity ?? 0.7}
          />
        ))}
        {/* grid */}
        {yt.map((v) => (
          <g key={`y${v}`}>
            <line className="grid-line" x1={margin.l} x2={margin.l + iw} y1={sy(v)} y2={sy(v)} />
            <text x={margin.l - 8} y={sy(v) + 4} textAnchor="end">{yFmt(v)}</text>
          </g>
        ))}
        {xt.map((v) => (
          <g key={`x${v}`}>
            <line className="grid-line" x1={sx(v)} x2={sx(v)} y1={margin.t} y2={margin.t + ih} />
            <text x={sx(v)} y={margin.t + ih + 17} textAnchor="middle">{xFmt(v)}</text>
          </g>
        ))}
        <line className="axis-line" x1={margin.l} x2={margin.l + iw} y1={margin.t + ih} y2={margin.t + ih} />
        <line className="axis-line" x1={margin.l} x2={margin.l} y1={margin.t} y2={margin.t + ih} />
        {xLabel && (
          <text className="axis-label" x={margin.l + iw / 2} y={height - 6} textAnchor="middle">{xLabel}</text>
        )}
        {yLabel && (
          <text
            className="axis-label"
            transform={`translate(14 ${margin.t + ih / 2}) rotate(-90)`}
            textAnchor="middle"
          >
            {yLabel}
          </text>
        )}
        {/* reference lines */}
        {hlines.map((h, i) => (
          <g key={`h${i}`}>
            <line x1={margin.l} x2={margin.l + iw} y1={sy(h.y)} y2={sy(h.y)} stroke={h.color || "#999"} strokeDasharray={h.dash || "4 4"} />
            {h.label && <text x={margin.l + iw - 4} y={sy(h.y) - 5} textAnchor="end" style={{ fill: h.color || "#999" }}>{h.label}</text>}
          </g>
        ))}
        {/* series */}
        {series.map((s, i) => (
          <path
            key={`s${i}`}
            d={paths[i]}
            fill="none"
            stroke={s.color}
            strokeWidth={s.width ?? 2}
            strokeDasharray={s.dash}
            opacity={s.opacity ?? 1}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        {series.map((s, i) =>
          s.points
            ? s.x.map((xv, j) =>
                s.y[j] == null ? null : (
                  <circle key={`p${i}-${j}`} cx={sx(xv)} cy={sy(s.y[j])} r={s.pointR ?? 4.5} fill={s.pointFill ?? "#fff"} stroke={s.color} strokeWidth={2} />
                )
              )
            : null
        )}
        {vlines.map((v, i) => (
          <g key={`v${i}`}>
            <line x1={sx(v.x)} x2={sx(v.x)} y1={margin.t} y2={margin.t + ih} stroke={v.color || "#e0861f"} strokeWidth={v.width ?? 1.5} strokeDasharray={v.dash} />
            {v.label && (
              <text x={sx(v.x) + 5} y={margin.t + 12} style={{ fill: v.color || "#e0861f" }}>{v.label}</text>
            )}
          </g>
        ))}
        {/* hover */}
        {hx != null && hoverVals.length > 0 && (
          <g pointerEvents="none">
            <line x1={tipX} x2={tipX} y1={margin.t} y2={margin.t + ih} stroke="#0d1b2a" strokeOpacity=".25" />
            {hoverVals.map((h, i) => (
              <circle key={i} cx={sx(h.x)} cy={sy(clampY(h.y))} r={3.5} fill={h.color} />
            ))}
            <g transform={`translate(${tipLeft ? tipX - 10 : tipX + 10} ${margin.t + 6})`}>
              <rect
                x={tipLeft ? -150 : 0}
                width={150}
                height={20 + hoverVals.length * 16}
                rx={6}
                fill="#0d1b2a"
                opacity=".88"
              />
              <text x={tipLeft ? -142 : 8} y={14} style={{ fill: "#9fb7d6" }}>
                {hoverFmt?.x ? hoverFmt.x(hoverVals[0].x) : xFmt(hoverVals[0].x)}
              </text>
              {hoverVals.map((h, i) => (
                <text key={i} x={tipLeft ? -142 : 8} y={30 + i * 16} style={{ fill: "#fff" }}>
                  <tspan style={{ fill: h.color }}>■ </tspan>
                  {h.name}: {hoverFmt?.y ? hoverFmt.y(h.y) : defaultFmt(h.y)}
                </text>
              ))}
            </g>
          </g>
        )}
      </svg>
      {legend && (
        <div className="legend">
          {series
            .filter((s) => s.name && s.legend !== false)
            .map((s) => (
              <span key={s.name}>
                <i style={{ background: s.color, opacity: s.opacity ?? 1 }} />
                {s.name}
              </span>
            ))}
        </div>
      )}
    </div>
  );
}
