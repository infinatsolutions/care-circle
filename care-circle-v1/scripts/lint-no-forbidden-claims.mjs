import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const files = [
  'README.md',
  'ARCHITECTURE.md',
  'TESTING.md',
  'PRIVACY.md',
  'AGENTS.md',
  'app/index.tsx',
  'src/components/AlertCard.tsx',
  'src/services/speech.ts'
];

const forbidden = [
  /actually\s+call\s+911/i,
  /guaranteed\s+emergency\s+response(?!,?\s+and\s+must\s+not)/i,
  /medical\s+device(?!\*\*|,|\.| behavior| review| and must not| notice| \/|\s+or)/i,
  /always-on\s+background\s+wake-word\s+(?:works|support)(?! unless)/i
];

let failures = 0;
for (const file of files) {
  const text = readFileSync(join(process.cwd(), file), 'utf8');
  for (const pattern of forbidden) {
    if (pattern.test(text)) {
      console.error(`Forbidden or overstated safety claim matched ${pattern} in ${file}`);
      failures += 1;
    }
  }
}

if (!readFileSync(join(process.cwd(), 'src/components/AlertCard.tsx'), 'utf8').includes('They do not call 911')) {
  console.error('AlertCard must clearly state demo actions do not call 911.');
  failures += 1;
}

if (failures > 0) process.exit(1);
console.log('Safety/privacy lint passed for Care Circle v1.');
