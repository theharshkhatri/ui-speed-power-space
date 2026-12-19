#!/usr/bin/env node
/**
 * Zero-dependency stack & OKLCH theme recommender CLI.
 *
 * Examples:
 *   node recommend-stack.mjs --type saas --framework react --theme clinical-teal
 *   node recommend-stack.mjs --type 3d --framework react --theme arctic-cyan --emit-css
 *   node recommend-stack.mjs --list-libraries
 *   node recommend-stack.mjs --list-themes
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const flagValue = (name, fallback = null) => {
    const idx = args.indexOf(name);
    return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};

const { libraries } = JSON.parse(
    fs.readFileSync(path.join(rootDir, 'registries/ui-libraries.json'), 'utf8'),
);
const { themes } = JSON.parse(
    fs.readFileSync(path.join(rootDir, 'registries/themes.json'), 'utf8'),
);
const { architectures } = JSON.parse(
    fs.readFileSync(path.join(rootDir, 'registries/architectures.json'), 'utf8'),
);

if (args.includes('--list-libraries')) {
    console.log(`\n=== Registered UI / WebGL / WebGPU Libraries (${libraries.length}) ===`);
    const grouped = new Map();
    for (const lib of libraries) {
        if (!grouped.has(lib.category)) {
            grouped.set(lib.category, []);
        }
        grouped.get(lib.category).push(lib);
    }
    for (const [cat, items] of grouped) {
        console.log(`\n[${cat}]`);
        for (const lib of items) {
            const tag = lib.custom ? ' (custom)' : '';
            console.log(
                `  - ${lib.id}: ${lib.name}${tag} | gpu=${lib.gpuEngine} | weight=${lib.weightRisk} | ${lib.url}`,
            );
        }
    }
    console.log('');
    process.exit(0);
}

if (args.includes('--list-themes')) {
    console.log(`\n=== Registered OKLCH Themes (${themes.length}) ===`);
    for (const t of themes) {
        console.log(
            `  - ${t.id}: ${t.name} | best: ${t.recommendedFor.join(', ')} | ${t.mood}`,
        );
    }
    console.log('');
    process.exit(0);
}

if (args.includes('--list-architectures')) {
    console.log(`\n=== Registered Scalable Architectures (${architectures.length}) ===`);
    for (const a of architectures) {
        console.log(
            `  - ${a.id}: ${a.name} | best: ${a.bestFor.join(', ')}`,
        );
    }
    console.log('');
    process.exit(0);
}

const BLUEPRINTS = {
    erp: {
        label: 'Enterprise ERP / High-Density Operational App',
        density: 'Standard 40px rows / Terminal 32px rows (0ms focus)',
        defaultTheme: 'clinical-teal',
        defaultArch: 'monolith-inertia',
        picks: ['radix-ui', 'shadcn-ui', 'tanstack-table', 'tanstack-virtual', 'cmdk', 'sonner', 'tabler-icons'],
        avoid: ['aceternity-ui', 'react-bits', 'canvas-ui', 'openshaders', 'threejs'],
    },
    saas: {
        label: 'Modern SaaS Web App',
        density: 'Standard 40px rows + Slide-over Detail Sheets',
        defaultTheme: 'cobalt-sapphire',
        defaultArch: 'nextjs-rsc',
        picks: ['radix-ui', 'shadcn-ui', 'tanstack-table', 'recharts', 'cmdk', 'sonner', 'lucide'],
        avoid: ['Stacking heavy WebGL/shader backgrounds behind forms'],
    },
    dashboard: {
        label: 'Data-Heavy Analytics & Monitoring Dashboard',
        density: 'Compact 32-36px rows + Canvas charts for 10k+ points',
        defaultTheme: 'amber-obsidian',
        defaultArch: 'spa-vite',
        picks: ['radix-ui', 'shadcn-ui', 'tanstack-table', 'tanstack-virtual', 'apache-echarts', 'cmdk', 'tabler-icons'],
        avoid: ['SVG charts on 10k+ live points', 'Continuous blur animations'],
    },
    landing: {
        label: 'High-Impact Product Landing / Marketing Site',
        density: 'Editorial (1 focused section per screen, LCP <= 1.5s)',
        defaultTheme: 'slate-violet',
        defaultArch: 'astro-editorial',
        picks: ['shadcn-ui', 'react-bits', 'aceternity-ui', 'motion', 'lucide'],
        avoid: ['Using > 2 heavy creative/motion widgets above the fold'],
    },
    '3d': {
        label: 'Interactive 3D / WebGL / WebGPU Showcase',
        density: 'Single shared GPU canvas + static reduced-motion fallback',
        defaultTheme: 'arctic-cyan',
        defaultArch: 'webgl-webgpu-studio',
        picks: ['shadcn-ui', 'canvas-ui', 'threejs', 'react-three-fiber', 'ogl', 'lucide'],
        avoid: ['Multiple live WebGL canvases (> 1 per viewport)', 'Uncompressed 4K PNG textures', 'Backdrop blur over live 60fps canvas'],
    },
    shader: {
        label: 'Creative WebGL / WebGPU Shader Experience',
        density: 'Full-bleed lazy shader + high-contrast foreground scrim',
        defaultTheme: 'arctic-cyan',
        defaultArch: 'webgl-webgpu-studio',
        picks: ['openshaders', 'canvas-ui', 'ogl', 'lucide'],
        avoid: ['Moving shaders behind dense body text without scrim', 'Ignoring prefers-reduced-motion'],
    },
    ecommerce: {
        label: 'Fast E-Commerce / Storefront',
        density: 'Mobile-first >= 44px touch targets + instant add-to-cart feedback',
        defaultTheme: 'emerald-sage',
        defaultArch: 'nextjs-rsc',
        picks: ['radix-ui', 'shadcn-ui', 'vaul', 'sonner', 'lucide'],
        avoid: ['Heavy 3D viewers loaded eagerly on collection pages'],
    },
    docs: {
        label: 'Ultra-Fast Documentation / Content Site',
        density: 'Editorial reading measure (60-72ch), near-zero JS',
        defaultTheme: 'monochrome-zinc',
        defaultArch: 'astro-editorial',
        picks: ['daisyui', 'cmdk', 'lucide'],
        avoid: ['Heavy SPA motion libs and GPU canvases'],
    },
};

const type = (flagValue('--type', 'saas') || 'saas').toLowerCase();
const framework = flagValue('--framework', null)?.toLowerCase() ?? null;
const blueprint = BLUEPRINTS[type];

if (!blueprint) {
    console.error(
        `Unknown --type '${type}'. Valid options: ${Object.keys(BLUEPRINTS).join(', ')}`,
    );
    process.exit(1);
}

const themeId = flagValue('--theme', blueprint.defaultTheme);
const theme = themes.find((t) => t.id === themeId) ?? themes[0];
const archId = flagValue('--arch', blueprint.defaultArch);
const arch = architectures.find((a) => a.id === archId) ?? architectures[0];
const libMap = new Map(libraries.map((l) => [l.id, l]));

console.log(`\n=== Stack Recommendation: ${blueprint.label} ===`);
console.log(`Arch:    ${arch.name} (${arch.id})`);
console.log(`Density: ${blueprint.density}`);
console.log(`Theme:   ${theme.name} (${theme.id}) — ${theme.mood}`);
if (framework) {
    console.log(`Filter:  framework=${framework}`);
}

console.log('\nRecommended Folder Tree:');
for (const folder of arch.topFolders) {
    console.log(`  ${folder}`);
}
console.log('Architecture Boundaries:');
for (const rule of arch.boundaries) {
    console.log(`  - ${rule}`);
}

const FRAMEWORK_ALIASES = {
    inertia: ['inertia', 'react'],
    nextjs: ['nextjs', 'react'],
    nuxt: ['nuxt', 'vue'],
    sveltekit: ['sveltekit', 'svelte'],
};
const acceptedFrameworks = framework
    ? new Set(FRAMEWORK_ALIASES[framework] ?? [framework])
    : null;

console.log('\nRecommended Libraries:');
for (const id of blueprint.picks) {
    const lib = libMap.get(id);
    if (!lib) {
        continue;
    }
    const matchesFramework =
        !acceptedFrameworks ||
        lib.frameworks.some(
            (f) => acceptedFrameworks.has(f) || f === 'any' || f === 'web',
        );
    if (!matchesFramework) {
        console.log(
            `  [~] ${lib.name} (${lib.url}) — check framework adapter for '${framework}'`,
        );
        continue;
    }
    console.log(
        `  [+] ${lib.name} [${lib.weightRisk} weight | gpu: ${lib.gpuEngine}] — ${lib.url}`,
    );
    console.log(`      ${lib.perfNotes}`);
}

console.log('\nAvoid / Guardrails:');
for (const item of blueprint.avoid) {
    console.log(`  [-] ${item}`);
}

console.log('\nHard Speed · Power · Space Budgets:');
console.log('  LCP <= 2.5s | INP <= 200ms | TBT <= 50ms | CLS 0 | Chunk <= 450 KB raw | DPR <= 2 | DOM < 1,500');

if (args.includes('--emit-css')) {
    const toCssVar = (k) =>
        '--' + k.replace(/([A-Z])/g, '-$1').toLowerCase();
    console.log(`\n/* Theme: ${theme.name} (${theme.id}) */`);
    console.log(':root {');
    console.log(`  --radius: ${theme.radius};`);
    for (const [k, v] of Object.entries(theme.light)) {
        console.log(`  ${toCssVar(k)}: ${v};`);
    }
    console.log('}');
    console.log('\n.dark {');
    for (const [k, v] of Object.entries(theme.dark)) {
        console.log(`  ${toCssVar(k)}: ${v};`);
    }
    console.log('}');
}
console.log('');
