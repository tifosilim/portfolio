import Link from "next/link";
import { profile, pipelineBar, demos, records } from "@/content/site";
import HeroGrid from "@/components/HeroGrid";
import StepBar from "@/components/StepBar";
import RecordList from "@/components/RecordList";
import { withBasePath } from "@/lib/path";

export default function Home() {
  const shown = demos.filter((d) => d.status === "공개");
  return (
    <>
      <section className="hero">
        <HeroGrid />
        <div className="who"><i />{profile.role}</div>
        <h1>{profile.nameKo}</h1>
        <div className="en">{profile.nameEn.toUpperCase().split(" ").reverse().join(" ")}</div>
        <p>
          <b>{profile.oneLine[0]}</b>와 <b>{profile.oneLine[1]}</b>을 연구합니다.
        </p>
        <Link className="underline-link" href="/about/">About me</Link>
      </section>

      <div className="pipebar">
        <div className="wrap">
          <span className="in">INPUT</span>
          <span className="q">{pipelineBar.input}</span>
          <StepBar steps={pipelineBar.steps} active={pipelineBar.active} />
        </div>
      </div>

      <div className="wrap">
        {shown.map((d, i) => (
          <section key={d.id} className={`feature${i % 2 ? " rev" : ""}`}>
            <div>
              <div className="kicker">RESEARCH</div>
              <h2>{d.title}</h2>
              <p>{d.lead}</p>
              <Link className="pill" href={d.href}><i />데모 실행하기</Link>
            </div>
            <Link href={d.href} className="window" aria-label={`${d.title} 데모`}>
              <div className="bar"><i /><i /><i /></div>
              <img src={withBasePath(d.image)} alt={`${d.title} 데모 화면`} />
            </Link>
          </section>
        ))}
        <RecordList title="최근 연구 기록" items={records.slice(0, 4)} moreHref="/archive/" />
      </div>
    </>
  );
}
