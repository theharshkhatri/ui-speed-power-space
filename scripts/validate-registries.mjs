#!/usr/bin/env node
/**
 * Zero-dependency validator for ui-speed-power-space:
 *  1. Validates registries/ui-libraries.json (schema, unique IDs, https URLs, allowed enums)
 *  2. Validates registries/themes.json + computes real OKLCH -> linear sRGB -> WCAG 2.1 AA contrast ratios
 *  3. Verifies internal Markdown links in SKILL.md, README.md, CONTRIBUTING.md, and references/*.md
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const errors = [];
const info = [];

const ALLOWED_GPU = new Set([
    'none',
    'css',
    'canvas2d',
    'webgl2',
    'webgpu',
    'webgl2+webgpu',
]);
const ALLOWED_WEIGHT = new Set(['low', 'medium', 'high']);

function fail(msg) {
    errors.push(msg);
}

function readJson(relPath) {
    const full = path.join(rootDir, relPath);
    try {
        return JSON.parse(fs.readFileSync(full, 'utf8'));
    } catch (err) {
        fail(`Invalid JSON in ${relPath}: ${err.message}`);
        return null;
    }
}

/**
 * Parse `oklch(L C H)` or `oklch(L C H / A)` and convert to clamped sRGB [0..1]
 * using Björn Ottosson's OKLab -> linear sRGB matrices.
 */
