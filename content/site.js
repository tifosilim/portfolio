// =====================================================================
// 사이트 글 내용은 거의 다 이 파일에서 고치면 됩니다.
// [ ] 로 표시된 부분은 형님이 직접 채워야 하는 자리입니다.
// =====================================================================

export const profile = {
  nameKo: "임하민",
  nameEn: "Hamin Lim", // [ ] 영문 표기 확인
  role: "M.S. RESEARCHER · NIML",
  lab: "Nano Intelligent Manufacturing Lab",
  labShort: "NIML",
  school: "한양대학교 ERICA 기계공학과", // [ ] 확인
  degree: "석사과정",
  advisor: "이성환 교수님", // [ ] 확인 (필요 없으면 "" 로)
  oneLine: ["PVDF-AE 센서", "영상 기반 공구 마모 측정"], // 메인 첫 화면 한 줄에 굵게 들어갈 두 연구
  intro:
    "PVDF 압전 필름으로 AE 센서를 만들고, 센서 신호와 현미경 사진으로 가공 중 공구와 공정의 상태를 정량화합니다.",
  email: "your.email@hanyang.ac.kr", // [ ] 이메일
  github: "https://github.com/your-id", // [ ] GitHub 주소
  labUrl: "https://niml.vercel.app/",
  photo: null, // [ ] 증명사진: public/img/me.jpg 에 넣고 "/img/me.jpg"
};

// 메인 첫 화면 아래 파이프라인 바 (참고 사이트의 PROMPT 바 자리)
export const pipelineBar = {
  input: "PCD 인서트 A, Pass 0 → 75 Top-view 사진 16장",
  steps: ["정렬", "톤 정규화", "3색 분할", "마모 깊이"],
  active: 2,
};

// 데모 — 메인 연구 블록과 Demo 목록에 나옵니다. status: "공개" | "준비 중"
export const demos = [
  {
    id: "tool-wear",
    href: "/demo/tool-wear/",
    title: "공구 마모 · 치핑 측정",
    sub: "Pass별 Top-view 사진, 3색 분할",
    status: "공개",
    lead: "밀링 PCD 인서트 날 끝 사진을 세 영역으로 나눠, 안쪽 경계로 점진 마모를, 바깥 경계로 치핑을 잽니다.",
    image: "/img/demo-tool-wear.png",
    code: null, // [ ] 코드 공개하면 GitHub 주소
  },
  {
    id: "ae-damping",
    href: "/demo/ae-damping/",
    title: "PVDF AE 센서 감쇠 정량화",
    sub: "감쇠재 두께별 FFT, Δf · τ · ζ",
    status: "공개",
    lead: "감쇠재 두께에 따라 공진 피크 폭 Δf와 감쇠시간 τ가 어떻게 바뀌는지 두 방법으로 비교합니다.",
    image: "/img/demo-ae-damping.png",
    code: null,
  },
  {
    id: "microstructure",
    href: null,
    title: "PVDF 미세구조 응력해석",
    sub: "기둥 · 절두체 단위 셀, 축대칭 해석",
    status: "준비 중",
  },
];

