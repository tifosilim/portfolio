"""
데모용 '예시' 데이터를 만드는 스크립트 (실제 실험 데이터 아님).

실제 데이터로 바꿀 때는 matlab/Export_Wear_Demo_JSON.m,
matlab/Export_AE_Demo_JSON.m 으로 같은 형식의 JSON을 만들어
public/data/ 의 파일을 덮어쓰면 됩니다.

실행: python scripts/make_example_data.py
"""
import json
import os

import numpy as np
from scipy.signal import butter, sosfiltfilt, hilbert

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "data")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def r(a, n=2):
    return [round(float(v), n) for v in a]


# ------------------------------------------------------------------
# 1) 공구 마모 (Top-view WearFront) 예시
# ------------------------------------------------------------------
passes = list(range(0, 80, 5))
s = np.arange(0, 5001, 25.0)  # 날 방향 거리 [px]
ns = len(s)


def bump(center, width, amp):
    return amp * np.exp(-0.5 * ((s - center) / width) ** 2)


def smooth_noise(scale, corr=6):
    n = rng.normal(0, 1, ns + 4 * corr)
    k = np.exp(-0.5 * (np.arange(-2 * corr, 2 * corr + 1) / corr) ** 2)
    k /= k.sum()
    return scale * np.convolve(n, k, mode="same")[2 * corr: 2 * corr + ns] * 3


# 날 모양(Pass 0 기준 띠 폭) — 인서트마다 조금씩 다르게
band0 = {
    "A": 26 + 4 * np.sin(s / 900),
    "B": 24 + 3 * np.cos(s / 700),
    "C": 28 + 5 * np.sin(s / 1100 + 1),
}

# 마모 진행 모양(0~1) — B, C 는 3단계(초기 증가 → 평평 → 증가), A 는 천천히
def growth(kind, p):
    t = p / 75
    if kind == "A":
        return 0.15 * t + 0.35 * t ** 4
    if kind == "B":
        return 0.35 * (1 - np.exp(-p / 4)) + 0.65 * max(0, (p - 45) / 30) ** 1.6
    return 0.40 * (1 - np.exp(-p / 4)) + 0.60 * max(0, (p - 40) / 35) ** 1.3


zones = {
    "A": bump(1400, 350, 22) + bump(3600, 500, 14) + 2,
    "B": bump(2200, 450, 38) + bump(4200, 300, 22) + 3,
    "C": bump(1900, 700, 34) + bump(3400, 500, 20) + 4,
}

wear = {"meta": {
    "example": True,
    "unit": "px",
    "umPerPx": None,
    "passes": passes,
    "s": r(s, 0),
    "note": "예시 데이터입니다. 실제 값이 아닙니다.",
}, "inserts": {}}

for ins in ["A", "B", "C"]:
    prev = np.zeros(ns)
    rows = []
    for p in passes:
        g = growth(ins, p)
        inner = zones[ins] * g * (1 + 0.15 * np.sin(s / 300 + p / 10))
        inner += np.abs(smooth_noise(0.6))
        if p == 0:
            inner = np.zeros(ns)
        inner = np.maximum(inner, prev)  # 누적 마모는 줄지 않음
        prev = inner
        outer = np.abs(smooth_noise(0.5))  # 외부 경계: 측정 잡음 수준
        if ins == "A" and p == 75:  # A Pass 75 치핑
            chip = bump(1500, 160, 140)
            chip[chip < 8] = 0
            outer = outer + chip
            inner = np.maximum(inner, chip + band0[ins] * 0.6 * (chip > 0))
        rows.append({
            "pass": p,
            "inner": r(inner, 1),
            "outer": r(outer, 1),
            "p95": round(float(np.percentile(inner, 95)), 1),
            "median": round(float(np.median(inner)), 1),
            "chipMax": round(float(outer.max()) if outer.max() >= 20 else 0, 1),
            "image": None,  # 실제 사진 경로 (예: "/data/img/A_75.jpg")
        })
    wear["inserts"][ins] = {"band0": r(band0[ins], 1), "passes": rows}

with open(os.path.join(OUT, "wear_demo.json"), "w", encoding="utf-8") as f:
    json.dump(wear, f, ensure_ascii=False, separators=(",", ":"))

# ------------------------------------------------------------------
# 2) AE 감쇠 (PDMS 두께별 FFT) 예시
# ------------------------------------------------------------------
fs = 500_000
T = 0.2
t = np.arange(int(fs * T)) / fs
modes = [2000.0, 3770.0, 7500.0]
thick = [1, 5, 10]
# 예시 감쇠시간 [s] (실제 값 아님)
tau = {1: [0.030, 0.045, 0.036], 5: [0.026, 0.026, 0.024], 10: [0.026, 0.021, 0.014]}
amp = {1: [1.0, 0.55, 0.35], 5: [1.0, 0.50, 0.30], 10: [1.0, 0.45, 0.25]}

nfft = fs  # 1 s 로 0 채움 → 1 Hz 간격
f_axis = np.fft.rfftfreq(nfft, 1 / fs)
f_log = np.logspace(np.log10(1e3), np.log10(2e5), 600)
bg_sig = rng.normal(0, 0.002, t.size)
bg_spec = np.abs(np.fft.rfft(bg_sig, nfft))


def to_db(x, ref):
    return 20 * np.log10(np.maximum(x, 1e-12) / ref)


