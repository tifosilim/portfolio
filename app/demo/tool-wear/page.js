import { demos } from "@/content/site";
import DemoHeader from "@/components/DemoHeader";
import HowTo from "@/components/HowTo";
import WearDemo from "./WearDemo";

export const metadata = { title: "공구 마모 · 치핑 측정" };
const demo = demos.find((d) => d.id === "tool-wear");

const HOW = [
  ["원본 정리.", "Pass별 Top-view 현미경 사진을 같은 형식과 이름 규칙으로 정리하고, 한 Pass에 사진이 여러 장이면 기준 사진을 고릅니다."],
  ["Pass 0 정렬.", "모든 사진을 Pass 0 좌표로 맞춥니다(회전 + 이동). 닳지 않는 PCD 면 무늬로 한 번 더 보정해 위아래로 밀린 오차를 줄입니다."],
  ["톤 정규화.", "Pass마다 조명과 노출이 달라 색이 바뀌므로 배경과 PCD 면 색을 기준으로 맞추고, 조명이 튄 Pass는 따로 표시합니다."],
  ["3색 분할.", "사진을 배경 / 갈색 마모 띠 / 노란 PCD 면으로 나누고, 바깥 경계(공구 외곽)와 안쪽 경계(띠 끝)를 선으로 뽑습니다."],
  ["마모 깊이.", "날을 따라 가는 거리 s마다 Pass 0 대비 안쪽 경계가 들어간 깊이 d(s)를 잽니다. 바깥 경계가 크게 깎인 곳은 치핑으로 따로 셉니다."],
  ["데모 보는 법.", "왼쪽에서 인서트와 Pass를 고르거나 재생을 누르세요. 그래프에 마우스를 올리면 값이 보입니다. 마모가 날 일부 구간에 몰리기 때문에 중앙값보다 P95(상위 5%)가 진행을 더 잘 보여줍니다."],
];

export default function Page() {
  return (
    <div className="wrap">
      <DemoHeader demo={demo} kicker="DEMO · 영상 처리" />
      <WearDemo />
      <HowTo items={HOW} />
    </div>
  );
}
