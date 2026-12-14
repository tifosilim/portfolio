import Link from "next/link";

// 데모 페이지 머리: 제목, 한 줄 설명, 사용 방법 / 코드 보기 버튼
export default function DemoHeader({ demo, kicker, example }) {
  return (
    <section className="page-top">
      <div className="kicker">{kicker}</div>
      <h1>{demo.title}</h1>
      <p>{demo.lead}</p>
      <div className="actions">
        <a className="btn-line" href="#howto">사용 방법</a>
        {demo.code ? (
          <a className="btn-line" href={demo.code} target="_blank" rel="noreferrer">코드 보기</a>
        ) : (
          <span className="btn-line off" title="코드 공개 준비 중">코드 보기 (준비 중)</span>
        )}
        <Link className="btn-line" href="/demo/">다른 데모</Link>
        {example && <span className="sample" style={{ alignSelf: "center" }}>예시 데이터로 동작 중</span>}
      </div>
    </section>
  );
}
