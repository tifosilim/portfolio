"use client";
import { useEffect, useMemo, useState } from "react";
import LineChart from "@/components/LineChart";
import StepBar from "@/components/StepBar";
import { useJson, withBase } from "@/lib/data";

const COLORS = { A: "#0e4a84", B: "#e08a2c", C: "#2f9e7a" };
const CHIP_PX = 20; // 바깥 경계가 이만큼 이상 깎이면 치핑 구간으로 표시
const STEPS = ["정렬", "톤 정규화", "3색 분할", "마모 깊이"];
const STEP_NOTE = [
  "모든 Pass 사진을 Pass 0 좌표로 맞춘 상태입니다. 흰 점선이 Pass 0 경계입니다.",
  "Pass마다 다른 조명·색을 배경과 PCD 면 기준으로 맞춘 뒤 분할합니다.",
  "배경 / 갈색 마모 띠 / 노란 PCD 면으로 나눈 결과입니다. 안쪽 경계(파란 선)가 마모 지표입니다.",
  "날 방향 거리 s마다 안쪽 경계가 Pass 0보다 들어간 깊이 d(s)를 아래 그래프에 그립니다.",
];

// 날 끝 Top-view 모식도 (세로 방향 과장)
function EdgeView({ s, band0, inner, outer, color, image }) {
  const W = 720, H = 240, L = 0, R = 720, base = 40;
  const sx = (v) => L + ((v - s[0]) / (s[s.length - 1] - s[0])) * (R - L);
  const yOut = outer.map((v) => base + (v || 0));
  const yIn = inner.map((v, i) => base + band0[i] + (v || 0));
  const yIn0 = band0.map((v) => base + v);
  const pl = (ys) => s.map((v, i) => `${i ? "L" : "M"}${sx(v).toFixed(1)},${Math.min(ys[i], H).toFixed(1)}`).join("");
  const rev = (ys) => s.map((_, i) => i).reverse().map((i) => `L${sx(s[i]).toFixed(1)},${Math.min(ys[i], H).toFixed(1)}`).join("");
  const chips = [];
  let st = null;
  outer.forEach((v, i) => {
    if (v >= CHIP_PX && st == null) st = i;
    if ((v < CHIP_PX || i === outer.length - 1) && st != null) { chips.push([st, i]); st = null; }
  });
  return (
    <div>
      {typeof image === "string" && image && (
        <img src={withBase(image)} alt="Top-view 사진" style={{ borderRadius: 8, marginBottom: 10, width: "100%" }} />
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className="chart" style={{ borderRadius: 8, background: "#2a3340" }}>
        <path d={`${pl(yIn)}L${R},${H}L${L},${H}Z`} fill="#e9c25a" />
        <path d={`${pl(yOut)}${rev(yIn)}Z`} fill="#7b4a22" />
        <line x1={L} x2={R} y1={base} y2={base} stroke="#fff" strokeOpacity=".55" strokeDasharray="5 5" />
        <path d={pl(yIn0)} fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="5 5" opacity=".9" />
        <path d={pl(yIn)} fill="none" stroke="#5aa2ff" strokeWidth="2.6" />
        {chips.map(([a, b], k) => (
          <g key={k}>
            <rect x={sx(s[a])} y={base - 4} width={sx(s[b]) - sx(s[a])} height={H - base} fill="none" stroke="#ff6b5e" strokeWidth="2" strokeDasharray="6 4" rx="6" />
            <text x={sx(s[a]) + 4} y={base - 10} style={{ fill: "#ff9b91", fontSize: 12 }}>치핑</text>
          </g>
        ))}
      </svg>
      <div className="legend">
        <span><i style={{ background: "#7b4a22" }} />갈색 마모 띠</span>
        <span><i style={{ background: "#e9c25a" }} />노란 PCD 면</span>
        <span><i style={{ background: "#5aa2ff" }} />이번 Pass 안쪽 경계</span>
        <span><i style={{ background: "#fff", outline: "1px dashed #9aa0a8" }} />Pass 0 경계</span>
        <span><i style={{ background: "#ff6b5e" }} />치핑 (바깥 경계 ≥ {CHIP_PX} px)</span>
      </div>
    </div>
  );
}

export default function WearDemo() {
  const { data, error } = useJson("/data/wear_demo.json");
  const [ins, setIns] = useState("A");
  const [pi, setPi] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(2);
  const passes = data?.meta.passes || [];

  // 처음 열면 마지막 Pass 를 보여줌
  useEffect(() => { if (passes.length) setPi(passes.length - 1); }, [passes.length]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setPi((v) => {
        if (v >= passes.length - 1) { setPlaying(false); return v; }
        return v + 1;
      });
    }, 650);
    return () => clearInterval(id);
  }, [playing, passes.length]);

  const view = useMemo(() => {
    if (!data) return null;
    const s = data.meta.s;
    const I = data.inserts[ins];
    const row = I.passes[Math.min(pi, I.passes.length - 1)];
    const chipBands = [];
    let st = null;
    row.outer.forEach((v, i) => {
      if (v >= CHIP_PX && st == null) st = s[i];
      if ((v < CHIP_PX || i === row.outer.length - 1) && st != null) { chipBands.push({ x0: st, x1: s[i], color: "#fde4e1" }); st = null; }
    });
    const profileSeries = [
      ...I.passes.slice(1, pi).map((r) => ({ x: s, y: r.inner, color: "#d5dae0", width: 1, legend: false })),
      { name: "Pass 0", x: s, y: s.map(() => 0), color: "#111417", width: 1.2, dash: "5 4" },
      { name: `Pass ${row.pass}`, x: s, y: row.inner, color: COLORS[ins], width: 2.2 },
    ];
    const trendSeries = [
      ...Object.keys(data.inserts).filter((k) => k !== ins).map((k) => ({
        name: `${k} P95`, x: passes, y: data.inserts[k].passes.map((r) => r.p95), color: COLORS[k], width: 1.4, opacity: 0.35,
      })),
      { name: `${ins} P95`, x: passes, y: I.passes.map((r) => r.p95), color: COLORS[ins], width: 2.4, points: true },
      { name: `${ins} 중앙값`, x: passes, y: I.passes.map((r) => r.median), color: COLORS[ins], width: 1.6, dash: "5 4", points: true, pointR: 3.5 },
    ];
    const yMax = Math.max(30, ...I.passes.map((r) => Math.max(...r.inner.map((v) => v || 0)))) * 1.05;
    return { s, I, row, chipBands, profileSeries, trendSeries, yMax };
  }, [data, ins, pi, passes]);

  if (error) return <p className="note">데이터를 불러오지 못했습니다: {error}</p>;
  if (!view) return <p className="note">불러오는 중…</p>;
  const { s, I, row, chipBands, profileSeries, trendSeries, yMax } = view;
  const u = data.meta.unit;

  return (
    <>
      <div className="demo-head">
        <StepBar steps={STEPS} active={step} onSelect={setStep} />
        {data.meta.example && <span className="sample">예시 데이터</span>}
      </div>
      <p className="note">{STEP_NOTE[step]}</p>

      <div className="demo-app">
        <aside className="ctrl">
          <div>
            <div className="ctrl-label">인서트</div>
            <div className="seg">
              {Object.keys(data.inserts).map((k) => (
                <button key={k} className={k === ins ? "on" : ""} onClick={() => setIns(k)}>{k}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="ctrl-label">Pass</div>
            <div className="passrow">
              <span className="big">{row.pass}</span>
              <button className="btn-line" onClick={() => { if (pi >= passes.length - 1) setPi(0); setPlaying((p) => !p); }}>
                {playing ? "정지" : "재생"}
              </button>
            </div>
            <input type="range" min={0} max={passes.length - 1} value={pi} aria-label="Pass"
              onChange={(e) => { setPlaying(false); setPi(+e.target.value); }} />
            <div className="scale-row"><span>0</span><span>{passes[passes.length - 1]}</span></div>
          </div>
        </aside>

        <div className="stack">
          <div className="stats">
            <div><div className="l">안쪽 깊이 P95</div><div className="v">{row.p95.toFixed(1)}<small>{u}</small></div></div>
            <div><div className="l">안쪽 깊이 중앙값</div><div className="v">{row.median.toFixed(1)}<small>{u}</small></div></div>
            <div className={row.chipMax > 0 ? "warn" : ""}>
              <div className="l">최대 치핑 깊이</div>
              <div className="v">{row.chipMax > 0 ? row.chipMax.toFixed(0) : "없음"}{row.chipMax > 0 && <small>{u}</small>}</div>
            </div>
          </div>

          <div className="fig">
            <h3>Top-view 분할 결과, 인서트 {ins} · Pass {row.pass}</h3>
            <p className="cap">세 영역으로 나눈 결과를 모식도로 그렸습니다 (세로 과장). 실제 사진을 넣으면 위에 함께 보입니다.</p>
            <EdgeView s={s} band0={I.band0} inner={row.inner} outer={row.outer} color={COLORS[ins]} image={row.image} />
          </div>

          <div className="fig">
            <h3>안쪽 경계 깊이 d(s)</h3>
            <p className="cap">회색 = 이전 Pass, 아래로 갈수록 깊게 깎임, 분홍 = 치핑 구간</p>
            <LineChart series={profileSeries} yReverse yDomain={[-3, yMax]} bands={chipBands} height={270}
              xLabel={`날 방향 거리 s [${u}]`} yLabel={`깊이 [${u}]`}
              hoverFmt={{ x: (v) => `s = ${v}`, y: (v) => v.toFixed(1) }} />
          </div>

          <div className="fig">
            <h3>Pass별 마모 진행</h3>
            <p className="cap">진한 선 = 고른 인서트, 연한 선 = 다른 인서트 P95, 세로선 = 지금 Pass</p>
            <LineChart series={trendSeries} xDomain={[0, passes[passes.length - 1]]} height={250}
              xLabel="Pass" yLabel={`깊이 [${u}]`} vlines={[{ x: row.pass, color: "#111417", dash: "4 3", width: 1 }]}
              hoverFmt={{ x: (v) => `Pass ${v}`, y: (v) => v.toFixed(1) }} />
          </div>
        </div>
      </div>
    </>
  );
}
