import path from "node:path";
import { fileURLToPath } from "node:url";

/* 상위 폴더(plasmatech-renewal)에 pnpm-lock.yaml 이 있어서 Turbopack 이 그쪽을 루트로 잡지 않도록 고정합니다. */
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: projectRoot,
  },
  /* 관리자 이미지 올리기(최대 10MB)가 서버 액션을 거칩니다. 기본값은 1MB 입니다. */
  experimental: {
    serverActions: { bodySizeLimit: "11mb" },
  },
};

export default nextConfig;
