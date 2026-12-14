/**
 * The design system's Tailwind setup (token colours, dark mode, animations)
 * is the shared preset in packages/ui (`@tauto/ui/tailwind-preset`); see its header
 * for the token class rules. Only this app's content globs live here.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  presets: [require('@tauto/ui/tailwind-preset')],
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
};
