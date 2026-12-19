#!/usr/bin/env node
/**
 * Zero-dependency installer to copy ui-speed-power-space into any project.
 *
 * Examples:
 *   node install-skill.mjs --target /path/to/project --agent agents
 *   node install-skill.mjs --target /path/to/project --agent claude
 *   node install-skill.mjs --target /path/to/project --agent cursor
 *   node install-skill.mjs --dest /custom/path/ui-speed-power-space
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const flagValue = (name, fallback = null) => {
    const idx = args.indexOf(name);
    return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};

const AGENT_DIRS = {
    agents: '.agents/skills/ui-speed-power-space',
    claude: '.claude/skills/ui-speed-power-space',
    cursor: '.cursor/skills/ui-speed-power-space',
};

const explicitDest = flagValue('--dest');
const targetRoot = flagValue('--target');
const agent = (flagValue('--agent', 'agents') || 'agents').toLowerCase();

if (!explicitDest && !targetRoot) {
    console.error(
        'Usage: node install-skill.mjs --target <project-path> [--agent agents|claude|cursor] OR --dest <full-skill-path>',
    );
    process.exit(1);
}

const subPath = AGENT_DIRS[agent];
if (!explicitDest && !subPath) {
    console.error(`Unknown --agent '${agent}'. Use: agents, claude, cursor`);
    process.exit(1);
}

const destDir = path.resolve(
    explicitDest || path.join(targetRoot, subPath),
);

const COPY_ITEMS = [
    'SKILL.md',
    'README.md',
    'CONTRIBUTING.md',
    'LICENSE',
    'package.json',
    'references',
    'registries',
    'templates',
    'scripts',
];

fs.mkdirSync(destDir, { recursive: true });
for (const item of COPY_ITEMS) {
    const src = path.join(repoRoot, item);
    const dst = path.join(destDir, item);
    if (!fs.existsSync(src)) {
        continue;
    }
    fs.cpSync(src, dst, { recursive: true, force: true });
}

console.log(`Installed ui-speed-power-space -> ${destDir}`);
console.log(
    'Next: paste templates/AGENTS.snippet.md into your target project AGENTS.md / CLAUDE.md.',
);
