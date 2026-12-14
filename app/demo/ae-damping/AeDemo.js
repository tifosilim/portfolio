"use client";
import { useMemo, useState } from "react";
import LineChart from "@/components/LineChart";
import StepBar from "@/components/StepBar";
import { useJson } from "@/lib/data";

// 두께는 순서가 있는 값이라 옅은 남색 → 진한 남색
const TH_COLORS = { 1: "#8fb6e6", 5: "#3d74bd", 10: "#0b2f57" };
const STEPS = ["1 kHz HPF", "200 ms FFT", "−3 dB Δf", "포락선 τ", "감쇠비 ζ"];
const STEP_NOTE = [
  "1 kHz 영위상 고역통과로 60 Hz 험과 느린 흔들림을 없앤 신호를 씁니다.",
  "이벤트 시작 직전부터 200 ms를 잘라 FFT 합니다. 맨 위 그래프가 그 결과입니다.",
  "고른 공진 모드 피크에서 진폭이 1/√2가 되는 폭이 Δf 입니다. 왼쪽 아래 그래프를 보세요.",
  "모드 대역 Hilbert 포락선에 지수함수를 맞춘 감쇠시간 τ 입니다. 오른쪽 아래 그래프를 보세요.",
  "ζ = Δf / 2f₀ 와 ζ = 1 / (2π f₀ τ) 를 두께별로 비교합니다. 맨 아래 그래프에서 두 선이 겹칠수록 믿을 만합니다.",
];
const fmtF = (v) => (v >= 1000 ? `${+(v / 1000).toFixed(v >= 10000 ? 0 : 1)} kHz` : `${Math.round(v)} Hz`);

