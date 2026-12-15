import manifest from './flamecord-manifest.json';

export type ConfigFileKey = 'config.yml' | 'flamecord.yml' | 'waterfall.yml' | 'modules.yml' | 'messages.yml';

export interface ConfigOptionDoc {
  key: string;
  type: string;
  defaultValue: unknown;
  restartRequired: boolean;
  readOnly: boolean;
  description: string;
  acceptedValues?: string;
  newIn30?: boolean;
  deprecated?: boolean;
}

interface ExtraMeta {
  description: string;
  acceptedValues?: string;
  newIn30?: boolean;
  deprecated?: boolean;
}

const CONFIG_YML_META: Record<string, ExtraMeta> = {
  'config-version': { description: 'Internal schema version managed automatically by FlameCord 3.0 migration.', acceptedValues: '3.0 (read-only)', newIn30: true },
  timeout: { description: 'Maximum inactivity time in milliseconds before disconnecting a client (FlameCord lowers default from 30000 to 17000).', acceptedValues: 'Integer >= 100 (ms)' },
  stats: { description: 'Auto-generated anonymous proxy statistics UUID.', acceptedValues: 'UUID string (read-only)' },
  online_mode: { description: 'Authenticate connecting players against Mojang session servers.', acceptedValues: 'true | false' },
  enforce_secure_profile: { description: 'Require Mojang-signed chat/profile public keys (1.19+).', acceptedValues: 'true | false' },
  log_commands: { description: 'Log executed proxy commands to the console.', acceptedValues: 'true | false' },
  log_pings: { description: 'Log incoming server list ping requests.', acceptedValues: 'true | false' },
  remote_ping_cache: { description: 'Duration in ms to cache backend server pings (-1 disables caching).', acceptedValues: 'Integer >= -1 (ms)' },
  player_limit: { description: 'Maximum concurrent players allowed on the proxy (-1 for unlimited).', acceptedValues: 'Integer >= -1' },
  server_connect_timeout: { description: 'Timeout in ms when opening a connection to a backend server.', acceptedValues: 'Integer >= 100 (ms)' },
  remote_ping_timeout: { description: 'Timeout in ms when pinging a backend server.', acceptedValues: 'Integer >= 100 (ms)' },
  connection_throttle: { description: 'Minimum milliseconds required between connections from the same IP.', acceptedValues: 'Integer >= -1 (ms)' },
  connection_throttle_limit: { description: 'Maximum connections allowed within the connection_throttle window.', acceptedValues: 'Integer >= 1' },
  ip_forward: { description: 'Legacy BungeeCord IP forwarding toggle. Used as migration fallback for forwarding.default-mode when upgrading from 2.x.', acceptedValues: 'true | false', deprecated: true },
  'forwarding.default-mode': { description: 'Default player-information forwarding mode applied to backend servers unless overridden per server.', acceptedValues: 'NONE | LEGACY | BUNGEEGUARD | MODERN', newIn30: true },
  'forwarding.default-secret-file': { description: 'Default path to the shared secret file used by MODERN (Velocity) and BUNGEEGUARD forwarding.', acceptedValues: 'File path (default: forwarding.secret)', newIn30: true },
  network_compression_threshold: { description: 'Packet size threshold in bytes for Libdeflate compression (-1 disables compression).', acceptedValues: 'Integer >= -1 (bytes)' },
  prevent_proxy_connections: { description: 'Reject connections if Mojang session server flags the IP as a proxy/VPN.', acceptedValues: 'true | false' },
  forge_support: { description: 'Enable Forge / FML handshake and plugin channel support.', acceptedValues: 'true | false' },
  reject_transfers: { description: 'Reject incoming 1.20.5+ server transfer packets.', acceptedValues: 'true | false' },
  max_packets_per_second: { description: 'Maximum packets per second allowed per player connection before throttling/kicking.', acceptedValues: 'Integer >= 1' },
  max_packets_data_per_second: { description: 'Maximum packet payload bytes per second allowed per player connection.', acceptedValues: 'Integer >= 1 (bytes)' },
  disabled_commands: { description: 'List of command names disabled across the proxy.', acceptedValues: 'List of strings' },
  permissions: { description: 'Mapping of permission group names to lists of granted permission nodes.', acceptedValues: 'Map<Group, List<Permission>>' },
  groups: { description: 'Mapping of player usernames to lists of assigned permission groups.', acceptedValues: 'Map<Player, List<Group>>' },
  listeners: { description: 'Proxy listener endpoints (host, MOTD, tab_list, priorities, forced_hosts, proxy_protocol, query).', acceptedValues: 'List of Listener objects' },
  servers: { description: 'Backend server definitions (address, motd, restricted, and optional per-server forwarding.mode & forwarding.secret-file).', acceptedValues: 'Map<ServerName, ServerConfig>' },
};

