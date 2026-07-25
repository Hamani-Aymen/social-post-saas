/**
 * Starts Nest (watch) and ngrok together for Meta OAuth / Messenger webhooks.
 *
 * Requires: ngrok CLI on PATH (https://ngrok.com/download) + authed agent.
 * Domain from NGROK_DOMAIN, or hostname of FACEBOOK_OAUTH_REDIRECT_URI.
 */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

function loadEnvFile(filePath) {
  const out = {};
  if (!fs.existsSync(filePath)) {
    return out;
  }
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const eq = trimmed.indexOf('=');
    if (eq <= 0) {
      continue;
    }
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

function resolveDomain(fileEnv) {
  const explicit = (fileEnv.NGROK_DOMAIN || process.env.NGROK_DOMAIN || '').trim();
  if (explicit) {
    return explicit.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }
  const redirect = (
    fileEnv.FACEBOOK_OAUTH_REDIRECT_URI ||
    process.env.FACEBOOK_OAUTH_REDIRECT_URI ||
    ''
  ).trim();
  if (!redirect) {
    return '';
  }
  try {
    return new URL(redirect).hostname;
  } catch {
    return '';
  }
}

function whichNgrok() {
  return new Promise((resolve) => {
    const probe = spawn('ngrok', ['version'], {
      shell: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    probe.stdout?.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    probe.on('error', () => resolve(null));
    probe.on('close', (code) => {
      resolve(code === 0 ? stdout.trim() || 'ngrok' : null);
    });
  });
}

async function main() {
  const backendRoot = path.join(__dirname, '..');
  const fileEnv = loadEnvFile(path.join(backendRoot, '.env'));
  const port = (fileEnv.APP_PORT || process.env.APP_PORT || '3000').trim();
  const domain = resolveDomain(fileEnv);

  if (!domain) {
    console.error(
      '[start:dev:tunnel] Set NGROK_DOMAIN (e.g. your-subdomain.ngrok-free.dev)\n' +
        '  or FACEBOOK_OAUTH_REDIRECT_URI with that hostname in backend/.env',
    );
    process.exit(1);
  }

  const ngrokVersion = await whichNgrok();
  if (!ngrokVersion) {
    console.error(
      '[start:dev:tunnel] ngrok CLI not found on PATH.\n' +
        '  Install: https://ngrok.com/download\n' +
        '  Then: ngrok config add-authtoken <token>\n' +
        '  Verify: ngrok version',
    );
    process.exit(1);
  }

  console.log(`[start:dev:tunnel] Nest :${port} + ngrok https://${domain} → localhost:${port}`);
  console.log(`[start:dev:tunnel] ${ngrokVersion}`);

  const children = [];
  const killAll = (signal) => {
    for (const child of children) {
      if (!child.killed) {
        child.kill(signal);
      }
    }
  };

  const nest = spawn('npx', ['nest', 'start', '--watch'], {
    cwd: backendRoot,
    shell: true,
    stdio: 'inherit',
    env: process.env,
  });
  children.push(nest);

  const ngrok = spawn('ngrok', ['http', port, `--domain=${domain}`], {
    cwd: backendRoot,
    shell: true,
    stdio: 'inherit',
    env: process.env,
  });
  children.push(ngrok);

  const onChildExit = (name, code, signal) => {
    if (signal) {
      console.log(`[start:dev:tunnel] ${name} stopped (${signal})`);
    } else {
      console.log(`[start:dev:tunnel] ${name} exited with code ${code ?? 0}`);
    }
    killAll('SIGTERM');
    process.exit(code === null || code === undefined ? 1 : code);
  };

  nest.on('exit', (code, signal) => onChildExit('nest', code, signal));
  ngrok.on('exit', (code, signal) => onChildExit('ngrok', code, signal));

  process.on('SIGINT', () => {
    killAll('SIGINT');
  });
  process.on('SIGTERM', () => {
    killAll('SIGTERM');
  });
}

main().catch((err) => {
  console.error('[start:dev:tunnel]', err);
  process.exit(1);
});
