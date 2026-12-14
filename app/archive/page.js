import { records } from "@/content/site";
import Profile from "@/components/Profile";
import RecordList from "@/components/RecordList";

export const metadata = { title: "Archive" };

export default function Archive() {
  return (
    <div className="wrap side-page">
      <Profile />
      <div>
        <h2 className="sec-title">Archive</h2>
        <p className="lead-text" style={{ marginBottom: 8 }}>발표 자료, 보고서, 분석 결과 기록입니다.</p>
        <RecordList items={records} />
      </div>
    </div>
  );
}
