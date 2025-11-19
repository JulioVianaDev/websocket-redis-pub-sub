import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { resolve } from "path";
import commonjs from "vite-plugin-commonjs";
import checker from "vite-plugin-checker";
import { config } from "dotenv";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";

const rootDir = resolve(__dirname, "..");
config({ path: resolve(rootDir, ".env") });

export default defineConfig(() => {
    const env = process.env;
    return {
        plugins: [
            react(),
            commonjs(),
            checker({
                typescript: {},
            }),
            tailwindcss(),
            tanstackRouter({
                target: "react",
                autoCodeSplitting: true,
                routesDirectory: "./src/pages",
                generatedRouteTree: "./src/route-tree.gen.ts",
                routeFileIgnorePrefix: "-",
                spa: {
                    enabled: true,
                },
                routeToken: "layout",
            }),
        ],
        build: {
            outDir: "build",
            sourcemap: false,
            chunkSizeWarningLimit: 1000,
            rollupOptions: {
                output: {
                    manualChunks: {
                        // Core React libraries
                        "react-vendor": [
                            "react",
                            "react-dom",
                            "react/jsx-runtime",
                        ],

                        // TanStack libraries
                        tanstack: [
                            "@tanstack/react-query",
                            "@tanstack/react-router",
                        ],

                        // Radix UI components - split into logical groups
                        "radix-ui-core": [
                            "@radix-ui/react-dialog",
                            "@radix-ui/react-dropdown-menu",
                            "@radix-ui/react-popover",
                            "@radix-ui/react-tooltip",
                            "@radix-ui/react-select",
                        ],
                        "radix-ui-forms": [
                            "@radix-ui/react-checkbox",
                            "@radix-ui/react-label",
                            "@radix-ui/react-radio-group",
                            "@radix-ui/react-slider",
                            "@radix-ui/react-switch",
                            "@radix-ui/react-toggle",
                            "@radix-ui/react-toggle-group",
                        ],
                        "radix-ui-layout": [
                            "@radix-ui/react-accordion",
                            "@radix-ui/react-collapsible",
                            "@radix-ui/react-tabs",
                            "@radix-ui/react-scroll-area",
                            "@radix-ui/react-separator",
                        ],
                        "radix-ui-misc": [
                            "@radix-ui/react-alert-dialog",
                            "@radix-ui/react-aspect-ratio",
                            "@radix-ui/react-avatar",
                            "@radix-ui/react-context-menu",
                            "@radix-ui/react-hover-card",
                            "@radix-ui/react-menubar",
                            "@radix-ui/react-navigation-menu",
                            "@radix-ui/react-progress",
                            "@radix-ui/react-toast",
                            "@radix-ui/react-slot",
                            "@radix-ui/react-icons",
                        ],

                        // Animation libraries
                        animation: ["framer-motion", "motion"],

                        // Form handling
                        forms: [
                            "react-hook-form",
                            "@hookform/resolvers",
                            "zod",
                        ],

                        // Charts
                        charts: ["recharts"],

                        // Drag and Drop
                        dnd: [
                            "@dnd-kit/core",
                            "@dnd-kit/modifiers",
                            "@dnd-kit/sortable",
                            "@dnd-kit/utilities",
                            "react-dnd",
                            "react-dnd-html5-backend",
                        ],

                        // Markdown and code highlighting
                        markdown: [
                            "react-markdown",
                            "rehype-highlight",
                            "remark-gfm",
                            "highlight.js",
                        ],

                        // Icons
                        icons: [
                            "lucide-react",
                            "react-icons",
                            "@remixicon/react",
                        ],

                        // Utilities
                        utils: [
                            "axios",
                            "date-fns",
                            "clsx",
                            "tailwind-merge",
                            "class-variance-authority",
                            "zustand",
                            "use-debounce",
                            "uuid",
                        ],

                        // Heavy individual libraries
                        socket: ["socket.io-client"],
                        "google-auth": ["@react-oauth/google"],
                        theme: ["next-themes"],
                        carousel: ["embla-carousel-react"],
                        cropper: ["react-advanced-cropper"],
                        "day-picker": ["react-day-picker"],
                        csv: ["papaparse"],
                    },
                },
            },
        },
        resolve: {
            alias: {
                "@": resolve(__dirname, "./src"),
                "@global-types": resolve(rootDir, "./types/dist"),
            },
        },
        define: {
            "process.env": JSON.stringify(env),
        },
    };
});
