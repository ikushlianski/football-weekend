import { spawn } from 'node:child_process';

export function runClaude(prompt, { model = 'claude-sonnet-5' } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      'claude',
      ['-p', '--model', model, '--allowedTools', 'WebSearch,WebFetch', '--output-format', 'text'],
      { stdio: ['pipe', 'pipe', 'pipe'] },
    );

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });

    child.on('error', (error) => {
      reject(error.code === 'ENOENT' ? new Error('The `claude` CLI was not found on PATH.') : error);
    });

    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`claude exited with code ${code}\n${stderr.trim()}`));

        return;
      }

      resolve(stdout.trim());
    });

    child.stdin.end(prompt);
  });
}