const WATERFALL_YML_META: Record<string, ExtraMeta> = {
  'config-version': { description: 'Internal schema version managed automatically by FlameCord 3.0 migration.', acceptedValues: '3.0 (read-only)', newIn30: true },
  log_initial_handler_connections: { description: 'Log InitialHandler connection messages to console.', acceptedValues: 'true | false' },
  game_version: { description: 'Override the displayed game version string in server list pings (empty = auto 1.7.x-26.x).', acceptedValues: 'String' },
  use_netty_dns_resolver: { description: 'Use Netty async DNS resolver instead of blocking JVM DNS lookups.', acceptedValues: 'true | false' },
  'throttling.tab_complete': { description: 'Minimum milliseconds between tab-complete packets per player.', acceptedValues: 'Integer >= 0 (ms)' },
  disable_modern_tab_limiter: { description: 'Disable tab-complete throttling for 1.13+ clients.', acceptedValues: 'true | false' },
  disable_tab_list_rewrite: { description: 'Disable Waterfall tab list UUID rewriting for better performance and compatibility.', acceptedValues: 'true | false' },
  registered_plugin_channels_limit: { description: 'Maximum number of plugin channels a client may register.', acceptedValues: 'Integer >= 1' },
  plugin_channel_name_limit: { description: 'Maximum character length of a registered plugin channel name.', acceptedValues: 'Integer >= 1' },
  '': { description: 'Internal fallback check when game_version is empty.', acceptedValues: 'String' },
};

const MODULES_YML_META: Record<string, ExtraMeta> = {
  'config-version': { description: 'Internal schema version managed automatically by FlameCord 3.0 migration.', acceptedValues: '3.0 (read-only)', newIn30: true },
  'alert.enabled': { description: 'Enable the built-in /alert and /alertraw broadcast commands.', acceptedValues: 'true | false' },
  'find.enabled': { description: 'Enable the built-in /find <player> command.', acceptedValues: 'true | false' },
  'ip.enabled': { description: 'Enable the built-in /ip <player> command.', acceptedValues: 'true | false' },
  'list.enabled': { description: 'Enable the built-in /glist command.', acceptedValues: 'true | false' },
  'perms.enabled': { description: 'Enable the built-in /perms command.', acceptedValues: 'true | false' },
  'reload.enabled': { description: 'Enable the built-in /greload command.', acceptedValues: 'true | false' },
  'send.enabled': { description: 'Enable the built-in /send command.', acceptedValues: 'true | false' },
  'server.enabled': { description: 'Enable the built-in /server command.', acceptedValues: 'true | false' },
  'reconnect.enabled': { description: 'Enable the YAML reconnect location tracker (locations.yml).', acceptedValues: 'true | false' },
  'slashserver.enabled': { description: 'Enable the /<serverName> shortcut command module (per-server toggleable via /servermanager slashserver).', acceptedValues: 'true | false', newIn30: true },
};

