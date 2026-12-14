import { profile } from "@/content/site";
import { withBasePath } from "@/lib/path";

// 3번 시안의 왼쪽 고정 프로필 (Research, About, Archive)
export default function Profile() {
  return (
    <aside className="profile">
      <div className="photo">
        {profile.photo ? <img src={withBasePath(profile.photo)} alt={profile.nameKo} /> : "사진"}
      </div>
      <h2>{profile.nameKo}</h2>
      <div className="en">{profile.nameEn}</div>
      <div className="aff">
        {profile.degree}, {profile.lab}
        <br />
        {profile.school}
      </div>
      <div className="links">
        <a href={`mailto:${profile.email}`}>Email</a>
        <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
        <a href={profile.labUrl} target="_blank" rel="noreferrer">Lab</a>
      </div>
    </aside>
  );
}
