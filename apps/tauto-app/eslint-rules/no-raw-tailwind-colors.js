/**
 * ESLint rule: no-raw-tailwind-colors
 *
 * Bans hardcoded Tailwind built-in color classes (violet-*, gray-*, slate-*, indigo-*, purple-*)
 * inside JSX className strings. These bypass the design token system defined in app.config.ts.
 *
 * Use the design system tokens instead:
 *   bg-brand-{50-900}          → primary brand scale
 *   text-content-{primary,secondary,muted,brand,inverse}
 *   bg-surface / bg-surface-2 / bg-hover
 *   border-line / border-line-strong / border-line-focus
 *   bg-status-* / text-status-*
 *   bg-secondary-{50-200}      → warm-pink surface tints only
 *
 * Note: Mantine props like color="violet" are NOT flagged — they go through
 * theme.ts and correctly resolve to the brand palette. This rule only targets
 * className strings.
 */

'use strict';

// Tailwind color scales that are banned in className strings
const BANNED_COLORS = ['violet', 'gray', 'slate', 'indigo', 'purple', 'zinc', 'neutral', 'stone'];

// Utility prefixes that indicate a Tailwind color class
const UTILITY_PREFIXES = [
  'bg', 'text', 'border', 'ring', 'outline', 'divide',
  'from', 'to', 'via', 'fill', 'stroke', 'shadow',
  'placeholder', 'caret', 'accent', 'decoration',
];

const escapedColors = BANNED_COLORS.join('|');
const escapedPrefixes = UTILITY_PREFIXES.join('|');

// Matches optional variant prefixes (hover:, dark:, focus-visible:, group-hover:, etc.)
// followed by a banned utility-color combination
const CLASS_RE = new RegExp(
  `(?:[\\w-]+:)*(?:${escapedPrefixes})-(?:${escapedColors})-\\d+`,
  'g'
);

function checkStringForBannedColors(str) {
  return (str.match(CLASS_RE) || []);
}

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow hardcoded Tailwind built-in color classes in className strings. Use design system tokens instead.',
      category: 'Best Practices',
    },
    schema: [],
    messages: {
      bannedColor: 'Avoid "{{ className }}": use design token classes (bg-brand-*, text-content-*, bg-surface-*, border-line-*) instead of hardcoded Tailwind colors.',
    },
  },

  create(context) {
    function reportMatches(node, stringValue) {
      const matches = checkStringForBannedColors(stringValue);
      for (const match of matches) {
        context.report({
          node,
          messageId: 'bannedColor',
          data: { className: match },
        });
      }
    }

    // Check EVERY string in the file, not just className attributes.
    //
    // The previous version only visited JSXAttribute nodes named className, so
    // class strings held in module-level maps and passed through cn() were
    // invisible to it — which is exactly how GradientOrb carried four banned
    // scales (via-purple-500, to-blue-400, via-indigo-400, via-fuchsia-500)
    // while `yarn lint` reported clean. Lookup maps are the dominant way these
    // classes are written here, so it was checking the wrong half.
    //
    // Visiting all literals is safe because the pattern is specific: a string
    // matching `<utility>-<banned-scale>-<number>` is a Tailwind class in
    // practice, never prose. Comments are not Literal nodes, so they are
    // untouched.
    return {
      Literal(node) {
        if (typeof node.value === 'string') {
          reportMatches(node, node.value);
        }
      },

      TemplateLiteral(node) {
        for (const quasi of node.quasis) {
          reportMatches(quasi, quasi.value.raw);
        }
      },
    };
  },
};
