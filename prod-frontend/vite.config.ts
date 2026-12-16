import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // S3 버킷 루트 배포와 Vite 자산 경로를 일치시킨다.
  base: "/",
  plugins: [react()],
});
