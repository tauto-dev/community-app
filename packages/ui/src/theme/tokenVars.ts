import { motion, radius, spacing, typography } from '../tokens';

/** The non-colour tokens as `:root` custom-property lines (see generateRootCss). */
export function tokenVars(): string[] {
  const ty = typography;
  const r  = radius;
  const sp = spacing;
  const mo = motion;
  return [
    // ── Radius ────────────────────────────────────────────────────────────
    `  --radius-sm:   ${r.sm};`,
    `  --radius-md:   ${r.md};`,
    `  --radius-lg:   ${r.lg};`,
    `  --radius-xl:   ${r.xl};`,
    `  --radius-2xl:  ${r['2xl']};`,
    `  --radius-full: ${r.full};`,

    // ── Spacing (4pt scale) ───────────────────────────────────────────────
    `  --space-1:  ${sp[1]};`,
    `  --space-2:  ${sp[2]};`,
    `  --space-3:  ${sp[3]};`,
    `  --space-4:  ${sp[4]};`,
    `  --space-5:  ${sp[5]};`,
    `  --space-6:  ${sp[6]};`,
    `  --space-8:  ${sp[8]};`,
    `  --space-10: ${sp[10]};`,
    `  --space-12: ${sp[12]};`,
    `  --space-16: ${sp[16]};`,
    `  --space-20: ${sp[20]};`,
    `  --space-24: ${sp[24]};`,

    // ── Motion ────────────────────────────────────────────────────────────
    `  --ease-out-quart:    ${mo.easing.outQuart};`,
    `  --ease-out-expo:     ${mo.easing.outExpo};`,
    `  --ease-in-quart:     ${mo.easing.inQuart};`,
    `  --ease-in-out-quart: ${mo.easing.inOutQuart};`,
    `  --duration-instant:  ${mo.duration.instant};`,
    `  --duration-fast:     ${mo.duration.fast};`,
    `  --duration-base:     ${mo.duration.base};`,
    `  --duration-slow:     ${mo.duration.slow};`,
    `  --duration-enter:    ${mo.duration.enter};`,
    `  --duration-exit:     ${mo.duration.exit};`,

    // ── Typography ────────────────────────────────────────────────────────
    `  --font-body:    ${ty.fontBody};`,
    `  --font-display: ${ty.fontDisplay};`,
    `  --font-mono:    ${ty.fontMono};`,
    `  --text-xs:   ${ty.scale.xs};`,
    `  --text-sm:   ${ty.scale.sm};`,
    `  --text-base: ${ty.scale.base};`,
    `  --text-md:   ${ty.scale.md};`,
    `  --text-lg:   ${ty.scale.lg};`,
    `  --text-xl:   ${ty.scale.xl};`,
    `  --text-2xl:  ${ty.scale['2xl']};`,
    `  --text-3xl:  ${ty.scale['3xl']};`,
    `  --leading-tight:   ${ty.leading.tight};`,
    `  --leading-snug:    ${ty.leading.snug};`,
    `  --leading-normal:  ${ty.leading.normal};`,
    `  --leading-relaxed: ${ty.leading.relaxed};`,
  ];
}
