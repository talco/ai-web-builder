import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

import { defineConfig } from 'vitest/config';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

const dirname =
  typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// Supabase ships CJS as its main entry, which Vite's browser-mode test server
// can't interop; resolve postgrest-js's ESM wrapper through supabase-js so the
// path survives version bumps.
const localRequire = createRequire(path.join(dirname, 'noop.js'));
const supabasePkgDir = path.dirname(localRequire.resolve('@supabase/supabase-js/package.json'));
const postgrestEsm = path.join(supabasePkgDir, '..', 'postgrest-js', 'dist', 'esm', 'wrapper.mjs');

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        resolve: {
          alias: {
            '@supabase/postgrest-js': postgrestEsm,
          },
        },
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          browser: {
        enabled: true,
        headless: true,
        provider: 'playwright',
        instances: [{ browser: 'chromium' }]
      },
          setupFiles: ['.storybook/vitest.setup.ts'],
        },
      },
    ],
  },
});
