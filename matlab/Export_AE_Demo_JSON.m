function Export_AE_Demo_JSON(outFile, D, opt)
% =====================================================================
% Export_AE_Demo_JSON  v1 (2026-12-02)
% 목적  : PDMS 두께별 FFT·포락선 결과를 포트폴리오 데모용 JSON으로 저장
%         → 만든 파일로 public/data/ae_damping_demo.json 을 덮어쓰면 데모가 실제 값으로 바뀜
%
% Input :
%   outFile  저장할 파일 경로 (예: 'ae_damping_demo.json')
%   D        struct
%     .thickness  1×nT   두께 [mm] (예: [1 5 10])
%     .modes      1×nM   공진 모드 주파수 [Hz] (예: [2000 3766 7500])
%     .f          1×nF   FFT 주파수 축 [Hz] (등간격, 0 채움 포함, 예: 1 Hz 간격)
%     .spec       nT×nF  두께별 FFT 크기 |X(f)| (선형, 이벤트 평균 등)
%     .bg         1×nF   (선택) 배경 구간 FFT 크기, 없으면 []
%     .t          1×nt   포락선 시간 축 [s] (이벤트 시작 = 0 근처)
%     .env        1×nM cell, 각 nT×nt  모드 대역 Hilbert 포락선 (선형)
%     .tau        nM×nT  포락선 지수 피팅 감쇠시간 [s]
%   opt      (선택) struct
%     .fRange     [1e3 2e5] 전체 스펙트럼 표시 범위 [Hz]
%     .nLog       600       로그 축 점 개수 (구간 최댓값으로 줄임)
%     .zoomHz     80        피크 확대 범위 ±[Hz]
%     .tMaxMs     200       포락선 표시 시간 [ms]
%     .nEnv       2000      포락선 점 개수 (줄여서 저장)
%     .example    false
%
% Output: outFile (UTF-8 JSON)
%   Δf  = 피크 진폭의 1/√2 (−3 dB) 두 점 사이 폭 (선형 보간)
%   ζ_bw  = Δf / (2 f_peak),  ζ_tau = 1 / (2π f_peak τ)   (×10⁻³ 단위로 저장)
%
% 툴박스 필요 없음. MATLAB R2016b 이상 (jsonencode)
% =====================================================================
fprintf('=== Export_AE_Demo_JSON v1 (2026-12-02) ===\n');
if nargin < 3, opt = struct(); end
def = struct('fRange', [1e3 2e5], 'nLog', 600, 'zoomHz', 80, 'tMaxMs', 200, 'nEnv', 2000, 'example', false);
fn = fieldnames(def);
for i = 1:numel(fn)
    if ~isfield(opt, fn{i}), opt.(fn{i}) = def.(fn{i}); end
end

th = D.thickness(:).';
nT = numel(th);
f = D.f(:).';
assert(size(D.spec, 1) == nT && size(D.spec, 2) == numel(f), 'D.spec 크기는 nT×nF 이어야 함');
ref = max(D.spec(:));

% ---------- 1) 전체 스펙트럼: 로그 축, 구간 최댓값 ----------
fl = logspace(log10(opt.fRange(1)), log10(opt.fRange(2)), opt.nLog);
ed = [fl(1), sqrt(fl(1:end-1) .* fl(2:end)), fl(end)];
J = struct();
J.meta = struct('example', logical(opt.example), 'note', sprintf('exported %s', datestr(now, 'yyyy-mm-dd HH:MM')));
J.thickness = th;
J.modes = D.modes(:).';
J.fft = struct('f', {r1(fl)}, 'spec', struct(), 'bg', []);
for k = 1:nT
    J.fft.spec.(key(th(k))) = r1(db(binMax(f, D.spec(k, :), ed), ref));