export default function AeDemo() {
  const { data, error } = useJson("/data/ae_damping_demo.json");
  const [on, setOn] = useState({ 1: true, 5: true, 10: true });
  const [mode, setMode] = useState(null);
  const [step, setStep] = useState(2);

  const v = useMemo(() => {
    if (!data) return null;
    const mk = mode ?? String(Math.round(data.modes[data.modes.length - 1]));
    const ths = data.thickness.filter((t) => on[t]);
    const full = [
      { name: "배경 잡음", x: data.fft.f, y: data.fft.bg, color: "#b8bec6", width: 1.1, dash: "3 3" },
      ...ths.map((t) => ({ name: `${t} mm`, x: data.fft.f, y: data.fft.spec[t], color: TH_COLORS[t], width: 1.6 })),
    ];
    const z = data.zoom[mk];
    const zoom = ths.map((t) => ({ name: `${t} mm, Δf ${z.df[t].df.toFixed(1)} Hz`, x: z.f, y: z.spec[t], color: TH_COLORS[t], width: 2 }));
    const e = data.envelope[mk];
    const env = ths.flatMap((t) => [
      { name: `${t} mm, τ ${e.tau_ms[t].toFixed(1)} ms`, x: e.t_ms, y: e.env[t], color: TH_COLORS[t], width: 1.3, opacity: 0.7 },
      { x: e.t_ms, y: e.fit[t], color: TH_COLORS[t], width: 2.2, dash: "6 4", legend: false },
    ]);
    const S = data.summary;
    const zeta = [
      { name: "ζ, −3 dB 대역폭", x: data.thickness, y: data.thickness.map((t) => S.zeta_bw[mk][t]), color: "#0e4a84", width: 2, points: true, pointFill: "#0e4a84" },
      { name: "ζ, 포락선 τ", x: data.thickness, y: data.thickness.map((t) => S.zeta_tau[mk][t]), color: "#e08a2c", width: 2, dash: "6 4", points: true },
    ];
    const zMax = Math.max(...data.thickness.flatMap((t) => [S.zeta_bw[mk][t], S.zeta_tau[mk][t]]));
    return { mk, f0: +mk, full, zoom, env, zeta, S, zMax };
  }, [data, on, mode]);

  if (error) return <p className="note">데이터를 불러오지 못했습니다: {error}</p>;
  if (!v) return <p className="note">불러오는 중…</p>;
  const { mk, f0, full, zoom, env, zeta, S, zMax } = v;
  const small = { t: 12, r: 12, b: 44, l: 48 };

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
            <div className="ctrl-label">감쇠재 두께</div>
            <div className="checks">
              {data.thickness.map((t) => (
                <label className="check" key={t}>
                  <input type="checkbox" checked={on[t]} onChange={() => setOn((o) => ({ ...o, [t]: !o[t] }))} />
                  <span className="sw" style={{ background: TH_COLORS[t] }} />
                  {t} mm
                </label>
              ))}
            </div>
          </div>
          <div>
            <div className="ctrl-label">공진 모드</div>
            <div className="seg">
              {data.modes.map((m) => {
                const k = String(Math.round(m));
                return <button key={k} className={k === mk ? "on" : ""} onClick={() => setMode(k)}>{fmtF(m)}</button>;
              })}
            </div>
          </div>
          <table className="data">
            <thead><tr><th>두께</th><th>Δf Hz</th><th>τ ms</th><th>ζ ×10⁻³</th></tr></thead>
            <tbody>
              {data.thickness.map((t) => (
                <tr key={t} style={{ opacity: on[t] ? 1 : 0.4 }}>
                  <td>{t} mm</td>
                  <td>{S.df[mk][t].toFixed(1)}</td>
                  <td>{S.tau_ms[mk][t].toFixed(1)}</td>
                  <td>{S.zeta_bw[mk][t].toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </aside>

        <div className="stack">
          <div className="fig">
            <h3>전체 스펙트럼, 1 – 200 kHz</h3>
            <p className="cap">로그 주파수 축. 점선 = 배경 잡음, 진한 세로선 = 고른 공진 모드</p>
            <LineChart series={full} xLog xDomain={[1000, 200000]} xLabel="주파수" yLabel="크기 [dB]" height={260}
              xFmt={(x) => (x >= 1000 ? `${x / 1000}k` : `${x}`)}
              vlines={data.modes.map((m) => {
                const sel = String(Math.round(m)) === mk;
                return { x: m, color: sel ? "#111417" : "#d5dae0", dash: "4 3", width: sel ? 1.4 : 1 };
              })}
              hoverFmt={{ x: fmtF, y: (y) => `${y.toFixed(1)} dB` }} />
          </div>
          <div className="two">
            <div className="fig">
              <h3>{fmtF(f0)} 피크 확대, Δf</h3>
              <p className="cap">피크 높이로 맞춘 크기. 빨간 점선 = −3 dB</p>
              <LineChart series={zoom} width={420} height={280} yDomain={[0, 1.05]} margin={small}
                xLabel={`f − ${fmtF(f0)} [Hz]`} yLabel="정규화 크기"
                hlines={[{ y: Math.SQRT1_2, label: "−3 dB", color: "#c8372d" }]}
                hoverFmt={{ x: (x) => `${x > 0 ? "+" : ""}${x} Hz`, y: (y) => y.toFixed(3) }} />
            </div>
            <div className="fig">
              <h3>{fmtF(f0)} 포락선, τ</h3>
              <p className="cap">가는 선 = 포락선, 점선 = 지수 피팅</p>
              <LineChart series={env} width={420} height={280} yDomain={[0, 1.05]} xDomain={[0, 200]} margin={small}
                xLabel="시간 [ms]" yLabel="정규화 포락선"
                hoverFmt={{ x: (x) => `${x} ms`, y: (y) => y.toFixed(3) }} />
            </div>
          </div>
          <div className="fig">
            <h3>두께에 따른 감쇠비 ζ, {fmtF(f0)} 모드</h3>
            <p className="cap">두 방법이 겹칠수록 결과를 믿을 수 있습니다.</p>
            <LineChart series={zeta} xDomain={[0, 11]} yDomain={[0, zMax * 1.25]} height={240}
              xLabel="감쇠재 두께 [mm]" yLabel="ζ ×10⁻³" xFmt={(x) => `${x}`}
              hoverFmt={{ x: (x) => `${x} mm`, y: (y) => y.toFixed(3) }} />
          </div>
        </div>
      </div>
    </>
  );
}
