import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({ mode }) => {
  const publicDemo = mode === "public-demo";
  return {
    plugins: [
      react(),
      {
        name: "public-demo-policy",
        transformIndexHtml() {
          return publicDemo
            ? [
                {
                  tag: "meta",
                  attrs: {
                    "http-equiv": "Content-Security-Policy",
                    content:
                      "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'",
                  },
                  injectTo: "head-prepend",
                },
              ]
            : [];
        },
      },
    ],
    base: publicDemo ? "/ai-retail-growth-strategy-lab/" : "/",
    define: { __PUBLIC_DEMO__: JSON.stringify(publicDemo) },
    server: { hmr: false },
  };
});
