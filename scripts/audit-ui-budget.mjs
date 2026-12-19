#!/usr/bin/env node
/**
 * Zero-dependency UI Speed · Power · Space budget & static audit script.
 * Works on any JS/TS frontend repo (React, Next.js, Inertia, Vue, Svelte, Vite, Astro).
 *
 * Usage:
 *   node audit-ui-budget.mjs
 *   node audit-ui-budget.mjs --root /path/to/project
 *   node audit-ui-budget.mjs --strict   # Exit 1 when warnings exceed zero
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const rootArgIndex = args.indexOf('--root');
const rootDir = path.resolve(
    rootArgIndex !== -1 && args[rootArgIndex + 1]
        ? args[rootArgIndex + 1]
        : process.cwd(),
);
const strict = args.includes('--strict');

const MAX_CHUNK_KB = 450;
const SOURCE_CANDIDATES = ['resources/js', 'src', 'app', 'components', 'pages'];
const CSS_CANDIDATES = ['resources/css', 'src', 'app', 'styles'];
const BUILD_CANDIDATES = [
    'public/build/assets',
    'dist/assets',
    'dist',
    'build/assets',
    '.next/static/chunks',
];
const CODE_EXT_RE = /\.(tsx|ts|jsx|js|mjs|vue|svelte|astro)$/;
const CSS_EXT_RE = /\.(css|scss)$/;
const IGNORE_DIRS = new Set([
    'node_modules',
    'vendor',
    '.git',
    '.next',
    'dist',
    'build',
    'public',
    'storage',
    'actions',
    'routes',
    'wayfinder',
    '__generated__',
    'coverage',
]);

const findings = {
    errors: [],
    warnings: [],
    info: [],
};

function existsDir(relPath) {
    const full = path.join(rootDir, relPath);
    return fs.existsSync(full) && fs.statSync(full).isDirectory() ? full : null;
}

function walkFiles(dir, extRe, results = [], seen = new Set()) {
    const resolved = path.resolve(dir);
    if (seen.has(resolved) || !fs.existsSync(resolved)) {
        return results;
    }
    seen.add(resolved);

    for (const entry of fs.readdirSync(resolved, { withFileTypes: true })) {
        if (IGNORE_DIRS.has(entry.name)) {
            continue;
        }
        const fullPath = path.join(resolved, entry.name);
        if (entry.isDirectory()) {
            walkFiles(fullPath, extRe, results, seen);
        } else if (entry.isFile() && extRe.test(entry.name)) {
            results.push(fullPath);
        }
    }
    return results;
}

function rel(filePath) {
    return path.relative(rootDir, filePath).replaceAll('\\', '/');
}

function scanSourceFiles() {
    const sourceDirs = SOURCE_CANDIDATES.map(existsDir).filter(Boolean);
    if (sourceDirs.length === 0) {
        findings.info.push('No standard JS/TS source directory found to scan.');
        return;
    }

    const files = [...new Set(sourceDirs.flatMap((d) => walkFiles(d, CODE_EXT_RE)))];
    findings.info.push(`Scanned ${files.length} source file(s).`);

    const hexColorRe = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g;
    const wildcardIconRe = /import\s+\*\s+as\s+\w+\s+from\s+['"](?:lucide-react|@tabler\/icons-react|@heroicons\/[^'"]+|react-icons[^'"]*)['"]/g;
    const rawHtmlRe = /dangerouslySetInnerHTML|v-html|\{@html|innerHTML\s*=/g;
    const imgTagRe = /<img\b([^>]*)>/gi;
    const dateInputRe = /<input\b[^>]*type=["']date["'][^>]*>/gi;
    const gpuUsageRe = /\b(requestAdapter|WebGLRenderingContext|WebGL2RenderingContext|getContext\(\s*['"](?:webgl2?|webgpu)['"]\)|new\s+THREE\.WebGLRenderer)\b/;
    const gpuDisposeRe = /\.(dispose|destroy)\s*\(/;
    const gpuLossRe = /(webglcontextlost|device\.lost)/;
    const dprCapRe = /Math\.min\([^)]*devicePixelRatio/;
    const objectUrlCreateRe = /URL\.createObjectURL\s*\(/;
    const objectUrlRevokeRe = /URL\.revokeObjectURL\s*\(/;
    const nonCompositedAnimRe = /@keyframes[\s\S]*?\b(?:width|height|top|left|margin|padding)\s*:/i;
    const barrelExportRe = /^\s*export\s+(?:\*|\{[^}]*\})\s+from\s+['"]/gm;
    const pageToPageImportRe = /from\s+['"](?:@\/|~\/|\.\.?\/)+pages\//;
    const engineUiImportRe = /from\s+['"](?:react|react-dom|vue|svelte|solid-js)(?:\/|['"])/;

    for (const file of files) {
        const content = fs.readFileSync(file, 'utf8');
        const relative = rel(file);
        const lineCount = content.split(/\r?\n/).length;
        const isConfigOrTheme =
            /(?:theme|token|colors?|chart|mail|print|email|fixture|mock|test|spec)/i.test(
                relative,
            );

        if (/(?:^|\/)index\.(tsx?|jsx?|mjs)$/.test(relative)) {
            const reExportCount = (content.match(barrelExportRe) || []).length;
            if (reExportCount >= 8) {
                findings.warnings.push(
                    `[ARCH/BUNDLE] Large barrel file (${reExportCount} re-exports) risks defeating tree-shaking & code splitting — prefer direct leaf imports: ${relative}`,
                );
            }
        }

        if (/(?:^|\/)pages\//.test(relative) && pageToPageImportRe.test(content)) {
            findings.errors.push(
                `[ARCH/DAG] Page-to-page import violates one-way architecture — move shared piece to features/ or components/shared/: ${relative}`,
            );
        }

        if (/(?:^|\/)(?:engine|scenes)\//.test(relative) && engineUiImportRe.test(content)) {
            findings.errors.push(
                `[POWER/ARCH] GPU engine/scene imports UI framework directly — keep engine pure TS to prevent re-render jank: ${relative}`,
            );
        }

        if (!isConfigOrTheme && lineCount > 450) {
            findings.warnings.push(
                `[ARCH/SPACE] Large source file (${lineCount} lines > 450) — consider splitting by responsibility: ${relative}`,
            );
        }

        if (wildcardIconRe.test(content)) {
            findings.errors.push(
                `[SPEED/BUNDLE] Wildcard icon import destroys tree-shaking: ${relative}`,
            );
        }
        wildcardIconRe.lastIndex = 0;

        if (rawHtmlRe.test(content)) {
            findings.warnings.push(
                `[SECURITY/XSS] Raw HTML injection API found (verify strict sanitization): ${relative}`,
            );
        }
        rawHtmlRe.lastIndex = 0;

        if (!isConfigOrTheme) {
            const hexMatches = content.match(hexColorRe);
            if (hexMatches && hexMatches.length >= 2) {
                findings.warnings.push(
                    `[TOKENS] ${hexMatches.length} raw hex color(s) found (${[...new Set(hexMatches)].slice(0, 4).join(', ')}): ${relative}`,
                );
            }
        }

        let imgMatch;
        while ((imgMatch = imgTagRe.exec(content)) !== null) {
            const attrs = imgMatch[1] || '';
            const hasWidth = /\bwidth\s*=/.test(attrs);
            const hasHeight = /\bheight\s*=/.test(attrs);
            const hasAspect = /\baspect-/.test(attrs);
            const hasAlt = /\balt\s*=/.test(attrs);

            if (!hasAlt) {
                findings.warnings.push(
                    `[A11Y] <img> missing alt attribute: ${relative}`,
                );
            }
            if (!((hasWidth && hasHeight) || hasAspect)) {
                findings.warnings.push(
                    `[SPEED/CLS] <img> missing explicit width/height (or aspect-*): ${relative}`,
                );
            }
        }

        if (dateInputRe.test(content)) {
            findings.info.push(
                `[CONSISTENCY] Native <input type="date"> detected (prefer shared DatePicker if present): ${relative}`,
            );
        }
        dateInputRe.lastIndex = 0;

        if (gpuUsageRe.test(content)) {
            if (!gpuDisposeRe.test(content)) {
                findings.errors.push(
                    `[POWER/VRAM] WebGL/WebGPU file lacks .dispose()/.destroy() cleanup: ${relative}`,
                );
            }
            if (!gpuLossRe.test(content)) {
                findings.warnings.push(
                    `[POWER/GPU] WebGL/WebGPU file lacks webglcontextlost / device.lost handling: ${relative}`,
                );
            }
            if (!dprCapRe.test(content)) {
                findings.warnings.push(
                    `[POWER/GPU] WebGL/WebGPU file has no visible devicePixelRatio cap (recommend <= 2): ${relative}`,
                );
            }
        }

        if (objectUrlCreateRe.test(content) && !objectUrlRevokeRe.test(content)) {
            findings.warnings.push(
                `[SPACE/RAM] URL.createObjectURL() without URL.revokeObjectURL() in same module: ${relative}`,
            );
        }

        if (nonCompositedAnimRe.test(content)) {
            findings.warnings.push(
                `[POWER/FPS] Possible layout-thrashing @keyframes property: ${relative}`,
            );
        }
    }
}

function scanCssFiles() {
    const cssDirs = CSS_CANDIDATES.map(existsDir).filter(Boolean);
    const files = [...new Set(cssDirs.flatMap((d) => walkFiles(d, CSS_EXT_RE)))];
    if (files.length === 0) {
        return;
    }

    let hasReducedMotion = false;
    let willChangeCount = 0;
    let backdropBlurCount = 0;

    for (const file of files) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('prefers-reduced-motion')) {
            hasReducedMotion = true;
        }
        willChangeCount += (content.match(/will-change\s*:/g) || []).length;
        backdropBlurCount += (content.match(/backdrop-filter\s*:/g) || []).length;
    }

    if (!hasReducedMotion) {
        findings.warnings.push(
            '[A11Y/POWER] No @media (prefers-reduced-motion: reduce) rule found in scanned CSS files.',
        );
    }
    if (willChangeCount > 6) {
        findings.warnings.push(
            `[SPACE/VRAM] ${willChangeCount} static will-change declarations found — remove excessive GPU layer promotion.`,
        );
    }
    if (backdropBlurCount > 8) {
        findings.info.push(
            `[POWER/GPU] ${backdropBlurCount} backdrop-filter declarations found — avoid layering over animating WebGL/WebGPU canvases.`,
        );
    }
}

function scanBuildAssets() {
    const buildDir = BUILD_CANDIDATES.map(existsDir).find(Boolean);
    if (!buildDir) {
        findings.info.push(
            'No production build directory found (run build first to inspect chunk sizes & fonts).',
        );
        return;
    }

    const assets = walkFiles(buildDir, /\.(js|mjs|css|woff2?|wasm|glb|ktx2|br|gz)$/);
    const jsChunks = [];
    let woffCount = 0;
    let woff2Count = 0;
    let compressedCount = 0;

    for (const asset of assets) {
        const stat = fs.statSync(asset);
        const kb = stat.size / 1024;
        const ext = path.extname(asset).toLowerCase();

        if (ext === '.woff') {
            woffCount++;
        } else if (ext === '.woff2') {
            woff2Count++;
        } else if (ext === '.br' || ext === '.gz') {
            compressedCount++;
        }

        if ((ext === '.js' || ext === '.mjs' || ext === '.css') && kb > MAX_CHUNK_KB) {
            findings.warnings.push(
                `[SPEED/BUNDLE] Asset exceeds ${MAX_CHUNK_KB} KB raw (${kb.toFixed(1)} KB): ${rel(asset)}`,
            );
        }

        if (ext === '.js' || ext === '.mjs') {
            jsChunks.push({ path: rel(asset), kb });
        }
    }

    jsChunks.sort((a, b) => b.kb - a.kb);
    if (jsChunks.length > 0) {
        const top = jsChunks
            .slice(0, 5)
            .map((c) => `${c.kb.toFixed(1)} KB ${path.basename(c.path)}`)
            .join(' | ');
        findings.info.push(`Top JS chunks (${rel(buildDir)}): ${top}`);
    }

    if (woffCount > 0 && woff2Count > 0) {
        findings.info.push(
            `[SPACE/FONTS] Found ${woffCount} .woff alongside ${woff2Count} .woff2 — modern browsers only need .woff2.`,
        );
    }

    if (assets.length > 0 && compressedCount === 0) {
        findings.info.push(
            '[SPEED/NET] No pre-compressed .br/.gz build files found — ensure Brotli/Gzip is enabled at CDN/Nginx.',
        );
    }
}

scanSourceFiles();
scanCssFiles();
scanBuildAssets();

console.log(`\n=== UI Speed · Power · Space Audit (${rootDir}) ===`);
for (const msg of findings.info) {
    console.log(`INFO    ${msg}`);
}
for (const msg of findings.warnings) {
    console.log(`WARN    ${msg}`);
}
for (const msg of findings.errors) {
    console.log(`ERROR   ${msg}`);
}
console.log(
    `\nSummary: ${findings.errors.length} error(s), ${findings.warnings.length} warning(s), ${findings.info.length} info note(s).\n`,
);

if (findings.errors.length > 0 || (strict && findings.warnings.length > 0)) {
    process.exit(1);
}
