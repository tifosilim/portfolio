import Link from "next/link";
import { withBasePath } from "@/lib/path";

export default function RecordList({ items, title, moreHref }) {
  return (
    <section className="records">
      {title && (
        <div className="head">
          <h3>{title}</h3>
          {moreHref && <Link href={moreHref}>전체 아카이브</Link>}
        </div>
      )}
      {items.map((r, i) => (
        <div className="rec" key={i}>
          <span className="d">{r.date}</span>
          <span className="t">{r.type}</span>
          <b>{r.title}</b>
          <span className="m">{r.note}</span>
          {r.href ? (
            <a className="x" href={withBasePath(r.href)} target="_blank" rel="noreferrer">PDF</a>
          ) : (
            <span className="x off">준비 중</span>
          )}
        </div>
      ))}
    </section>
  );
}
