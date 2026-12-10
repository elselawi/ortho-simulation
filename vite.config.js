import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    open: false,
    // The reel renderer starts its own server with this flag: HMR reloads during a capture
    // would corrupt the take when other agents are editing scenarios concurrently.
    ...(process.env.REEL_DISABLE_HMR ? { hmr: false } : {})
  },
  build: {
    target: 'es2022',
    sourcemap: true
  }
});