const FLAMECORD_YML_META: Record<string, ExtraMeta> = {
  'config-version': { description: 'Internal schema version managed automatically by FlameCord 3.0 migration.', acceptedValues: '3.0 (read-only)', newIn30: true },
  'review-reminder.enabled': { description: 'Show the FlameCord review reminder banner on proxy startup.', acceptedValues: 'true | false' },
  'logger.initialhandler': { description: 'Log InitialHandler exceptions and connection details.', acceptedValues: 'true | false' },
  'logger.exceptions': { description: 'Log full exception stacktraces (keep false in production to prevent log spam).', acceptedValues: 'true | false' },
  'logger.dump': { description: 'Enable memory dump logging.', acceptedValues: 'true | false' },
  'logger.haproxy': { description: 'Log HAProxy PROXY protocol events.', acceptedValues: 'true | false' },
  'logger.detailed-connect-errors': { description: 'Show detailed reasons when backend server connections fail.', acceptedValues: 'true | false' },
  'custom-motd.motd.enabled': { description: 'Enable FlameCord custom MOTD overrides (MiniMessage supported).', acceptedValues: 'true | false' },
  'custom-motd.motd.server-placeholders': { description: 'Enable per-server player count placeholders in custom MOTDs.', acceptedValues: 'true | false' },
  'custom-motd.motd.motds': { description: 'List of MiniMessage MOTD templates rotated randomly on ping.', acceptedValues: 'List<MiniMessage>' },
  'custom-motd.sample.enabled': { description: 'Enable custom hover player-list sample text.', acceptedValues: 'true | false' },
  'custom-motd.sample.samples': { description: 'List of MiniMessage hover sample templates.', acceptedValues: 'List<MiniMessage>' },
  'custom-motd.protocol.enabled': { description: 'Enable custom protocol version label in server list.', acceptedValues: 'true | false' },
  'custom-motd.protocol.name': { description: 'MiniMessage text shown as the custom protocol name.', acceptedValues: 'MiniMessage string' },
  'custom-motd.protocol.always-show': { description: 'Always show the custom protocol name even when client version matches.', acceptedValues: 'true | false' },
  'custom-motd.maxplayers.enabled': { description: 'Override the displayed maximum player count.', acceptedValues: 'true | false' },
  'custom-motd.maxplayers.amount': { description: 'Custom maximum player count value.', acceptedValues: 'Integer' },
  'custom-motd.maxplayers.justonemore': { description: 'Display max players as (online + 1).', acceptedValues: 'true | false' },
  'custom-motd.fakeplayers.enabled': { description: 'Add fake players to the displayed online count.', acceptedValues: 'true | false' },
  'custom-motd.fakeplayers.amount': { description: 'Amount or divisor used for fake player calculation.', acceptedValues: 'Integer >= 1' },
  'custom-motd.fakeplayers.mode': { description: 'Calculation mode for fake players.', acceptedValues: 'STATIC | RANDOM | DIVISION' },
  'tcp-fast-open': { description: 'Linux TCP Fast Open queue depth (0 disables TCP Fast Open).', acceptedValues: 'Integer >= 0' },
  'allow-invalid-names': { description: 'Allow non-standard characters in player usernames (e.g. Geyser prefixes).', acceptedValues: 'true | false' },
  'large-payloads': { description: 'Allow larger plugin message and packet payloads.', acceptedValues: 'true | false' },
  'chained-proxy-support': { description: 'Accept forwarded IP/UUID data from an upstream proxy (e.g., TCPShield/upstream Bungee).', acceptedValues: 'true | false' },
  'chained-proxy.support-downstream': { description: 'Forward chained proxy handshake data to downstream proxies.', acceptedValues: 'true | false' },
  'balancer.enabled': { description: 'Enable FlameCord built-in lobby load balancer.', acceptedValues: 'true | false' },
  'balancer.on-join': { description: 'Route players to balanced lobby servers on initial join.', acceptedValues: 'true | false' },
  'balancer.fallback': { description: 'Move players to a balanced lobby when their current backend goes down.', acceptedValues: 'true | false' },
  'balancer.lobby-command': { description: 'Register the /lobby (/hub) command.', acceptedValues: 'true | false' },
  'balancer.command-blacklist': { description: 'Servers where /lobby is disabled (e.g., auth servers).', acceptedValues: 'List<String>' },
  'balancer.servers': { description: 'List of backend server names included in the load balancer pool.', acceptedValues: 'List<String>' },
  'optimistic-exceptions.enabled': { description: 'Tolerate transient packet decode/chat-ack exceptions without kicking players immediately.', acceptedValues: 'true | false' },
  'optimistic-exceptions.default.threshold': { description: 'Allowed default exceptions within the period before disconnecting.', acceptedValues: 'Integer >= 1' },
  'optimistic-exceptions.default.period': { description: 'Time window in ms for default optimistic exceptions.', acceptedValues: 'Integer >= 1 (ms)' },
  'optimistic-exceptions.client-chat-acknowledgement.threshold': { description: 'Allowed chat-acknowledgement exceptions within the period.', acceptedValues: 'Integer >= 1' },
  'optimistic-exceptions.client-chat-acknowledgement.period': { description: 'Time window in ms for chat-acknowledgement exceptions.', acceptedValues: 'Integer >= 1 (ms)' },
  'maintenance.enabled': { description: 'Enable proxy-wide maintenance mode.', acceptedValues: 'true | false' },
  'maintenance.protocol': { description: 'MiniMessage protocol version label shown during maintenance.', acceptedValues: 'MiniMessage string' },
  'maintenance.motd': { description: 'MiniMessage MOTD shown during maintenance.', acceptedValues: 'MiniMessage string' },
  'maintenance.sample': { description: 'MiniMessage hover sample lines shown during maintenance.', acceptedValues: 'List<MiniMessage>' },
  'maintenance.kick': { description: 'MiniMessage kick screen shown to non-whitelisted players during maintenance.', acceptedValues: 'MiniMessage string' },
  'maintenance.whitelist': { description: 'Player names or UUIDs allowed to join during maintenance.', acceptedValues: 'List<String>' },
};

