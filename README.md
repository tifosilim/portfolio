# 임하민 연구 포트폴리오 사이트

Next.js로 만든 정적 사이트입니다. Vercel(랩 사이트와 같은 방식)이나 GitHub Pages에 그대로 올릴 수 있습니다.

## 폴더 구조

```
content/site.js          ← 사이트 글 거의 전부 (프로필, 데모 목록, 연구, 연구 기록, About)
public/data/             ← 데모 데이터 (JSON) — 지금은 "예시 데이터"
  wear_demo.json            공구 마모 데모
  ae_damping_demo.json      AE 감쇠 데모
public/img/              ← 메인·데모 목록에 나오는 데모 화면 캡처, 증명사진(me.jpg)
public/files/            ← (만들어서) 발표 PDF 등을 넣으면 연구 기록에서 링크
app/                     ← 페이지
  page.js                   메인 (검은 상단 바, 가운데 이름, 파이프라인 바, 데모 블록, 연구 기록)
  demo/                     데모 목록 + 데모 2개 (tool-wear, ae-damping)
  research/ about/ archive/ 왼쪽 고정 프로필 + 오른쪽 목록
components/              ← 공통 부품 (상단 바, 프로필, 단계 탭, 그래프 등)
matlab/                  ← 실제 결과를 데모 JSON으로 내보내는 MATLAB 함수
scripts/                 ← 예시 데이터 생성 스크립트 (Python)
```

글꼴(Noto Sans KR)은 패키지로 사이트 안에 같이 들어가서 외부 글꼴 서버가 필요 없습니다.

## 1. 글 고치기

`content/site.js`만 고치면 됩니다. `[ ]` 표시가 있는 곳(영문 이름, 소속, 지도교수, 이메일, GitHub, 사진, 학부)은 꼭 채워 주세요.
- `demos`: 데모 목록. `status: "공개"` 인 것만 메인에 큰 블록으로 나오고, `"준비 중"` 은 Demo 목록에만 나옵니다. 코드를 공개하면 `code`에 GitHub 주소를 넣으면 "코드 보기" 버튼이 켜집니다.
- `records`: 연구 기록. 메인에는 위 4개만, Archive에는 전부 나옵니다. `href`에 PDF 경로를 넣으면 링크가 생깁니다.
- `pipelineBar`: 메인 첫 화면 아래 파이프라인 바 문구.

실제 데이터로 바꾼 뒤에는 데모 화면을 다시 캡처해서 `public/img/demo-tool-wear.png`, `demo-ae-damping.png`를 바꿔 주세요 (가로 약 1900 px).

## 2. 실제 데이터로 바꾸기

데모는 `public/data/*.json`을 읽습니다. 지금 들어 있는 건 **예시 데이터**라서 화면에 "예시 데이터" 표시가 붙습니다.
공개 범위를 확인한 뒤, MATLAB에서 아래 함수로 JSON을 만들어 같은 이름으로 덮어쓰면 됩니다.

**공구 마모** — `matlab/Export_Wear_Demo_JSON.m`
```matlab
% s: 1×nS 날 방향 격자, inner/outer: nP×nS (Pass 0 대비 깊이, + = 들어감)
ins(1) = struct('name','A','band0',bandA,'inner',innerA,'outer',outerA);
ins(2) = struct('name','B','band0',bandB,'inner',innerB,'outer',outerB);
ins(3) = struct('name','C','band0',bandC,'inner',innerC,'outer',outerC);
Export_Wear_Demo_JSON('wear_demo.json', s, 0:5:75, ins);
```
- 단위를 µm로 바꾸려면 값을 환산해서 넣고 `opt.unit = 'µm'`.
- 실제 사진을 같이 보여주려면 `public/data/img/`에 사진을 넣고 `ins(k).image = {'', ..., '/data/img/A_75.jpg'}` (Pass마다 한 칸).

**AE 감쇠** — `matlab/Export_AE_Demo_JSON.m`
```matlab
D.thickness = [1 5 10];   D.modes = [2000 3766 7500];
D.f = f;  D.spec = spec;  % nT×nF 선형 |X(f)| (두께별 이벤트 평균 등)
D.bg = bg;                % 배경 FFT (없으면 [])
D.t = t;  D.env = env;    % env{m} = nT×nt 모드 대역 포락선
D.tau = tau;              % nM×nT 감쇠시간 [s]
Export_AE_Demo_JSON('ae_damping_demo.json', D);
```
- Δf와 ζ는 함수 안에서 다시 계산합니다 (−3 dB 선형 보간). 명령 창에 모드·두께별 Δf, τ, ζ가 찍히니 기존 결과와 같은지 확인하세요.

두 함수 모두 툴박스 없이 돌아갑니다 (MATLAB R2016b 이상). Octave 8.4에서 가짜 데이터로 시험했고, MATLAB에서는 아직 돌려 보지 않았습니다.

## 3. 올리기 (Vercel)

1. GitHub에서 새 저장소 만들기 (예: `portfolio`, Public)
2. 저장소 화면 → **Add file → Upload files** → 이 폴더 안의 파일·폴더를 전부 끌어다 놓기 → Commit
   (`node_modules`, `.next`, `out` 폴더는 올리지 않음)
3. [vercel.com](https://vercel.com) → GitHub로 로그인 → **Add New → Project** → 방금 저장소 **Import** → 설정 그대로 **Deploy**
4. 1~2분 뒤 `프로젝트이름.vercel.app` 주소가 나옵니다.

이후에는 GitHub에서 파일을 고치거나 다시 올리면 Vercel이 알아서 다시 배포합니다.

> GitHub Pages로 올리고 싶으면: 저장소 이름을 `아이디.github.io`로 만들고, `npm run build`로 생긴 `out/` 폴더 내용을 올리면 됩니다.

## (선택) 내 PC에서 미리 보기

Node.js를 설치한 경우에만:
```
npm install
npm run dev      → http://localhost:3000
```

## 예시 데이터 다시 만들기

```
python scripts/make_example_data.py
```
