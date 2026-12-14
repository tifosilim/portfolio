import { demos } from "@/content/site";
import DemoHeader from "@/components/DemoHeader";
import HowTo from "@/components/HowTo";
import AeDemo from "./AeDemo";

export const metadata = { title: "PVDF AE 센서 감쇠 정량화" };
const demo = demos.find((d) => d.id === "ae-damping");

const HOW = [
  ["PLB 입력.", "샤프심 파단(PLB)으로 같은 크기의 탄성파를 넣고, 감쇠재(PDMS) 두께 1 / 5 / 10 mm 센서로 각각 받습니다."],
  ["1 kHz 고역통과.", "60 Hz 험과 느린 흔들림을 없애려고 영위상 필터를 겁니다. 영위상이라 신호 시작 시각이 밀리지 않습니다."],
  ["200 ms 창 FFT.", "10 ms 창으로는 주파수 간격이 100 Hz라 10~20 Hz 수준의 대역폭을 잴 수 없어서, 창을 200 ms로 잡고 1 s로 0을 채웁니다."],
  ["−3 dB 대역폭 Δf.", "공진 피크에서 진폭이 1/√2가 되는 두 주파수 사이 폭입니다. ζ = Δf / (2f₀). 감쇠가 클수록 피크가 넓어집니다."],
  ["포락선 감쇠시간 τ.", "모드 주파수 근처만 통과시킨 신호의 Hilbert 포락선에 지수함수를 맞춥니다. ζ = 1 / (2π f₀ τ). 감쇠가 클수록 τ가 짧아집니다."],
  ["데모 보는 법.", "왼쪽에서 두께와 공진 모드를 고르세요. 맨 아래 그래프에서 두 방법의 ζ가 겹칠수록 결과를 믿을 수 있습니다."],
];

export default function Page() {
  return (
    <div className="wrap">
      <DemoHeader demo={demo} kicker="DEMO · 신호 처리" />
      <AeDemo />
      <HowTo items={HOW} />
    </div>
  );
}
