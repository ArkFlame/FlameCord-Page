export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string;
  thumbnail: string;
  readTime: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'flamecord-3-0-release',
    title: 'Introducing FlameCord 3.0.0: Velocity Forwarding, Dialog GUIs & MiniMessage',
    description:
      'FlameCord 3.0.0 brings per-server Velocity modern forwarding, live in-game Server & Config Managers, Native Minecraft Dialog GUIs, Kyori Adventure MiniMessage, and Java 8–25+ compatibility.',
    category: 'Release',
    date: '2026-12-14',
    thumbnail: '/assets/images/bg.webp',
    readTime: '5 min read',
    sections: [
      {
        heading: 'A Major Milestone for BungeeCord Networks',
        paragraphs: [
          'FlameCord 3.0.0 is the largest architectural upgrade in the history of the project. Built on a modernized Gradle 9.9.2 pipeline targeting Java 8 bytecode with full compatibility up through Java 25+, FlameCord 3.0.0 supports Minecraft 1.7.x through 26.x out of the box.',
          'Every existing configuration file—config.yml, waterfall.yml, flamecord.yml, modules.yml, and messages.yml—is automatically backed up (.pre-3.0.bak) and migrated to config-version: 3.0 on first boot.',
        ],
      },
      {
        heading: 'Per-Server Velocity Modern Forwarding',
        paragraphs: [
          'You no longer have to choose a single forwarding mode for your entire network. FlameCord 3.0.0 introduces four explicit forwarding modes—NONE, LEGACY, BUNGEEGUARD, and MODERN (Velocity HMAC-SHA256 player_info)—configurable globally via forwarding.default-mode and overridden per backend server.',
        ],
        bullets: [
          'NONE: No player-info forwarding (useful for standalone or untrusted backends).',
          'LEGACY: Standard BungeeCord IP forwarding via handshake host.',
          'BUNGEEGUARD: Legacy handshake forwarding plus a bungeeguard-token property.',
          'MODERN: Full Velocity modern forwarding protocol (versions 1–4) with forwarding.secret.',
        ],
      },
      {
        heading: 'In-Game Server Manager, Config Manager & Dialog GUIs',
        paragraphs: [
          'Manage backend servers and proxy settings live without restarting FlameCord. Players on Minecraft 1.21.6+ receive Native Minecraft Dialog GUIs, while older clients automatically receive a rich clickable chat GUI fallback.',
          'Every server change and config edit is validated, comment-preserved, and recorded in .flamecord/servermanager-actions.log.',
        ],
      },
      {
        heading: 'Kyori Adventure & MiniMessage 4.21.0',
        paragraphs: [
          'FlameCord 3.0.0 integrates Kyori Adventure 4.21.0 and MiniMessage across chat, MOTDs, commands, and messages.yml. Legacy &/§ codes and &#RRGGBB hex codes are automatically migrated to MiniMessage tags and downsampled cleanly for pre-1.16 clients.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-install',
    title: 'How to Install FlameCord 3.0.0',
    description: 'A step-by-step guide to installing FlameCord 3.0.0 on your Minecraft network with Java 8–25+ and backend forwarding.',
    category: 'Tutorial',
    date: '2026-12-10',
    thumbnail: '/blog/how-to-install/thumbnail.jpg',
    readTime: '4 min read',
    sections: [
      {
        heading: 'Prerequisites',
        paragraphs: [
          'Installing FlameCord 3.0.0 is fast and familiar. As a drop-in BungeeCord & Waterfall fork, it runs on Java 8 or newer (up through Java 25+) and supports Minecraft 1.7.x through 26.x.',
        ],
        bullets: [
          'A VPS, dedicated server, or host running Java 8–25+.',
          'FlameCord.jar downloaded from BuiltByBit.',
          'At least one backend Spigot, Paper, or Purpur server.',
        ],
      },
      {
        heading: 'First Boot & Configuration',
        paragraphs: [
          'Place FlameCord.jar in a dedicated proxy directory and launch it with java -Xms512M -Xmx512M -jar FlameCord.jar. FlameCord generates config.yml, waterfall.yml, flamecord.yml, modules.yml, messages.yml, and forwarding.secret.',
          'Configure your backend servers in config.yml or live in-game using /servermanager add, and set your forwarding mode (MODERN, BUNGEEGUARD, or LEGACY) to match your backend servers.',
        ],
      },
    ],
  },
  {
    slug: 'best-anti-bot',
    title: 'FlameCord is the Best Anti-Bot',
    description: 'How FlameCord’s 12-layer AntiBot engine and Linux ipset firewall stop bot floods before they touch your backends.',
    category: 'Security',
    date: '2026-11-28',
    thumbnail: '/blog/best-anti-bot/thumbnail.jpg',
    readTime: '5 min read',
    sections: [
      {
        heading: 'A 12-Layer Defense Against Automated Threats',
        paragraphs: [
          'FlameCord inspects connections at the proxy edge using 12 coordinated checks: Accounts, Country (GeoLite2), FastChat & Repetition, Latency, Limbo Map-Art CAPTCHA, Lockdown, Nickname, Packets VLS, Password Reuse, Ratelimit, Reconnect, and 36+ Proxy/VPN/Tor feeds.',
        ],
        bullets: [
          'Linux ipset + iptables raw PREROUTING drops malicious IPs at kernel speed.',
          'Limbo CAPTCHA renders dynamic map art challenges without touching backend servers.',
          'Geyser & Floodgate bypasses ensure Bedrock players are never falsely blocked.',
        ],
      },
    ],
  },
  {
    slug: 'flamecord-vs-velocity',
    title: 'FlameCord 3.0 vs Velocity',
    description: 'Comparing FlameCord 3.0.0 and Velocity across security, native AntiBot, forwarding modes, RAM usage, and plugin compatibility.',
    category: 'Comparison',
    date: '2026-12-01',
    thumbnail: '/blog/flamecord-vs-velocity/thumbnail.jpg',
    readTime: '5 min read',
    sections: [
      {
        heading: 'Security, Modern Forwarding, and Compatibility Combined',
        paragraphs: [
          'With FlameCord 3.0.0, you no longer have to trade BungeeCord plugin compatibility for Velocity Modern Forwarding. FlameCord 3.0.0 supports Velocity MODERN forwarding per backend server alongside LEGACY and BUNGEEGUARD.',
          'Unlike Velocity—which requires third-party plugins for AntiBot and Limbo CAPTCHA—FlameCord includes a 12-layer AntiBot suite, kernel ipset firewalling, and live in-game /servermanager and /flamecord settings GUIs out of the box.',
        ],
      },
    ],
  },
  {
    slug: 'libdeflate-compression',
    title: 'Libdeflate Compression: Optimize Your Minecraft Server',
    description: 'How native Libdeflate compression in FlameCord cuts proxy CPU overhead and speeds up packet delivery.',
    category: 'Performance',
    date: '2026-11-15',
    thumbnail: '/blog/libdeflate-compression/thumbnail.jpg',
    readTime: '3 min read',
    sections: [
      {
        heading: 'Faster Packet Compression Without Extra CPU Load',
        paragraphs: [
          'Minecraft compresses network packets above network_compression_threshold (default 256 bytes). Standard zlib becomes a CPU bottleneck under high player counts or bot traffic.',
          'FlameCord replaces standard zlib with native Libdeflate (and Netty Epoll / io_uring transports on Linux), dramatically reducing proxy CPU usage and packet latency.',
        ],
      },
    ],
  },
  {
    slug: 'reduce-memory',
    title: 'Reduce Memory Usage with FlameCord',
    description: 'Why FlameCord consumes as little as 170 MB of RAM and how to tune proxy memory safely.',
    category: 'Performance',
    date: '2026-11-10',
    thumbnail: '/blog/reduce-memory/thumbnail.jpg',
    readTime: '3 min read',
    sections: [
      {
        heading: 'Lean Proxy Memory Footprint',
        paragraphs: [
          'FlameCord eliminates ByteBuf memory leaks, avoids unnecessary tab-list rewrites (disable_tab_list_rewrite: true), and keeps baseline RAM usage around 170 MB for typical networks.',
          'Assigning 512 MB to 1 GB (-Xms512M -Xmx512M) is sufficient for most proxies—always keep heavy plugins like ViaVersion on your backend servers rather than the proxy.',
        ],
      },
    ],
  },
  {
    slug: 'speedup-server',
    title: 'How FlameCord Speeds Up Your Minecraft Network',
    description: 'TCP Fast Open, Netty async DNS, Epoll/io_uring, and PacketLimiter optimizations explained.',
    category: 'Performance',
    date: '2026-11-05',
    thumbnail: '/blog/speedup-server/thumbnail.jpg',
    readTime: '4 min read',
    sections: [
      {
        heading: 'Network-Layer & Pipeline Optimizations',
        paragraphs: [
          'FlameCord 3.0.0 pairs Netty 4.2.22.Final (native Epoll and io_uring on Linux x86_64 and aarch64) with TCP Fast Open (tcp-fast-open: 3), async Netty DNS resolution (use_netty_dns_resolver: true), and a built-in Load Balancer (balancer.*).',
        ],
      },
    ],
  },
  {
    slug: 'incompatibilities',
    title: 'Plugin Compatibility & Best Practices',
    description: 'Where to install ViaVersion, Geyser, AuthMeBungee, and how to avoid packet-modifying plugin conflicts.',
    category: 'Guide',
    date: '2026-10-28',
    thumbnail: '/blog/incompatibilities/thumbnail.jpg',
    readTime: '4 min read',
    sections: [
      {
        heading: 'The Golden Rule: ViaVersion Belongs on Backends',
        paragraphs: [
          'Never install ViaVersion or ViaBackwards on the FlameCord proxy. Always install them on your backend Spigot/Paper/Purpur servers so packet translation scales across backends instead of bottlenecking the proxy.',
          'Geyser, Floodgate, AuthMeBungee, LuckPermsBungee, and BungeeGuard are fully supported.',
        ],
      },
    ],
  },
  {
    slug: 'ufw',
    title: 'Using UFW & Firewalls to Protect Your Backends',
    description: 'Lock down backend Minecraft ports with UFW or iptables so players can only connect through FlameCord.',
    category: 'Security',
    date: '2026-10-20',
    thumbnail: '/blog/ufw/thumbnail.jpg',
    readTime: '4 min read',
    sections: [
      {
        heading: 'Preventing Direct Backend Bypass',
        paragraphs: [
          'When using LEGACY forwarding, anyone who discovers your backend server IP and port could spoof UUIDs unless backend ports are firewalled. Use UFW or iptables to allow backend ports only from your FlameCord proxy IP—and upgrade to MODERN Velocity forwarding or BungeeGuard for cryptographic verification.',
        ],
      },
    ],
  },
];
