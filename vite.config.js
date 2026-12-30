import { copyFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages는 /referral-mockup/ 아래에서 열립니다.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/referral-mockup/' : '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      // 하위 주소로 바로 들어와도 열리도록 404 페이지로 같은 화면을 보여 줍니다.
      name: 'pages-fallback',
      apply: 'build',
      writeBundle: ({ dir }) => copyFileSync(`${dir}/index.html`, `${dir}/404.html`),
    },
  ],
}))
