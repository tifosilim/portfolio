"use client";

// 단계 탭. onSelect 를 주면 눌러서 단계 설명을 바꿀 수 있습니다.
export default function StepBar({ steps, active = -1, onSelect }) {
  const click = typeof onSelect === "function";
  return (
    <div className={`tabs${click ? " clickable" : ""}`}>
      {steps.map((s, i) =>
        click ? (
          <button type="button" key={s} className={i === active ? "on" : ""} onClick={() => onSelect(i)}>
            <em>{String(i + 1).padStart(2, "0")}</em>
            {s}
          </button>
        ) : (
          <span key={s} className={i === active ? "on" : ""}>
            <em>{String(i + 1).padStart(2, "0")}</em>
            {s}
          </span>
        )
      )}
    </div>
  );
}
