/** @type {import('next').NextConfig} */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig = {
  output: "export", // 정적 파일로 내보냄 → Vercel, GitHub Pages 어디든 올라감
  trailingSlash: true,
  images: { unoptimized: true },
  basePath,
};

export default nextConfig;
