import {
  LucideAppWindow,
  LucideBlocks,
  LucideBookOpen,
  LucideCode,
  LucideCommand,
  LucideGlobe,
  LucideLayers,
  LucidePalette,
  LucidePencil,
  LucideZap,
} from '@lucide/angular';

export const statuses = {
  active: 'In progress',
  planned: 'Planned',
  exploring: 'Exploring',
  shipped: 'Shipped',
};

export const categories = {
  Accessibility: LucideCommand,
  Blocks: LucideBlocks,
  Components: LucideAppWindow,
  Design: LucidePencil,
  'Developer tools': LucideCode,
  Documentation: LucideBookOpen,
  Performance: LucideZap,
  Templates: LucideLayers,
  Theming: LucidePalette,
  Localization: LucideGlobe,
};

export interface RoadmapItem {
  readonly title: string;
  readonly category: keyof typeof categories;
  readonly summary: string;
  readonly details: string;
  readonly illustration?: 'keys' | 'layers' | 'palette' | 'terminal';
  readonly guide?: string;
}

export interface RoadmapLane {
  readonly status: keyof typeof statuses;
  readonly items: readonly RoadmapItem[];
}

export const roadmap: readonly RoadmapLane[] = [
  {
    status: 'active',
    items: [
      {
        title: 'Keyboard navigation',
        category: 'Accessibility',
        illustration: 'keys',
        summary: 'Move through complex controls without losing sight of the focused item.',
        details:
          'We’re checking focus movement through menus, date pickers, tables and dialogs, especially at high zoom. The active option should stay visible, and closing a popup should return focus to the control that opened it.',
      },
      {
        title: 'Mobile interactions',
        category: 'Components',
        summary: 'Refine touch gestures, overlays and virtual keyboard behavior.',
        details:
          'We’re testing long lists, nested dialogs and bottom drawers on phones. A key part of this work is keeping fields and their actions in reach when the on-screen keyboard opens.',
      },
      {
        title: 'Bundle size',
        category: 'Performance',
        summary: 'Measure how much code each component adds to an Angular app.',
        details:
          'We compare production builds for common imports and track startup cost separately from optional features such as charts and rich text. This helps catch changes that would make an app load code it never uses.',
      },
    ],
  },
  {
    status: 'planned',
    items: [
      {
        title: 'Aeris Blocks',
        category: 'Blocks',
        illustration: 'layers',
        summary: 'Copy ready-made forms, navigation and page sections into your app.',
        details:
          'The first blocks will cover sign-in, settings and navigation. Each block will pair an interactive preview with Angular source built from Aeris components, with no extra runtime library.',
      },
      {
        title: 'Interactive playground',
        category: 'Developer tools',
        summary: 'Change component inputs and copy the resulting Angular code.',
        details:
          'Try variants, sizes and states directly in the docs. The preview and Angular example will update together so you can copy exactly the configuration you tried.',
      },
      {
        title: 'Versioned docs',
        category: 'Documentation',
        summary: 'Find the right API reference for your installed version of Aeris.',
        details:
          'As Aeris adds support for new Angular majors, earlier guides and component references will stay available. A version switcher will keep you on the same page whenever it exists in both versions.',
      },
    ],
  },
  {
    status: 'exploring',
    items: [
      {
        title: 'Theme gallery',
        category: 'Theming',
        illustration: 'palette',
        summary: 'Browse community palettes and try them in Design Lab.',
        details:
          'Preview a shared palette on real controls in light and dark mode. We’re exploring how you could check contrast, adjust colors and export the result for your project.',
      },
      {
        title: 'App templates',
        category: 'Templates',
        summary: 'Start with a complete Angular dashboard or SaaS application.',
        details:
          'A template would give you a working app with routing, navigation, forms and responsive layouts. Unlike an individual block, it would also show how these pieces fit together across pages.',
      },
      {
        title: 'Figma UI kit',
        category: 'Design',
        summary: 'Match design variables and component states to Aeris tokens.',
        details:
          'We’re exploring a kit that gives designers the same color, density, corner and component options developers use in code, starting with the most common controls.',
      },
    ],
  },
  {
    status: 'shipped',
    items: [
      {
        title: 'Guided setup',
        category: 'Developer tools',
        illustration: 'terminal',
        summary: 'Choose a theme and optional packages right from the Angular CLI.',
        details:
          'Start with Quick setup, customize the defaults or import a Design Lab file. You can also check a project with doctor and change generated settings with configure.',
        guide: '/guides/installation',
      },
      {
        title: 'Internationalization',
        category: 'Localization',
        summary: 'Override built-in messages and switch locales at runtime.',
        details:
          'Aeris ships with English messages. Supply your own translations through provideAerisI18n, or set individual labels directly on a component.',
        guide: '/guides/i18n',
      },
      {
        title: 'Local MCP server',
        category: 'Developer tools',
        summary: 'Give your coding assistant access to Aeris APIs, guides and examples.',
        details:
          'Connect an MCP client to the local Aeris documentation server. Your assistant can look up component inputs, templates and examples for the installed documentation version without scraping the website.',
        guide: '/guides/mcp',
      },
    ],
  },
];
