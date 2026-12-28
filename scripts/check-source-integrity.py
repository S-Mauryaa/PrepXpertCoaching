#!/usr/bin/env python3
import os
import re
import subprocess
import sys
import json


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NODE_BUILTINS = {'crypto', 'fs', 'path', 'url', 'http', 'https', 'stream', 'util', 'events', 'buffer', 'os', 'querystring'}


def resolve_relative(source_file, specifier):
    base = os.path.normpath(os.path.join(os.path.dirname(source_file), specifier))
    candidates = [
        base,
        base + '.ts',
        base + '.tsx',
        base + '.js',
        base + '.jsx',
        os.path.join(base, 'index.ts'),
        os.path.join(base, 'index.tsx'),
        os.path.join(base, 'index.js'),
        os.path.join(base, 'index.jsx'),
    ]
    return any(os.path.isfile(candidate) for candidate in candidates)


def import_specifiers(text):
    patterns = [
        r"(?:from\s*|import\s*)(['\"])([^'\"]+)\1",
        r"import\(\s*(['\"])([^'\"]+)\1\s*\)",
    ]
    specs = set()
    for pattern in patterns:
        specs.update(match[1] for match in re.findall(pattern, text))
    return specs


def package_name(specifier):
    if specifier.startswith('@'):
        return '/'.join(specifier.split('/')[:2])
    return specifier.split('/')[0]


errors = []
for root_name in ('frontend/src', 'backend/src'):
    source_root = os.path.join(ROOT, root_name)
    if not os.path.isdir(source_root):
        continue
    lowered = {}
    for dirpath, _, filenames in os.walk(source_root):
        for filename in filenames:
            path = os.path.join(dirpath, filename)
            lowered.setdefault(path.lower(), []).append(path)
            if not filename.endswith(('.ts', '.tsx', '.js', '.jsx')):
                continue
            source = open(path, encoding='utf-8').read()
            for specifier in import_specifiers(source):
                if specifier.startswith('.') and not resolve_relative(path, specifier):
                    errors.append(f'Missing relative import: {os.path.relpath(path, ROOT)} -> {specifier}')

    for paths in lowered.values():
        if len(paths) > 1:
            errors.append('Possible filename-case collision: ' + ', '.join(os.path.relpath(p, ROOT) for p in paths))

tracked = set(subprocess.check_output(['git', 'ls-files'], cwd=ROOT, text=True).splitlines())
for root_name in ('frontend/src', 'backend/src'):
    source_root = os.path.join(ROOT, root_name)
    if not os.path.isdir(source_root):
        continue
    for dirpath, _, filenames in os.walk(source_root):
        for filename in filenames:
            path = os.path.join(dirpath, filename)
            relative = os.path.relpath(path, ROOT)
            if relative not in tracked:
                errors.append(f'Untracked source file: {relative}')

for root_name, manifest_name in (('frontend', 'frontend'), ('backend', 'backend')):
    manifest_path = os.path.join(ROOT, manifest_name, 'package.json')
    if not os.path.isfile(manifest_path):
        continue
    manifest = json.load(open(manifest_path, encoding='utf-8'))
    declared = set(manifest.get('dependencies', {})) | set(manifest.get('devDependencies', {}))
    source_root = os.path.join(ROOT, root_name, 'src')
    for dirpath, _, filenames in os.walk(source_root):
        for filename in filenames:
            if not filename.endswith(('.ts', '.tsx', '.js', '.jsx')):
                continue
            path = os.path.join(dirpath, filename)
            source = open(path, encoding='utf-8').read()
            for specifier in import_specifiers(source):
                if specifier.startswith('.') or specifier.startswith('/') or specifier.startswith('@/') or specifier.startswith('node:'):
                    continue
                package = package_name(specifier)
                if package in NODE_BUILTINS:
                    continue
                if package not in declared:
                    errors.append(f'Undeclared external import: {os.path.relpath(path, ROOT)} -> {package}')

if errors:
    print('\n'.join(errors), file=sys.stderr)
    sys.exit(1)
print('Source integrity checks passed.')
