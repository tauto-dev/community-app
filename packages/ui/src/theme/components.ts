import type { MantineThemeOverride } from '@mantine/core';

/**
 * Mantine component overrides shared by every Tauto app. They reference the
 * CSS variables emitted by ``generateRootCss`` only, so an app's accent flows
 * through without touching this file.
 */
export const componentOverrides: MantineThemeOverride['components'] = {
  AppShell: {
    styles: {
      main: {
        backgroundColor: 'var(--bg-page)',
      },
      navbar: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      },
      header: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      },
      footer: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      },
    },
  },

  Paper: {
    defaultProps: {
      shadow: 'xs',
      radius: 'md',
    },
    styles: {
      root: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      },
    },
  },

  Card: {
    defaultProps: {
      shadow: 'xs',
      radius: 'md',
      withBorder: true,
    },
    styles: {
      root: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      },
    },
  },

  Modal: {
    defaultProps: {
      radius: 'md',
      centered: true,
    },
    styles: {
      content: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      },
      header: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      },
    },
  },

  Drawer: {
    styles: {
      content: {
        backgroundColor: 'var(--bg-surface)',
      },
      header: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      },
    },
  },

  Menu: {
    defaultProps: {
      shadow: 'md',
      radius: 'md',
    },
    styles: {
      dropdown: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      },
    },
  },

  NavLink: {
    defaultProps: {
      color: 'violet',
      variant: 'subtle',
    },
    vars: (_theme: any, props: any) => {
      if (props.color === 'violet') {
        return {
          root: {
            // Scheme-aware: brand-600 / brand-50 in light, tinted in dark.
            '--nl-color': 'var(--text-brand)',
            '--nl-bg':    'var(--bg-accent-subtle)',
            '--nl-hover': 'var(--bg-hover)',
          },
        };
      }
      return { root: {} };
    },
    styles: {
      root: {
        borderRadius: 'var(--radius-md)',
      },
    },
  },

  Input: {
    styles: {
      input: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-input)',
        color: 'var(--text-primary)',
      },
    },
  },

  TextInput: {
    styles: {
      label: {
        color: 'var(--text-secondary)',
        fontWeight: 500,
        fontSize: 'var(--text-sm)',
      },
      description: {
        color: 'var(--text-muted)',
        fontSize: 'var(--text-xs)',
      },
    },
  },

  // Same label as TextInput: without it these kept Mantine's heavier default,
  // so a form mixing them looked uneven.
  NumberInput: {
    styles: {
      label: {
        color: 'var(--text-secondary)',
        fontWeight: 500,
        fontSize: 'var(--text-sm)',
      },
      description: {
        color: 'var(--text-muted)',
        fontSize: 'var(--text-xs)',
      },
    },
  },

  TagsInput: {
    styles: {
      label: {
        color: 'var(--text-secondary)',
        fontWeight: 500,
        fontSize: 'var(--text-sm)',
      },
      description: {
        color: 'var(--text-muted)',
        fontSize: 'var(--text-xs)',
      },
    },
  },

  Textarea: {
    styles: {
      label: {
        color: 'var(--text-secondary)',
        fontWeight: 500,
        fontSize: 'var(--text-sm)',
      },
      description: {
        color: 'var(--text-muted)',
        fontSize: 'var(--text-xs)',
      },
    },
  },

  MultiSelect: {
    styles: {
      label: {
        color: 'var(--text-secondary)',
        fontWeight: 500,
        fontSize: 'var(--text-sm)',
      },
      description: {
        color: 'var(--text-muted)',
        fontSize: 'var(--text-xs)',
      },
    },
  },

  NativeSelect: {
    styles: {
      label: {
        color: 'var(--text-secondary)',
        fontWeight: 500,
        fontSize: 'var(--text-sm)',
      },
    },
  },

  PasswordInput: {
    styles: {
      label: {
        color: 'var(--text-secondary)',
        fontWeight: 500,
        fontSize: 'var(--text-sm)',
      },
    },
  },

  Select: {
    styles: {
      label: {
        color: 'var(--text-secondary)',
        fontWeight: 500,
        fontSize: 'var(--text-sm)',
      },
      dropdown: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      },
      option: {
        color: 'var(--text-primary)',
      },
    },
  },

  Table: {
    // stickyHeader pins under the app frame's header + top bar (the window
    // scrolls); 0 outside the frame (modals, drawers).
    vars: () => ({ table: { '--table-sticky-header-offset': 'var(--app-frame-top, 0px)' } }),
    styles: {
      table: {
        backgroundColor: 'var(--bg-surface)',
      },
      thead: {
        backgroundColor: 'var(--bg-surface-2)',
      },
      tr: {
        borderColor: 'var(--border-default)',
      },
      th: {
        color: 'var(--text-secondary)',
        fontWeight: 600,
        fontSize: 'var(--text-xs)',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.05em',
      },
      td: {
        color: 'var(--text-primary)',
        borderColor: 'var(--border-default)',
      },
    },
  },

  Tooltip: {
    defaultProps: {
      withArrow: true,
    },
    styles: {
      tooltip: {
        backgroundColor: 'var(--color-neutral-900)',
        color: 'var(--color-neutral-0)',
        fontSize: 'var(--text-xs)',
      },
    },
  },

  Notification: {
    defaultProps: {
      radius: 'md',
      withBorder: true,
    },
    styles: {
      root: {
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-lg)',
      },
      title: {
        color: 'var(--text-primary)',
        fontWeight: 600,
        fontSize: 'var(--text-sm)',
      },
      description: {
        color: 'var(--text-secondary)',
        fontSize: 'var(--text-sm)',
      },
    },
  },

  // Check marks sit on the signal fill: base-coloured, like filled labels.
  Checkbox: { defaultProps: { iconColor: 'var(--on-signal)' } },
  CheckboxIndicator: { defaultProps: { iconColor: 'var(--on-signal)' } },
  Radio: { defaultProps: { iconColor: 'var(--on-signal)' } },
  Tabs: { vars: () => ({ root: { '--tabs-text-color': 'var(--on-signal)' } }) },
  Pagination: { vars: () => ({ root: { '--pagination-active-color': 'var(--on-signal)' } }) },
  Stepper: { vars: () => ({ root: { '--stepper-icon-color': 'var(--on-signal)' } }) },

  Badge: {
    defaultProps: {
      radius: 'sm',
    },
  },

  Button: {
    defaultProps: {
      radius: 'md',
    },
  },

  // Page-level containers (size="xl") fill the main area next to the sidebar
  // instead of capping at 1320px and leaving empty bands on wide screens.
  // Smaller sizes (forms, dialogs-in-page) keep their reading width.
  Container: {
    vars: (_theme: unknown, props: { size?: unknown }) =>
      props.size === 'xl' ? { root: { '--container-size': '100%' } } : { root: {} },
  },

  Divider: {
    styles: {
      root: {
        borderColor: 'var(--border-default)',
      },
    },
  },
};
