// 데모 아래 "사용 방법" (단계별 설명)
export default function HowTo({ title = "사용 방법과 분석 순서", items }) {
  return (
    <section className="howto" id="howto">
      <h2>{title}</h2>
      <ol>
        {items.map(([h, t]) => (
          <li key={h}>
            <div><b>{h}</b> {t}</div>
          </li>
        ))}
      </ol>
    </section>
  );
}
