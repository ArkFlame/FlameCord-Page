export interface PermissionDoc {
  node: string;
  category: 'FlameCord Core' | 'Settings Manager' | 'BungeeCord Modules';
  newIn30?: boolean;
  description: string;
}

export const PERMISSIONS: PermissionDoc[] = [
  { node: 'flamecord.reload', category: 'FlameCord Core', description: 'Allows running /flamecord reload.' },
  { node: 'flamecord.stats', category: 'FlameCord Core', description: 'Allows toggling live AntiBot actionbar stats via /flamecord stats.' },
  { node: 'flamecord.whitelist', category: 'FlameCord Core', description: 'Allows managing UserWhitelistManager entries via /flamecord whitelist.' },
  { node: 'flamecord.firewall', category: 'FlameCord Core', description: 'Allows adding/removing IPs in the firewall via /flamecord firewall.' },
  { node: 'flamecord.accounts', category: 'FlameCord Core', description: 'Allows managing per-IP account tracking via /flamecord accounts.' },
  { node: 'flamecord.lockdown', category: 'FlameCord Core', description: 'Allows starting, stopping, or clearing lockdown mode via /flamecord lockdown.' },
  { node: 'flamecord.servermanager', category: 'FlameCord Core', newIn30: true, description: 'Full access to /servermanager (/sm, /srvmanager) CLI and Dialog/chat GUIs.' },
  { node: 'flamecord.bplugins', category: 'FlameCord Core', description: 'Allows viewing loaded proxy plugins via /bplugins.' },
  { node: 'flamecord.bip', category: 'FlameCord Core', description: 'Allows viewing player IP & connection info via /bip.' },
  { node: 'flamecord.bkick', category: 'FlameCord Core', description: 'Allows kicking players from the proxy via /bkick.' },

  { node: 'flamecord.settings', category: 'Settings Manager', newIn30: true, description: 'Base permission required for /flamecord settings.' },
  { node: 'flamecord.settings.view', category: 'Settings Manager', newIn30: true, description: 'Allows viewing discovered configuration files and option values.' },
  { node: 'flamecord.settings.edit', category: 'Settings Manager', newIn30: true, description: 'Allows modifying non-read-only configuration options in-game.' },
  { node: 'flamecord.settings.reload', category: 'Settings Manager', newIn30: true, description: 'Allows triggering live configuration reloads from the Settings Manager.' },
  { node: 'flamecord.settings.reset', category: 'Settings Manager', newIn30: true, description: 'Allows resetting configuration options to their default values.' },
  { node: 'flamecord.settings.file.*', category: 'Settings Manager', newIn30: true, description: 'Grants Settings Manager visibility/access to all discovered configuration files.' },
  { node: 'flamecord.settings.file.<filename>', category: 'Settings Manager', newIn30: true, description: 'Grants Settings Manager access to a specific file (e.g., flamecord.settings.file.flamecord.yml).' },

  { node: 'bungeecord.command.end', category: 'BungeeCord Modules', description: 'Allows stopping the proxy with /end.' },
  { node: 'bungeecord.command.ip', category: 'BungeeCord Modules', description: 'Allows using /ip <player>.' },
  { node: 'bungeecord.command.perms', category: 'BungeeCord Modules', description: 'Allows viewing permission groups with /perms.' },
  { node: 'bungeecord.command.reload', category: 'BungeeCord Modules', description: 'Allows reloading BungeeCord config.yml with /greload.' },
  { node: 'bungeecord.command.alert', category: 'BungeeCord Modules', description: 'Allows broadcasting messages with /alert.' },
  { node: 'bungeecord.command.alertraw', category: 'BungeeCord Modules', description: 'Allows broadcasting raw JSON with /alertraw.' },
  { node: 'bungeecord.command.find', category: 'BungeeCord Modules', description: 'Allows locating players with /find.' },
  { node: 'bungeecord.command.list', category: 'BungeeCord Modules', description: 'Allows listing online players with /glist.' },
  { node: 'bungeecord.command.send', category: 'BungeeCord Modules', description: 'Allows moving players between servers with /send.' },
  { node: 'bungeecord.command.server', category: 'BungeeCord Modules', description: 'Allows switching servers with /server.' },
  { node: 'bungeecord.command.kick', category: 'BungeeCord Modules', description: 'Permission node for built-in CommandKick (/gkick).' },
];