function inferFlameCordDescription(key: string): string {
  if (FLAMECORD_YML_META[key]) return FLAMECORD_YML_META[key].description;
  const parts = key.split('.');
  const section = parts[1] || parts[0];
  const leaf = parts[parts.length - 1];
  const labels: Record<string, string> = {
    enabled: `Enable or disable the ${section} check/module.`,
    firewall: `Automatically firewall IPs that fail the ${section} check.`,
    log: `Log ${section} detections to the proxy console.`,
    whitelist: `IPs, usernames, or codes exempt from ${section} checks.`,
    blacklist: `Blocked values for the ${section} check.`,
    limit: `Maximum threshold allowed by the ${section} check.`,
    time: `Duration or cooldown in ms/seconds for ${section}.`,
  };
  if (labels[leaf]) return labels[leaf];
  return `Configures ${key.replace(/\./g, ' → ')} in flamecord.yml.`;
}

function inferMessageDescription(key: string): string {
  if (key.startsWith('flamecord_servermanager')) return `ServerManager MiniMessage template for "${key}".`;
  if (key.startsWith('flamecord_settings')) return `Configuration Manager MiniMessage template for "${key}".`;
  if (key.startsWith('flamecord_')) return `FlameCord system/command MiniMessage template for "${key}".`;
  if (key.startsWith('antibot_')) return `AntiBot kick/notification MiniMessage template for "${key}".`;
  return `BungeeCord / Proxy MiniMessage localization template for "${key}".`;
}

export function getConfigOptions(file: ConfigFileKey): ConfigOptionDoc[] {
  const rawList = manifest.configs[file] || [];
  return rawList.map((item) => {
    let meta: ExtraMeta | undefined;
    if (file === 'config.yml') meta = CONFIG_YML_META[item.key];
    else if (file === 'waterfall.yml') meta = WATERFALL_YML_META[item.key];
    else if (file === 'modules.yml') meta = MODULES_YML_META[item.key];
    else if (file === 'flamecord.yml') meta = FLAMECORD_YML_META[item.key];

    const description =
      meta?.description ||
      (file === 'flamecord.yml' ? inferFlameCordDescription(item.key) : inferMessageDescription(item.key));

    return {
      key: item.key,
      type: item.type,
      defaultValue: item.defaultValue,
      restartRequired: item.restartRequired,
      readOnly: item.readOnly,
      description,
      acceptedValues: meta?.acceptedValues,
      newIn30: meta?.newIn30,
      deprecated: meta?.deprecated,
    };
  });
}
