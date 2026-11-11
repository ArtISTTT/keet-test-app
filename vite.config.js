import react from '@vitejs/plugin-react'

export default {
    root: './ui',
    build: {
        outdir: '../renderer',
        emptyOutDir: true,
    },
    base: './',
    plugins: [react()]
}