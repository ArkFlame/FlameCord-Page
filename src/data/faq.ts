export interface FaqItem {
  category: 'General' | 'Forwarding' | 'Performance' | 'AntiBot' | 'Compatibility';
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    category: 'General',
    question: 'Which Java and Minecraft versions does FlameCord 3.0.0 support?',
    answer:
      'FlameCord 3.0.0 is compiled to Java 8 bytecode and runs on Java 8 through Java 25+. It supports Minecraft 1.7.x through 26.x (protocol versions 4 through 777).',
  },
  {
    category: 'General',
    question: 'How much RAM should I assign to FlameCord?',
    answer:
      'For most networks, 512 MB (-Xms512M -Xmx512M) is sufficient. FlameCord’s baseline footprint is ~170 MB. Large networks with many players or heavy plugins can allocate 1–2 GB.',
  },
  {
    category: 'Forwarding',
    question: 'Does FlameCord 3.0.0 support Velocity modern forwarding?',
    answer:
      'Yes! FlameCord 3.0.0 supports NONE, LEGACY, BUNGEEGUARD, and MODERN (Velocity HMAC-SHA256 player_info) forwarding—both globally (forwarding.default-mode) and per backend server in config.yml or via /servermanager.',
  },
  {
    category: 'Forwarding',
    question: 'Where is the Velocity forwarding secret stored?',
    answer:
      'By default, FlameCord reads forwarding.secret in your proxy directory (auto-generated as a 32-byte URL-safe Base64 secret if missing). You can customize the path globally or per server via forwarding.secret-file.',
  },
  {
    category: 'General',
    question: 'Will my FlameCord 2.x configs break when upgrading to 3.0.0?',
    answer:
      'No. FlameCord 3.0.0 automatically creates .pre-3.0.bak (and .pre-minimessage.bak) backups and migrates config.yml, waterfall.yml, flamecord.yml, modules.yml, and messages.yml to config-version: 3.0 on startup.',
  },
  {
    category: 'Compatibility',
    question: 'Can I use FlameCord with ViaVersion?',
    answer:
      'Yes, but you MUST install ViaVersion (and ViaBackwards/ViaRewind) on your backend Spigot/Paper/Purpur servers—never in FlameCord’s plugins folder.',
  },
  {
    category: 'Compatibility',
    question: 'Can I use FlameCord with Geyser & Floodgate?',
    answer:
      'Yes. FlameCord includes built-in geyser-bypass options in both antibot.reconnect.geyser-bypass and antibot.limbo (plus Floodgate compatibility).',
  },
  {
    category: 'General',
    question: 'Can I use gradients and hex colors in MOTDs and messages?',
    answer:
      'Yes! FlameCord 3.0.0 integrates Kyori Adventure 4.21.0 and MiniMessage. Use <gradient:#FF416C:#DC2626>...</gradient> or <#RRGGBB> tags—FlameCord automatically downsamples hex colors for pre-1.16 clients.',
  },
  {
    category: 'AntiBot',
    question: 'I am getting a "Too many accounts" error when joining.',
    answer:
      'This comes from antibot.accounts (default limit: 3 unique nicknames per IP). Ensure IP forwarding is configured properly (especially behind TCPShield or chained proxies via chained-proxy-support: true) or adjust antibot.accounts.limit in flamecord.yml.',
  },
  {
    category: 'Performance',
    question: 'My backend server CPU/RAM is high—is it FlameCord?',
    answer:
      'High backend usage is almost always caused by a backend plugin or world tick load. Profile your backend with Spark (/spark profiler and /spark heapdump). On the proxy, ensure ViaVersion is not installed on FlameCord.',
  },
  {
    category: 'AntiBot',
    question: 'How do I manage servers or settings without restarting the proxy?',
    answer:
      'Use /servermanager (aliases: /sm, /srvmanager) to add, edit, or inspect servers live, and /flamecord settings to edit configuration options in-game. Clients on 1.21.6+ get Native Minecraft Dialog GUIs.',
  },
];
