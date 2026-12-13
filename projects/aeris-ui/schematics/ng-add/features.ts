import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SchematicsException, type Tree } from '@angular-devkit/schematics';

// Use the published package as the single source of truth for compatible peers.
export const core: { version: string; peerDependencies: Record<string, string> } = JSON.parse(
  readFileSync(resolve(__dirname, '../../../../package.json'), 'utf8'),
);

export const FEATURES = {
  chart: ['chart.js'],
  editor: Object.keys(core.peerDependencies).filter(
    (name) => name === 'lexical' || name.startsWith('@lexical/'),
  ),
  'code-block': ['shiki'],
} as const;
export type Feature = keyof typeof FEATURES;

export function parseFeatures(value: unknown): Feature[] {
  if (
    !Array.isArray(value) ||
    value.some((item) => typeof item !== 'string' || !Object.hasOwn(FEATURES, item))
  ) {
    throw new SchematicsException('Choose optional features from chart, editor, code-block.');
  }
  return [...new Set<Feature>(value)];
}

interface Manifest {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
}

export function dependencies(tree: Tree): Record<string, string> {
  if (!tree.exists('/package.json')) return {};
  const pkg: Manifest = JSON.parse(tree.readText('/package.json'));
  return { ...pkg.devDependencies, ...pkg.optionalDependencies, ...pkg.dependencies };
}

export function addFeatures(tree: Tree, features: readonly Feature[]): string[] {
  if (!features.length) return [];
  const existing = dependencies(tree);
  const additions = features
    .flatMap<string>((name) => FEATURES[name])
    .filter((name) => !existing[name]);
  if (additions.length) {
    const pkg: Manifest = JSON.parse(tree.readText('/package.json'));
    pkg.dependencies ??= {};
    for (const name of additions) pkg.dependencies[name] = core.peerDependencies[name];
    tree.overwrite('/package.json', JSON.stringify(pkg, null, 2) + '\n');
  }
  return additions;
}
