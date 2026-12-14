import Link from "next/link";
import { profile, projects } from "@/content/site";
import Profile from "@/components/Profile";

export const metadata = { title: "Research" };

export default function Research() {
  return (
    <div className="wrap side-page">
      <Profile />
      <div>
        <p className="lead-text">
          {profile.intro}
          {profile.advisor && (
            <>
              {" "}
              {profile.advisor} 지도로 <a href={profile.labUrl} target="_blank" rel="noreferrer">{profile.labShort}</a>에서 연구하고 있습니다.
            </>
          )}
        </p>
        <h2 className="sec-title">Research</h2>
        {projects.map((p) => (
          <article className="proj" key={p.id} id={p.id}>
            <span className="y">{p.year}</span>
            <div>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              {p.points && (
                <ul>
                  {p.points.map((t) => <li key={t}>{t}</li>)}
                </ul>
              )}
              <div className="tags">
                {p.tags.map((t) => <span className="tag" key={t}>{t}</span>)}
              </div>
              {p.demo && <Link className="go" href={p.demo}>데모 실행하기</Link>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
