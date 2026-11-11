import react from '@vitejs/plugin-react'

export default {
  root: './ui',
  build: {
    outDir: '../renderer',
    emptyOutDir: true
  },
  base: './',
  plugins: [react()]
}