function parseOklchToLuminance(raw) {
    const match = String(raw)
        .trim()
        .match(/^oklch\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/\s*[0-9.%]+)?\s*\)$/i);
    if (!match) {
        return null;
    }
    const L = Number(match[1]);
    const C = Number(match[2]);
    const Hdeg = Number(match[3]);
    const Hrad = (Hdeg * Math.PI) / 180;
    const a = C * Math.cos(Hrad);
    const b = C * Math.sin(Hrad);

    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

    const l = l_ * l_ * l_;
    const m = m_ * m_ * m_;
    const s = s_ * s_ * s_;

    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const r = clamp01(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
    const g = clamp01(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
    const bl = clamp01(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);

    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

function contrastRatio(lumA, lumB) {
    const hi = Math.max(lumA, lumB);
    const lo = Math.min(lumA, lumB);
    return (hi + 0.05) / (lo + 0.05);
}

function validateLibraries() {
    const data = readJson('registries/ui-libraries.json');
    if (!data) {
        return;
    }

    if (!Array.isArray(data.categories) || data.categories.length === 0) {
        fail('ui-libraries.json: `categories` must be a non-empty array.');
        return;
    }
    if (!Array.isArray(data.libraries) || data.libraries.length === 0) {
        fail('ui-libraries.json: `libraries` must be a non-empty array.');
        return;
    }

    const categories = new Set(data.categories);
    const ids = new Set();
    const required = [
        'id',
        'name',
        'url',
        'category',
        'frameworks',
        'styling',
        'gpuEngine',
        'weightRisk',
        'a11yLevel',
        'installStyle',
        'license',
        'bestFor',
        'avoidFor',
        'perfNotes',
    ];

    for (const lib of data.libraries) {
        const label = lib?.id ?? '<missing-id>';
        for (const field of required) {
            if (lib[field] === undefined || lib[field] === null || lib[field] === '') {
                fail(`Library '${label}' missing required field '${field}'.`);
            }
        }
        if (ids.has(lib.id)) {
            fail(`Duplicate library id '${lib.id}'.`);
        }
        ids.add(lib.id);

        if (!/^[a-z0-9-]+$/.test(lib.id)) {
            fail(`Library id '${lib.id}' must be lowercase kebab-case.`);
        }
        if (typeof lib.url !== 'string' || !lib.url.startsWith('https://')) {
            fail(`Library '${label}' url must start with https://`);
        }
        if (!categories.has(lib.category)) {
            fail(`Library '${label}' has unknown category '${lib.category}'.`);
        }
        if (!ALLOWED_GPU.has(lib.gpuEngine)) {
            fail(`Library '${label}' has invalid gpuEngine '${lib.gpuEngine}'.`);
        }
        if (!ALLOWED_WEIGHT.has(lib.weightRisk)) {
            fail(`Library '${label}' has invalid weightRisk '${lib.weightRisk}'.`);
        }
    }

    info.push(
        `Libraries validated: ${data.libraries.length} entries across ${data.categories.length} categories.`,
    );
}

function validateThemes() {
    const data = readJson('registries/themes.json');
    if (!data || !Array.isArray(data.themes)) {
        fail('themes.json: `themes` must be an array.');
        return;
    }

    const ids = new Set();
    const requiredTokens = [
        'background',
        'foreground',
        'card',
        'muted',
        'mutedForeground',
        'primary',
        'primaryForeground',
        'accent',
        'accentForeground',
        'border',
    ];
    const contrastChecks = [
        ['foreground', 'background', 4.5],
        ['primaryForeground', 'primary', 4.5],
        ['mutedForeground', 'background', 4.5],
        ['accentForeground', 'accent', 4.5],
    ];

    let checksPassed = 0;

    for (const theme of data.themes) {
        const label = theme?.id ?? '<missing-id>';
        if (ids.has(theme.id)) {
            fail(`Duplicate theme id '${theme.id}'.`);
        }
        ids.add(theme.id);

        for (const mode of ['light', 'dark']) {
            const palette = theme[mode];
            if (!palette || typeof palette !== 'object') {
                fail(`Theme '${label}' missing '${mode}' palette.`);
                continue;
            }
            const lums = {};
            for (const token of requiredTokens) {
                const value = palette[token];
                const lum = parseOklchToLuminance(value);
                if (lum === null) {
                    fail(
                        `Theme '${label}' (${mode}.${token}) is not valid oklch(L C H): '${value}'`,
                    );
                } else {
                    lums[token] = lum;
                }
            }
            for (const [fg, bg, minRatio] of contrastChecks) {
                if (lums[fg] === undefined || lums[bg] === undefined) {
                    continue;
                }
                const ratio = contrastRatio(lums[fg], lums[bg]);
                if (ratio < minRatio) {
                    fail(
                        `WCAG AA FAIL: Theme '${label}' (${mode}) ${fg} on ${bg} = ${ratio.toFixed(2)}:1 (< ${minRatio}:1)`,
                    );
                } else {
                    checksPassed++;
                }
            }
        }
    }

    info.push(
        `Themes validated: ${data.themes.length} light+dark OKLCH themes (${checksPassed} WCAG AA contrast checks passed).`,
    );
}

function validateArchitectures() {
    const data = readJson('registries/architectures.json');
    if (!data || !Array.isArray(data.architectures) || data.architectures.length === 0) {
        fail('architectures.json: `architectures` must be a non-empty array.');
        return;
    }

    const ids = new Set();
    const required = ['id', 'name', 'bestFor', 'rendering', 'stateStrategy', 'topFolders', 'boundaries', 'reference'];

    for (const arch of data.architectures) {
        const label = arch?.id ?? '<missing-id>';
        for (const field of required) {
            if (arch[field] === undefined || arch[field] === null || arch[field] === '') {
                fail(`Architecture '${label}' missing required field '${field}'.`);
            }
        }
        if (ids.has(arch.id)) {
            fail(`Duplicate architecture id '${arch.id}'.`);
        }
        ids.add(arch.id);

        if (typeof arch.reference === 'string') {
            const refFile = arch.reference.split('#')[0];
            if (!fs.existsSync(path.join(rootDir, refFile))) {
                fail(`Architecture '${label}' reference missing: '${refFile}'`);
            }
        }
    }

    info.push(`Architectures validated: ${data.architectures.length} scalable blueprints.`);
}

function validateMarkdownLinks() {
    const mdFiles = [
        path.join(rootDir, 'SKILL.md'),
        path.join(rootDir, 'README.md'),
        path.join(rootDir, 'CONTRIBUTING.md'),
        path.join(rootDir, 'CHANGELOG.md'),
    ];
    const refsDir = path.join(rootDir, 'references');
    if (fs.existsSync(refsDir)) {
        for (const entry of fs.readdirSync(refsDir)) {
            if (entry.endsWith('.md')) {
                mdFiles.push(path.join(refsDir, entry));
            }
        }
    }

    const linkRe = /\]\(([^)#]+)(?:#[^)]*)?\)/g;
    let totalLinks = 0;

    for (const file of mdFiles) {
        if (!fs.existsSync(file)) {
            fail(`Missing expected doc file: ${path.relative(rootDir, file)}`);
            continue;
        }
        const content = fs.readFileSync(file, 'utf8');
        let match;
        while ((match = linkRe.exec(content)) !== null) {
            const target = match[1].trim();
            if (
                target.startsWith('http://') ||
                target.startsWith('https://') ||
                target.startsWith('mailto:') ||
                target.startsWith('file://')
            ) {
                continue;
            }
            totalLinks++;
            const resolved = path.resolve(path.dirname(file), target);
            if (!fs.existsSync(resolved)) {
                fail(
                    `Broken link in ${path.relative(rootDir, file)}: '${target}'`,
                );
            }
        }
    }

    info.push(
        `Markdown links verified: ${totalLinks} internal link(s) across ${mdFiles.length} doc file(s).`,
    );
}

validateLibraries();
validateThemes();
validateArchitectures();
validateMarkdownLinks();

console.log('\n=== ui-speed-power-space Registry & Quality Validation ===');
for (const msg of info) {
    console.log(`PASS    ${msg}`);
}
for (const msg of errors) {
    console.error(`ERROR   ${msg}`);
}
console.log('');

if (errors.length > 0) {
    console.error(`Validation failed with ${errors.length} error(s).`);
    process.exit(1);
}
console.log('All registries, WCAG contrast ratios, and internal links passed.\n');
