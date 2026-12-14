/**
 * Storybook configuration.
 *
 * This file was missing from version control: `.gitignore` listed `.storybook`
 * (config) alongside `storybook-static/` (output), so `yarn build-storybook`
 * failed on any fresh clone with MainFileMissingError while a stale build sat
 * committed in the repo. The CI storybook job is what surfaced it.
 */
import type { StorybookConfig } from '@storybook/nextjs';

const config: StorybookConfig = {
  stories: [
    '../src/stories/**/*.stories.@(ts|tsx)',
  ],
  addons: [],
  framework: {
    name: '@storybook/nextjs',
    options: {},
  },
  staticDirs: ['../public'],
  // Some stories reach components that import server-only modules
  // (src/lib/logger/server.ts uses createRequire from 'module'). Next.js
  // resolves those away for the client bundle; Storybook's webpack does not,
  // and fails with "Can't resolve 'module'". Stub the node builtins instead —
  // the server logger is never exercised in a story.
  webpackFinal: async (config) => {
    config.resolve ??= {};
    config.resolve.fallback = {
      ...config.resolve.fallback,
      module: false,
      fs: false,
      net: false,
      tls: false,
      os: false,
      path: false,
      crypto: false,
      stream: false,
      worker_threads: false,
    };
    return config;
  },
  typescript: {
    // Prop tables are not worth the build-time cost of the docgen plugin on a
    // 700-file project; stories here are visual checks, not API docs.
    reactDocgen: false,
  },
};

export default config;
