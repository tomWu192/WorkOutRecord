import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    {
      name: "offline-shell",
      enforce: "post",
      generateBundle(_, bundle) {
        const files = [
          "/",
          ...Object.keys(bundle)
            .filter((f) => f.startsWith("assets/"))
            .map((f) => "/" + f),
        ];
        this.emitFile({
          type: "asset",
          fileName: "sw.js",
          source: `
 const name="fitlog-${Date.now()}"
 self.addEventListener("install",e=>e.waitUntil(caches.open(name).then(c=>c.addAll(${JSON.stringify(files)})).then(()=>self.skipWaiting())))
 self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("fitlog-")&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
 self.addEventListener("fetch",e=>{
 if(e.request.method==="GET"&&new URL(e.request.url).origin===location.origin)
 e.respondWith(caches.open(name).then(async c=>await c.match(e.request.mode==="navigate"?"/":e.request)||fetch(e.request)))
 })
 `,
        });
      },
    },
  ],
  build: {
    rollupOptions: {
      output: { manualChunks: { charts: ["recharts"], validation: ["zod"] } },
    },
  },
});