def env_fit(env, tt, f0):
    # 최대값 이후 구간에서 log 포락선 직선 맞춤 → τ
    i0 = int(np.argmax(env)) + int(0.002 * fs)  # 최대값 2 ms 뒤부터 (필터 과도구간 제외)
    seg = env[i0:]
    tt2 = tt[i0:] - tt[i0]
    below = np.nonzero(seg < env.max() * 0.1)[0]
    end = below[0] if below.size else seg.size  # 처음 10 % 아래로 떨어지는 곳까지만 (끝부분 가장자리 효과 제외)
    keep = np.zeros(seg.size, bool)
    keep[:end] = seg[:end] < env.max() * 0.9
    A = np.vstack([tt2[keep], np.ones(keep.sum())]).T
    k, b = np.linalg.lstsq(A, np.log(seg[keep]), rcond=None)[0]
    return -1 / k


ae = {"meta": {"example": True, "fs": fs, "window_ms": 200,
               "note": "예시 데이터입니다. 실제 값이 아닙니다."},
      "thickness": thick, "modes": modes,
      "fft": {"f": r(f_log, 1), "spec": {}, "bg": None},
      "zoom": {}, "envelope": {}, "summary": {"df": {}, "zeta_bw": {}, "zeta_tau": {}, "tau_ms": {}}}

spec_raw = {}
ref = None
for th in thick:
    sig = np.zeros_like(t)
    for m, f0 in enumerate(modes):
        sig += amp[th][m] * np.exp(-t / tau[th][m]) * np.sin(2 * np.pi * f0 * t + rng.uniform(0, 6))
    # 광대역 성분 (짧게 사라짐)
    sig += 0.05 * np.exp(-t / 0.0008) * rng.normal(0, 1, t.size)
    sig += rng.normal(0, 0.002, t.size)
    spec = np.abs(np.fft.rfft(sig, nfft))
    spec_raw[th] = (sig, spec)
    ref = max(ref or 0, spec.max())

ae["fft"]["bg"] = r(to_db(np.interp(f_log, f_axis, bg_spec), ref), 1)
for th in thick:
    sig, spec = spec_raw[th]
    # 로그 축용: 구간 최댓값으로 줄이기
    edges = np.sqrt(f_log[:-1] * f_log[1:])
    edges = np.concatenate([[f_log[0]], edges, [f_log[-1]]])
    vals = []
    for a, b in zip(edges[:-1], edges[1:]):
        sel = (f_axis >= a) & (f_axis <= b)
        vals.append(spec[sel].max() if sel.any() else np.interp((a + b) / 2, f_axis, spec))
    ae["fft"]["spec"][str(th)] = r(to_db(np.array(vals), ref), 1)

for m, f0 in enumerate(modes):
    key = str(int(f0))
    span = 80
    sel = (f_axis >= f0 - span) & (f_axis <= f0 + span)
    fz = f_axis[sel]
    ae["zoom"][key] = {"f": r(fz - f0, 1), "spec": {}, "df": {}}
    sos = butter(4, [f0 * 0.85, f0 * 1.15], btype="band", fs=fs, output="sos")
    tt_ds = t[::50]
    ae["envelope"][key] = {"t_ms": r(tt_ds * 1e3, 2), "env": {}, "fit": {}, "tau_ms": {}}
    for th in thick:
        sig, spec = spec_raw[th]
        z = spec[sel] / spec[sel].max()
        # −3 dB 반전력 대역폭 (보간)
        half = 1 / np.sqrt(2)
        ipk = int(np.argmax(z))
        lo = ipk
        while lo > 0 and z[lo] > half:
            lo -= 1
        hi = ipk
        while hi < len(z) - 1 and z[hi] > half:
            hi += 1
        fl = np.interp(half, [z[lo], z[lo + 1]], [fz[lo], fz[lo + 1]])
        fh = np.interp(half, [z[hi], z[hi - 1]], [fz[hi], fz[hi - 1]])
        df = fh - fl
        f_pk = fz[ipk]
        ae["zoom"][key]["spec"][str(th)] = r(z, 4)
        ae["zoom"][key]["df"][str(th)] = {"df": round(df, 2), "fl": round(fl - f0, 2),
                                          "fh": round(fh - f0, 2)}
        env = np.abs(hilbert(sosfiltfilt(sos, sig)))
        tau_fit = env_fit(env, t, f0)
        env_ds = env[::50] / env.max()
        i0 = int(np.argmax(env_ds))
        fit = np.full_like(env_ds, np.nan)
        fit[i0:] = env_ds[i0] * np.exp(-(tt_ds[i0:] - tt_ds[i0]) / tau_fit)
        ae["envelope"][key]["env"][str(th)] = r(env_ds, 4)
        ae["envelope"][key]["fit"][str(th)] = [None if np.isnan(v) else round(float(v), 4) for v in fit]
        ae["envelope"][key]["tau_ms"][str(th)] = round(tau_fit * 1e3, 2)
        ae["summary"]["df"].setdefault(key, {})[str(th)] = round(df, 2)
        ae["summary"]["zeta_bw"].setdefault(key, {})[str(th)] = round(df / (2 * f_pk) * 1e3, 3)
        ae["summary"]["zeta_tau"].setdefault(key, {})[str(th)] = round(1 / (2 * np.pi * f_pk * tau_fit) * 1e3, 3)
        ae["summary"]["tau_ms"].setdefault(key, {})[str(th)] = round(tau_fit * 1e3, 2)

with open(os.path.join(OUT, "ae_damping_demo.json"), "w", encoding="utf-8") as f:
    json.dump(ae, f, ensure_ascii=False, separators=(",", ":"))

print("ok")
print(json.dumps(ae["summary"], indent=1))
for ins in "ABC":
    print(ins, [(row["pass"], row["p95"], row["median"], row["chipMax"]) for row in wear["inserts"][ins]["passes"]][::3])