// 연구 프로젝트 — Research 페이지
export const projects = [
  {
    id: "tool-wear",
    title: "밀링 PCD 인서트 날 끝 마모 · 치핑 측정",
    year: "2026 – 진행 중",
    tags: ["영상 처리", "MATLAB", "색 분할"],
    summary:
      "Al 페이스밀링 PCD 인서트의 Pass별 Top-view 사진을 Pass 0에 정렬하고, 배경 / 마모 띠 / PCD 면으로 나눠 점진 마모와 치핑을 따로 정량화합니다.",
    points: [
      "안쪽 경계(마모 띠 확장) = 점진 마모, 바깥 경계 = 치핑 검출로 역할 분리",
      "사람이 확인한 선 대비 자동 경계 오차를 수치로 검증",
    ],
    demo: "/demo/tool-wear/",
  },
  {
    id: "ae-damping",
    title: "감쇠재(PDMS) 두께별 PVDF AE 센서 감쇠 정량화",
    year: "2026",
    tags: ["AE", "FFT", "신호 처리"],
    summary:
      "공진 모드의 −3 dB 대역폭 Δf와 포락선 감쇠시간 τ, 두 방법으로 감쇠비 ζ를 구해 감쇠재 두께의 효과를 비교했습니다.",
    points: ["1 kHz 영위상 고역통과 → 200 ms 창 FFT", "두 방법의 ζ 일치로 결과 신뢰도 확인"],
    demo: "/demo/ae-damping/",
  },
  {
    id: "backing-layer",
    title: "PVDF AE 센서 백킹층 두께 실험",
    year: "2026",
    tags: ["AE", "센서 설계", "실험"],
    summary: "백킹층 두께별 AE 이벤트를 추출해 진폭, 주파수 분포, 에너지 대역을 비교했습니다.",
    points: ["이벤트 자동 추출 + 특징 표 + 대표 스펙트럼 코드", "측정일·조건별 SNR 점검으로 유효 데이터 선별"],
  },
  {
    id: "microstructure",
    title: "PVDF 미세구조 응력해석",
    year: "2026 – 진행 중",
    tags: ["PDE Toolbox", "FEM"],
    summary: "기둥·절두체 미세구조를 붙인 PVDF 단위 셀을 축대칭 구조해석으로 비교해 감도가 좋은 형상을 찾습니다.",
  },
  {
    id: "afm-tip",
    title: "AFM 리페어 Tip 실시간 진단용 고감도 PVDF-AE 센서",
    year: "2026",
    tags: ["연구 제안", "AFM"],
    summary: "AFM 리페어 공정에서 Tip 상태를 실시간으로 진단하는 PVDF-AE 센서와 물리정보 AI 진단 개념을 설계했습니다.",
  },
  {
    id: "laser-deburring",
    title: "CFRP 레이저 디버링 AE-CNN 판정의 폐루프 제어 확장",
    year: "2026",
    tags: ["CNN", "수업 제안"],
    summary: "AE 신호 CWT 이미지로 디버링 상태를 판정하는 CNN을 블록 단위 폐루프 제어로 확장하는 방안을 제안했습니다.",
  },
  {
    id: "cutting-force",
    title: "PVDF 기반 밀링 절삭력 센서 제안",
    year: "2026",
    tags: ["센서 설계", "팀 프로젝트"],
    summary: "공구동력계를 대신할 저비용 PVDF 절삭력 센서의 형상 설계와 검증 계획을 제안했습니다.",
  },
];

// 연구 기록 — 메인 아래 목록 + Archive 페이지. 최신이 위로.
// href 를 채우면 오른쪽에 PDF 링크가 생깁니다 (public/files/ 에 넣고 "/files/이름.pdf")
export const records = [
  { date: "2026.11", type: "분석", title: "PDMS 두께별 FFT 감쇠 비교", note: "Δf, τ, ζ 두 방법 비교", href: null },
  { date: "2026.11", type: "분석", title: "Top-view 3색 분할 마모 측정", note: "인서트 A, B, C 적용", href: null },
  { date: "2026.11", type: "해석", title: "PVDF 미세구조 응력해석", note: "PDE Toolbox 축대칭", href: null },
  { date: "2026.10", type: "발표", title: "PVDF-AE 센서 연구 랩 발표", note: "백킹층 두께 실험 결과", href: null },
  { date: "2026.10", type: "보고서", title: "절삭가공학특론 Progress Report", note: "PVDF 절삭력 센서", href: null },
  { date: "2026.10", type: "제안서", title: "레이저 디버링 폐루프 제어 제안", note: "AI 반도체 장비 수업", href: null },
];

export const about = {
  education: [
    { period: "2026 –", text: "한양대학교 ERICA 기계공학과 석사과정, NIML" }, // [ ] 확인
    { period: "[ ]", text: "[ ] 학부 정보 입력" },
  ],
  skills: [
    { group: "신호", items: ["FFT · STFT · CWT", "Hilbert 포락선", "AE 이벤트 추출"] },
    { group: "영상", items: ["영상 정렬", "색 분할", "경계 추출"] },
    { group: "도구", items: ["MATLAB", "Python", "PDE Toolbox"] },
    { group: "실험", items: ["PVDF 센서 제작", "PLB 시험", "밀링 실험 데이터"] },
  ],
};
