import Link from "next/link";
import { demos } from "@/content/site";
import { withBasePath } from "@/lib/path";

export const metadata = { title: "Demo" };

export default function Demos() {
  return (
    <div className="wrap">
      <section className="page-top">
        <div className="kicker">DEMO</div>
        <h1>데모</h1>
        <p>분석 결과를 브라우저에서 직접 움직여 볼 수 있게 만든 페이지입니다. 설치 없이 바로 열립니다.</p>
      </section>
      <section className="demo-list">
        {demos.map((d) => {
          const body = (
            <>
              <div className="thumb">
                {d.image ? <img src={withBasePath(d.image)} alt="" /> : "준비 중"}
              </div>
              <div>
                <h3>{d.title}</h3>
                <div className="sub">{d.sub}</div>
                {d.lead && <p>{d.lead}</p>}
              </div>
              <span className={`badge${d.status === "공개" ? "" : " wait"}`}>{d.status}</span>
            </>
          );
          return d.href ? (
            <Link key={d.id} href={d.href} className="demo-row">{body}</Link>
          ) : (
            <div key={d.id} className="demo-row">{body}</div>
          );
        })}
      </section>
    </div>
  );
}
