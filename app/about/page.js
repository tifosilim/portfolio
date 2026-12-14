import { profile, about } from "@/content/site";
import Profile from "@/components/Profile";

export const metadata = { title: "About me" };

export default function About() {
  return (
    <div className="wrap side-page">
      <Profile />
      <div>
        <p className="lead-text">{profile.intro}</p>
        <h2 className="sec-title">Education</h2>
        <div className="kv">
          {about.education.map((e, i) => (
            <div key={i} style={{ display: "contents" }}>
              <span className="k">{e.period}</span>
              <span>{e.text}</span>
            </div>
          ))}
        </div>
        <h2 className="sec-title">Skills</h2>
        <div className="kv">
          {about.skills.map((g) => (
            <div key={g.group} style={{ display: "contents" }}>
              <span className="k">{g.group}</span>
              <span>{g.items.join(", ")}</span>
            </div>
          ))}
        </div>
        <h2 className="sec-title">Contact</h2>
        <div className="kv">
          <span className="k">Email</span><a href={`mailto:${profile.email}`} style={{ color: "var(--navy)" }}>{profile.email}</a>
          <span className="k">GitHub</span><a href={profile.github} style={{ color: "var(--navy)" }}>{profile.github.replace("https://", "")}</a>
          <span className="k">Lab</span><a href={profile.labUrl} style={{ color: "var(--navy)" }}>{profile.lab}</a>
        </div>
      </div>
    </div>
  );
}
