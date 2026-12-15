export interface DocNavItem {
  title: string;
  href: string;
  description: string;
  badge?: string;
}

export interface DocNavGroup {
  group: string;
  items: DocNavItem[];
}

export const DOCS_NAV: DocNavGroup[] = [
  {
    group: 'Getting Started',
    items: [
      { title: 'Documentation Overview', href: '/docs', description: 'Welcome to FlameCord 3.0.0 documentation and architecture.' },
      { title: 'Installation', href: '/docs/installation', description: 'System requirements (Java 8–25+, MC 1.7.x–26.x) and installation.' },
      { title: 'Initial Setup', href: '/docs/initial-setup', description: 'First boot, listeners, backend servers, and forwarding.secret.' },
      { title: 'Migration (2.x to 3.0.0)', href: '/docs/migration', description: 'Automatic config-version 3.0 migration, backups, and breaking changes.', badge: '3.0' },
      { title: 'Updating FlameCord', href: '/docs/updating', description: 'Safe upgrade workflow and rollback procedures.' },
    ],
  },
  {
    group: 'Forwarding & Backends',
    items: [
      { title: 'Backend Server Setup', href: '/docs/backend-configuration', description: 'Configuring Spigot, Paper, and Purpur behind FlameCord.' },
      { title: 'Velocity Modern Forwarding', href: '/docs/velocity-forwarding', description: 'Per-server MODERN, LEGACY, BUNGEEGUARD, and NONE forwarding.', badge: '3.0' },
      { title: 'BungeeGuard Forwarding', href: '/docs/bungeeguard-forwarding', description: 'Token-authenticated BungeeCord forwarding setup.' },
    ],
  },
  {
    group: 'FlameCord 3.0 Management',
    items: [
      { title: 'In-Game Server Manager', href: '/docs/server-manager', description: 'Live /servermanager command, Dialog GUIs, and action logs.', badge: '3.0' },
      { title: 'In-Game Config Manager', href: '/docs/configuration-manager', description: 'Dynamic /flamecord settings GUI with granular permissions.', badge: '3.0' },
      { title: 'Adventure & MiniMessage', href: '/docs/adventure-minimessage', description: 'Kyori Adventure 4.21.0, gradients, and legacy hex migration.', badge: '3.0' },
    ],
  },
  {
    group: 'Security & Performance',
    items: [
      { title: 'AntiBot & Security Systems', href: '/docs/antibot-security', description: '12-layer AntiBot checks, Limbo CAPTCHA, ProxyCheck, and ipset firewall.' },
      { title: 'Performance Optimization', href: '/docs/performance', description: 'Libdeflate, Epoll/io_uring, TCP Fast Open, Load Balancer, and JVM tuning.' },
      { title: 'Plugin Compatibility', href: '/docs/plugin-compatibility', description: 'ViaVersion, Geyser/Floodgate, AuthMeBungee, and packet-level plugins.' },
      { title: 'Troubleshooting', href: '/docs/troubleshooting', description: 'Diagnosing connection, forwarding, firewall, and plugin issues.' },
    ],
  },
  {
    group: 'Commands & Permissions',
    items: [
      { title: 'Command Reference', href: '/docs/commands', description: 'Every FlameCord & BungeeCord command, subcommand, and alias.' },
      { title: 'Permission Reference', href: '/docs/permissions', description: 'All permission nodes including granular flamecord.settings.*.' },
    ],
  },
  {
    group: 'Configuration Reference',
    items: [
      { title: 'Configuration Overview', href: '/docs/configuration', description: 'All discovered config files and auto-migration rules.' },
      { title: 'config.yml', href: '/docs/configuration/config-yml', description: 'Core proxy, listeners, servers, and per-server forwarding.' },
      { title: 'flamecord.yml', href: '/docs/configuration/flamecord-yml', description: 'AntiBot, Custom MOTD, Maintenance, Load Balancer, and Logger.' },
      { title: 'waterfall.yml', href: '/docs/configuration/waterfall-yml', description: 'Waterfall DNS, tab throttling, and plugin channel limits.' },
      { title: 'modules.yml', href: '/docs/configuration/modules-yml', description: 'Built-in BungeeCord command module toggles.' },
      { title: 'messages.yml', href: '/docs/configuration/messages-yml', description: 'All 154 MiniMessage localization templates.' },
      { title: 'Runtime & Secret Files', href: '/docs/configuration/runtime-files', description: 'forwarding.secret, GeoLite2-Country.mmdb, action logs, and whitelists.' },
    ],
  },
];

export const FLAT_DOCS: DocNavItem[] = DOCS_NAV.flatMap((g) => g.items);

export function getPrevNext(currentPath: string): { prev: DocNavItem | null; next: DocNavItem | null } {
  const normalized = currentPath.replace(/\/+$/, '') || '/docs';
  const idx = FLAT_DOCS.findIndex((item) => item.href === normalized);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? FLAT_DOCS[idx - 1] : null,
    next: idx < FLAT_DOCS.length - 1 ? FLAT_DOCS[idx + 1] : null,
  };
}
