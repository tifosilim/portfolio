// 첫 화면 바닥의 원근 격자 + 인서트 날 끝 마모선 스케치 (Pass가 늘수록 진하게)
export default function HeroGrid() {
  const lines = [];
  for (let x = 0; x <= 1400; x += 56) lines.push(<line key={`v${x}`} x1={x} y1="0" x2={x} y2="520" stroke="#e6e9ee" />);
  for (let y = 0; y <= 520; y += 40) lines.push(<line key={`h${y}`} x1="0" y1={y} x2="1400" y2={y} stroke="#e6e9ee" />);
  const wear = [];
  for (let p = 0; p <= 5; p++) {
    let d = "";
    for (let i = 0; i <= 140; i++) {
      const x = 300 + i * 6;
      const w = p * 9 * (1 + 1.2 * Math.exp(-(((x - 620) / 70) ** 2)) + 0.6 * Math.exp(-(((x - 900) / 50) ** 2)));
      const y = 330 + w + 6 * Math.sin(x / 90);
      d += `${i ? "L" : "M"}${x},${y.toFixed(1)}`;
    }
    wear.push(
      <path key={p} d={d} fill="none" stroke={p === 5 ? "#0e4a84" : "#5a8fd6"} strokeOpacity={p === 5 ? 0.9 : 0.35 + p * 0.08} strokeWidth={p === 5 ? 3 : 1.6} />
    );
  }
  return (
    <div className="grid" aria-hidden="true">
      <svg viewBox="0 0 1400 520" preserveAspectRatio="none">
        {lines}
        {wear}
      </svg>
    </div>
  );
}
