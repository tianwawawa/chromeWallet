// tailwind.config.ts
import type { Config } from "tailwindcss"

export default {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // 覆盖所有 TS/JS 组件
    "./src/popup/**/*.{js,jsx,ts,tsx}",
    "./src/pages/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {}
  },
  plugins: [],
  corePlugins: {
    preflight: false // 避免插件环境样式冲突
  }
} satisfies Config // 关键：用 satisfies 约束类型，确保配置合法
