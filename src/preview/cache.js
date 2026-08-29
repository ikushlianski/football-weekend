import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const CACHE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../.cache');

function cachePath(key) {
  return join(CACHE_DIR, `${key}.md`);
}

export async function readCache(key) {
  try {
    return await readFile(cachePath(key), 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;

    throw error;
  }
}

export async function writeCache(key, content) {
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(cachePath(key), content, 'utf8');

  return cachePath(key);
}
