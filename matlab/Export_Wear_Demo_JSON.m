function Export_Wear_Demo_JSON(outFile, s, passes, inserts, opt)
% =====================================================================
% Export_Wear_Demo_JSON  v1 (2026-12-02)
% 목적  : 공구 마모(Top-view WearFront) 결과를 포트폴리오 데모용 JSON으로 저장
%         → 만든 파일로 public/data/wear_demo.json 을 덮어쓰면 데모가 실제 값으로 바뀜
%
% Input :
%   outFile  저장할 파일 경로 (예: 'wear_demo.json')
%   s        1×nS   날 방향 거리 (모든 인서트·Pass 공통 격자) [px 또는 µm]
%   passes   1×nP   Pass 번호 (예: 0:5:75)
%   inserts  1×nI struct 배열, 필드:
%       .name   'A', 'B', 'C' (영문자로 시작)
%       .band0  1×nS   Pass 0 띠 폭 (바깥 경계 ~ 안쪽 경계 거리). 모르면 zeros 또는 25*ones
%       .inner  nP×nS  Pass 0 대비 안쪽 경계 깊이 (+ = PCD 쪽으로 들어감). 못 잰 곳은 NaN
%       .outer  nP×nS  Pass 0 대비 바깥 경계 손실 깊이 (+ = 깎임). 없으면 zeros
%       .image  (선택) 1×nP cell, 사진 경로 ('/data/img/A_75.jpg'), 없는 칸은 ''
%   opt      (선택) struct
%       .unit     'px'(기본) 또는 'µm'
%       .umPerPx  [] (기본) 또는 숫자
%       .chipPx   20 (기본) 바깥 경계가 이 값 이상이면 치핑으로 셈
%       .example  false (기본)
%
% Output: outFile (UTF-8 JSON)
%         행마다 p95 / median = 안쪽 깊이의 95번째 백분위수 / 중앙값 (NaN 제외)
%         chipMax = 바깥 경계 최댓값 (chipPx 미만이면 0)
%
% 예시  : (H03 결과를 행렬로 모은 뒤)
%   ins(1) = struct('name','A','band0',bandA,'inner',innerA,'outer',outerA);
%   ins(2) = struct('name','B','band0',bandB,'inner',innerB,'outer',outerB);
%   Export_Wear_Demo_JSON('wear_demo.json', s, 0:5:75, ins);
% 툴박스 필요 없음 (prctile 대신 직접 계산). MATLAB R2016b 이상 (jsonencode)
% =====================================================================
fprintf('=== Export_Wear_Demo_JSON v1 (2026-12-02) ===\n');
if nargin < 5, opt = struct(); end
if ~isfield(opt, 'unit'),    opt.unit = 'px'; end
if ~isfield(opt, 'umPerPx'), opt.umPerPx = []; end
if ~isfield(opt, 'chipPx'),  opt.chipPx = 20; end
if ~isfield(opt, 'example'), opt.example = false; end

s = s(:).';
passes = passes(:).';
nS = numel(s);
nP = numel(passes);

J = struct();
J.meta = struct('example', logical(opt.example), 'unit', opt.unit, ...
    'umPerPx', opt.umPerPx, 'passes', passes, 's', round1(s), ...
    'note', sprintf('exported %s', datestr(now, 'yyyy-mm-dd HH:MM')));
J.inserts = struct();

for k = 1:numel(inserts)
    I = inserts(k);
    assert(isequal(size(I.inner), [nP nS]), '%s.inner 크기는 %d×%d 이어야 함 (지금 %d×%d)', ...
        I.name, nP, nS, size(I.inner, 1), size(I.inner, 2));
    if ~isfield(I, 'outer') || isempty(I.outer), I.outer = zeros(nP, nS); end
    if ~isfield(I, 'band0') || isempty(I.band0), I.band0 = 25 * ones(1, nS); end
    hasImg = isfield(I, 'image') && ~isempty(I.image);

    rows = cell(1, nP);
    for p = 1:nP
        inn = I.inner(p, :);
        out = I.outer(p, :);
        v = inn(~isnan(inn));
        cm = max(out(~isnan(out)));
        if isempty(cm) || cm < opt.chipPx, cm = 0; end
        img = [];  % JSON null 이 아니라 [] 로 저장됨 → 데모에서 "사진 없음"으로 처리
        if hasImg && ~isempty(I.image{p}), img = I.image{p}; end
        rows{p} = struct('pass', passes(p), ...
            'inner', {round1(inn)}, 'outer', {round1(out)}, ...
            'p95', round1(pct(v, 95)), 'median', round1(pct(v, 50)), ...
            'chipMax', round1(cm), 'image', img);
        fprintf('  %s Pass %3d : P95 %6.1f, 중앙값 %6.1f, 치핑 %6.1f %s\n', I.name, passes(p), ...
            rows{p}.p95, rows{p}.median, rows{p}.chipMax, opt.unit);
    end
    J.inserts.(I.name) = struct('band0', {round1(I.band0(:).')}, 'passes', {rows});
end

txt = jsonencode(J);
fid = fopen(outFile, 'w', 'n', 'UTF-8');
assert(fid > 0, '파일을 열 수 없음: %s', outFile);
fwrite(fid, txt, 'char');
fclose(fid);
fprintf('저장: %s (%.0f KB)\n', outFile, numel(txt) / 1024);
end

% ---------------------------------------------------------------------
function y = round1(x)
y = round(double(x) * 10) / 10;
end

function q = pct(v, p)
% 선형 보간 백분위수 (MATLAB prctile 과 같은 방식, 툴박스 불필요)
if isempty(v), q = NaN; return; end
v = sort(v(:));
n = numel(v);
if n == 1, q = v; return; end
pos = (p / 100) * n + 0.5;
pos = min(max(pos, 1), n);
lo = floor(pos); hi = ceil(pos);
q = v(lo) + (pos - lo) * (v(hi) - v(lo));
end
