// 서버·클라이언트 공용: basePath 붙이기 (GitHub Pages 하위 경로용)
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const withBasePath = (p) => (p && p.startsWith("/") ? BASE + p : p);