end
if isfield(D, 'bg') && ~isempty(D.bg)
    J.fft.bg = r1(db(binMax(f, D.bg(:).', ed), ref));
else
    J.fft.bg = nan(1, numel(fl)); % → null, 그래프에 안 그려짐
end

% ---------- 2) 모드별 확대·Δf, 포락선·τ ----------
J.zoom = struct(); J.envelope = struct();
S = struct('df', struct(), 'zeta_bw', struct(), 'zeta_tau', struct(), 'tau_ms', struct());
t = D.t(:).';
keepT = find(t >= 0 & t <= opt.tMaxMs / 1e3);
idxT = keepT(unique(round(linspace(1, numel(keepT), min(opt.nEnv, numel(keepT))))));
for m = 1:numel(D.modes)
    f0 = D.modes(m);
    mk = key(round(f0));
    sel = f >= f0 - opt.zoomHz & f <= f0 + opt.zoomHz;
    fz = f(sel);
    Z = struct('f', {r1(fz - f0)}, 'spec', struct(), 'df', struct());
    E = struct('t_ms', {round(t(idxT) * 1e3 * 100) / 100}, 'env', struct(), 'fit', struct(), 'tau_ms', struct());
    env = D.env{m};
    for k = 1:nT
        tk = key(th(k));
        z = D.spec(k, sel);
        z = z / max(z);
        [df, fLo, fHi, fPk] = halfPower(fz, z);
        Z.spec.(tk) = round(z * 1e4) / 1e4;
        Z.df.(tk) = struct('df', r2(df), 'fl', r2(fLo - f0), 'fh', r2(fHi - f0));

        tau = D.tau(m, k);
        e = env(k, :) / max(env(k, :));
        ed2 = e(idxT);
        [~, i0] = max(ed2);
        fit = nan(size(ed2));
        tt = t(idxT);
        fit(i0:end) = ed2(i0) * exp(-(tt(i0:end) - tt(i0)) / tau);
        E.env.(tk) = round(ed2 * 1e4) / 1e4;
        E.fit.(tk) = round(fit * 1e4) / 1e4;
        E.tau_ms.(tk) = r2(tau * 1e3);

        S.df.(mk).(tk) = r2(df);
        S.zeta_bw.(mk).(tk) = round(df / (2 * fPk) * 1e6) / 1e3;
        S.zeta_tau.(mk).(tk) = round(1 / (2 * pi * fPk * tau) * 1e6) / 1e3;
        S.tau_ms.(mk).(tk) = r2(tau * 1e3);
        fprintf('  %6.0f Hz, %2g mm : Δf %6.2f Hz, τ %6.2f ms, ζ_bw %.3f, ζ_τ %.3f (×1e-3)\n', ...
            f0, th(k), df, tau * 1e3, S.zeta_bw.(mk).(tk), S.zeta_tau.(mk).(tk));
    end
    J.zoom.(mk) = Z;
    J.envelope.(mk) = E;
end
J.summary = S;

txt = jsonencode(J);
% MATLAB 필드 이름은 숫자로 시작할 수 없어서 'x1', 'x7500' 으로 저장 → JSON 키를 '1', '7500' 으로 되돌림
txt = regexprep(txt, '"x(\d+)":', '"$1":');
fid = fopen(outFile, 'w', 'n', 'UTF-8');
assert(fid > 0, '파일을 열 수 없음: %s', outFile);
fwrite(fid, txt, 'char');
fclose(fid);
fprintf('저장: %s (%.0f KB)\n', outFile, numel(txt) / 1024);
end

% ---------------------------------------------------------------------
function k = key(v)
k = sprintf('x%d', round(v));
end
function y = r1(x)
y = round(double(x) * 10) / 10;
end
function y = r2(x)
y = round(double(x) * 100) / 100;
end
function y = db(x, ref)
y = 20 * log10(max(x, 1e-12) / ref);
end
function y = binMax(f, s, ed)
y = zeros(1, numel(ed) - 1);
for i = 1:numel(y)
    sel = f >= ed(i) & f <= ed(i + 1);
    if any(sel)
        y(i) = max(s(sel));
    else
        y(i) = interp1(f, s, (ed(i) + ed(i + 1)) / 2, 'linear', 0);
    end
end
end
function [df, fLo, fHi, fPk] = halfPower(f, z)
% 정규화 피크(최대 1)에서 1/√2 를 지나는 두 점 (선형 보간)
h = 1 / sqrt(2);
[~, ip] = max(z);
fPk = f(ip);
lo = ip;
while lo > 1 && z(lo) > h, lo = lo - 1; end
hi = ip;
while hi < numel(z) && z(hi) > h, hi = hi + 1; end
fLo = interp1([z(lo) z(lo + 1)], [f(lo) f(lo + 1)], h);
fHi = interp1([z(hi) z(hi - 1)], [f(hi) f(hi - 1)], h);
df = fHi - fLo;
end
