import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_SOURCE = process.env.FLAMECORD_SOURCE_DIR || 'F:\\Flamecord';
const args = process.argv.slice(2);
const sourceArgIdx = args.indexOf('--source');
const sourceDir = sourceArgIdx !== -1 && args[sourceArgIdx + 1] ? args[sourceArgIdx + 1] : DEFAULT_SOURCE;
const outFile = path.resolve('src/data/flamecord-manifest.json');

if (!fs.existsSync(sourceDir)) {
  console.log(`[sync-flamecord] Source directory not found at "${sourceDir}". Using committed manifest.`);
  process.exit(0);
}

function read(relPath) {
  return fs.readFileSync(path.join(sourceDir, relPath), 'utf8');
}

function parseJavaFieldDefaults(javaSrc) {
  const fields = new Map();
  // Match private/public field declarations with inline initializers
  const fieldRegex = /(?:private|public)\s+(?:final\s+)?(boolean|int|long|double|float|String|List<String>|Collection<String>)\s+(\w+)\s*=\s*([^;]+);/g;
  let m;
  while ((m = fieldRegex.exec(javaSrc)) !== null) {
    const [, type, name, rawInit] = m;
    fields.set(name, { type, rawInit: rawInit.trim() });
  }
  return fields;
}

function evaluateJavaLiteral(raw, fields) {
  if (raw == null) return null;
  let expr = raw.trim();
  if (expr.startsWith('this.')) {
    const fieldName = expr.slice(5);
    const field = fields.get(fieldName);
    if (field) expr = field.rawInit;
  } else if (fields.has(expr)) {
    expr = fields.get(expr).rawInit;
  }

  if (expr === 'true') return true;
  if (expr === 'false') return false;
  if (/^-?\d+$/.test(expr)) return Number.parseInt(expr, 10);
  if (/^-?\d+\.\d+$/.test(expr)) return Number.parseFloat(expr);
  if (expr === '1 << 12') return 4096;
  if (expr === '1 << 25') return 33554432;
  if (expr.startsWith('"') && expr.endsWith('"') && !expr.includes('" +')) {
    return expr.slice(1, -1).replace(/\\n/g, '\n').replace(/\\"/g, '"');
  }
  if (expr.startsWith('new ArrayList<>()')) return [];
  if (expr.startsWith('Arrays.asList(') || expr.startsWith('Collections.singletonList(')) {
    const inner = expr.slice(expr.indexOf('(') + 1, expr.lastIndexOf(')'));
    const items = [];
    const strRegex = /"((?:[^"\\]|\\.)*)"/g;
    let sm;
    while ((sm = strRegex.exec(inner)) !== null) {
      items.push(sm[1].replace(/\\n/g, '\n').replace(/\\"/g, '"'));
    }
    return items;
  }
  // Multi-line concatenated string
  if (expr.includes('"')) {
    const parts = [];
    const strRegex = /"((?:[^"\\]|\\.)*)"/g;
    let sm;
    while ((sm = strRegex.exec(expr)) !== null) {
      parts.push(sm[1].replace(/\\n/g, '\n').replace(/\\"/g, '"'));
    }
    if (parts.length > 0) return parts.join('');
  }
  return expr;
}

function inferTypeFromValue(val, javaType) {
  if (Array.isArray(val)) return 'LIST';
  if (typeof val === 'boolean' || javaType === 'boolean') return 'BOOLEAN';
  if (typeof val === 'number') return Number.isInteger(val) ? 'INTEGER' : 'DOUBLE';
  if (javaType === 'int' || javaType === 'long') return 'INTEGER';
  if (javaType === 'double' || javaType === 'float') return 'DOUBLE';
  return 'STRING';
}

// 1. Version & Java info from build.gradle.kts
const buildGradle = read('build.gradle.kts');
const versionMatch = buildGradle.match(/version\s*=\s*"([^"]+)"/);
const releaseMatches = [...buildGradle.matchAll(/options\.release\.set\((\d+)\)/g)].map((m) => Number(m[1]));
const javaTarget = releaseMatches.length ? Math.min(...releaseMatches) : 8;
const toolchainMatch = buildGradle.match(/JavaLanguageVersion\.of\((\d+)\)/);

// 2. Supported MC versions from ProtocolConstants.java
const protocolSrc = read('FlameCord-Proxy/protocol/src/main/java/net/md_5/bungee/protocol/ProtocolConstants.java');
const supportedMatch = protocolSrc.match(/supportedVersions\s*=\s*ImmutableList\.<String>builder\(\)\.add\(([\s\S]*?)\);/);
const supportedVersions = supportedMatch
  ? [...supportedMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1])
  : [];

// 3. ConfigMetadataCatalog specs
const catalogSrc = read('FlameCord-Proxy/proxy/src/main/java/dev/_2lstudios/flamecord/settings/ConfigMetadataCatalog.java');
const catalogSpecs = new Map();
const putRegex = /put\(\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*ConfigOptionType\.(\w+)\s*,\s*([^,]+)\s*,\s*"([^"]*)"\s*,\s*(true|false)\s*,\s*(true|false)\s*,\s*(true|false)/g;
let pm;
while ((pm = putRegex.exec(catalogSrc)) !== null) {
  const [, file, keyPath, type, defRaw, desc, restartRequired, secret, readOnly] = pm;
  catalogSpecs.set(`${file}::${keyPath}`, {
    type,
    defaultValue: defRaw.trim() === 'null' ? null : evaluateJavaLiteral(defRaw, new Map()),
    description: desc,
    restartRequired: restartRequired === 'true',
    secret: secret === 'true',
    readOnly: readOnly === 'true',
  });
}

// 4. Extract flamecord.yml options
const flameCordCfgSrc = read('FlameCord-Proxy/flamecord/src/main/java/dev/_2lstudios/flamecord/configuration/FlameCordConfiguration.java');
const fcFields = parseJavaFieldDefaults(flameCordCfgSrc);
const flamecordOptions = [
  {
    key: 'config-version',
    type: 'DOUBLE',
    defaultValue: 3.0,
    restartRequired: false,
    readOnly: true,
  },
];
const fcCallRegex = /(?:setIfUnexistant|migrateMessageList|migrateMessageValue)\(\s*"([^"]+)"\s*,\s*([^,]+?)\s*,\s*conf/g;
let fcm;
while ((fcm = fcCallRegex.exec(flameCordCfgSrc)) !== null) {
  const [, key, defExpr] = fcm;
  const fieldName = defExpr.startsWith('this.') ? defExpr.slice(5) : defExpr;
  const fieldMeta = fcFields.get(fieldName);
  const val = evaluateJavaLiteral(defExpr, fcFields);
  const cat = catalogSpecs.get(`flamecord.yml::${key}`);
  flamecordOptions.push({
    key,
    type: cat?.type || inferTypeFromValue(val, fieldMeta?.type),
    defaultValue: cat?.defaultValue ?? val,
    restartRequired: cat?.restartRequired ?? false,
    readOnly: cat?.readOnly ?? false,
  });
}

// 5. Extract modules.yml options
const modulesCfgSrc = read('FlameCord-Proxy/flamecord/src/main/java/dev/_2lstudios/flamecord/configuration/ModulesConfiguration.java');
const modFields = parseJavaFieldDefaults(modulesCfgSrc);
const modulesOptions = [
  { key: 'config-version', type: 'DOUBLE', defaultValue: 3.0, restartRequired: false, readOnly: true },
];
const modCallRegex = /setIfUnexistant\(\s*"([^"]+)"\s*,\s*([^,]+?)\s*,/g;
let mm;
while ((mm = modCallRegex.exec(modulesCfgSrc)) !== null) {
  const [, key, defExpr] = mm;
  const val = evaluateJavaLiteral(defExpr, modFields);
  const cat = catalogSpecs.get(`modules.yml::${key}`);
  modulesOptions.push({
    key,
    type: cat?.type || 'BOOLEAN',
    defaultValue: val,
    restartRequired: cat?.restartRequired ?? true,
    readOnly: false,
  });
}

// 6. Extract waterfall.yml options
const waterfallCfgSrc = read('FlameCord-Proxy/proxy/src/main/java/io/github/waterfallmc/waterfall/conf/WaterfallConfiguration.java');
const wfFields = parseJavaFieldDefaults(waterfallCfgSrc);
const waterfallOptions = [
  { key: 'config-version', type: 'DOUBLE', defaultValue: 3.0, restartRequired: false, readOnly: true },
];
const wfCallRegex = /config\.get(?:Boolean|Int|String)\(\s*"([^"]+)"\s*,\s*([^)]+?)\s*\)/g;
let wm;
while ((wm = wfCallRegex.exec(waterfallCfgSrc)) !== null) {
  const [, key, defExpr] = wm;
  const fieldMeta = wfFields.get(defExpr.trim());
  const val = defExpr.trim() === '""' ? '' : evaluateJavaLiteral(defExpr, wfFields);
  const cat = catalogSpecs.get(`waterfall.yml::${key}`);
  waterfallOptions.push({
    key,
    type: cat?.type || inferTypeFromValue(val, fieldMeta?.type),
    defaultValue: cat?.defaultValue ?? val,
    restartRequired: cat?.restartRequired ?? false,
    readOnly: false,
  });
}

// 7. Extract config.yml options from YamlConfig + Configuration + ConfigMetadataCatalog
const configYmlKeys = [
  'config-version',
  'timeout',
  'stats',
  'online_mode',
  'enforce_secure_profile',
  'log_commands',
  'log_pings',
  'remote_ping_cache',
  'player_limit',
  'server_connect_timeout',
  'remote_ping_timeout',
  'connection_throttle',
  'connection_throttle_limit',
  'ip_forward',
  'forwarding.default-mode',
  'forwarding.default-secret-file',
  'network_compression_threshold',
  'prevent_proxy_connections',
  'forge_support',
  'reject_transfers',
  'max_packets_per_second',
  'max_packets_data_per_second',
  'disabled_commands',
  'permissions',
  'groups',
  'listeners',
  'servers',
];
const configYmlOptions = configYmlKeys.map((key) => {
  const cat = catalogSpecs.get(`config.yml::${key}`);
  const extraDefaults = {
    permissions: { defaultValue: { default: ['bungeecord.command.server', 'bungeecord.command.list'], admin: ['bungeecord.command.alert', 'bungeecord.command.end', 'bungeecord.command.ip', 'bungeecord.command.reload', 'bungeecord.command.kick', 'flamecord.*'] }, type: 'SECTION', restartRequired: true },
    groups: { defaultValue: { md_5: ['admin'] }, type: 'SECTION', restartRequired: true },
    listeners: { defaultValue: [{ host: '0.0.0.0:25577', motd: '<gradient:#FF416C:#DC2626><bold>FlameCord</bold></gradient> <#64748B>»</#64748B> <#F1F5F9>Proxy Server</#F1F5F9>', max_players: 1, tab_size: 60, tab_list: 'GLOBAL_PING', ping_passthrough: false, force_default_server: false, bind_local_address: true, proxy_protocol: false, query_enabled: false, query_port: 25577, priorities: ['lobby'], forced_hosts: { 'pvp.md-5.net': 'pvp' } }], type: 'LIST', restartRequired: true },
    servers: { defaultValue: { lobby: { motd: '&1Just another Waterfall - Forced Host', address: 'localhost:25565', restricted: false } }, type: 'SECTION', restartRequired: false },
  };
  return {
    key,
    type: cat?.type || extraDefaults[key]?.type || 'STRING',
    defaultValue: cat?.defaultValue ?? extraDefaults[key]?.defaultValue ?? null,
    restartRequired: cat?.restartRequired ?? extraDefaults[key]?.restartRequired ?? false,
    readOnly: cat?.readOnly ?? false,
  };
});

// 8. Extract messages.yml keys
const messagesSrc = read('FlameCord-Proxy/flamecord/src/main/java/dev/_2lstudios/flamecord/configuration/MessagesConfiguration.java');
const messagesOptions = [
  { key: 'config-version', type: 'DOUBLE', defaultValue: 3.0, restartRequired: false, readOnly: true },
];
const msgRegex = /setIfUnexistant\(\s*"([^"]+)"\s*,\s*([\s\S]*?)\s*,\s*configuration\s*\);/g;
let msgm;
while ((msgm = msgRegex.exec(messagesSrc)) !== null) {
  const [, key, rawVal] = msgm;
  const val = evaluateJavaLiteral(rawVal, new Map());
  messagesOptions.push({
    key,
    type: 'MINIMESSAGE',
    defaultValue: val,
    restartRequired: false,
    readOnly: false,
  });
}

// 9. Commands & Permissions inventory verified from source
const commands = [
  { name: 'flamecord', aliases: [], permission: null, module: 'core', subcommands: ['help', 'reload', 'stats', 'settings', 'whitelist', 'firewall', 'accounts', 'lockdown'] },
  { name: 'servermanager', aliases: ['sm', 'srvmanager'], permission: 'flamecord.servermanager', module: 'core', subcommands: ['gui', 'add', 'remove', 'setaddress', 'motd', 'restricted', 'info', 'list', 'logs', 'help'] },
  { name: 'bplugins', aliases: [], permission: 'flamecord.bplugins', module: 'core', subcommands: [] },
  { name: 'bip', aliases: [], permission: 'flamecord.bip', module: 'core', subcommands: [] },
  { name: 'bkick', aliases: [], permission: 'flamecord.bkick', module: 'core', subcommands: [] },
  { name: 'lobby', aliases: ['hub'], permission: null, module: 'balancer (flamecord.yml)', subcommands: [] },
  { name: 'bungee', aliases: [], permission: null, module: 'core', subcommands: [] },
  { name: 'end', aliases: [], permission: 'bungeecord.command.end', module: 'core', subcommands: [] },
  { name: 'ip', aliases: [], permission: 'bungeecord.command.ip', module: 'modules.yml (ip.enabled)', subcommands: [] },
  { name: 'perms', aliases: [], permission: 'bungeecord.command.perms', module: 'modules.yml (perms.enabled)', subcommands: [] },
  { name: 'greload', aliases: [], permission: 'bungeecord.command.reload', module: 'modules.yml (reload.enabled)', subcommands: [] },
  { name: 'alert', aliases: [], permission: 'bungeecord.command.alert', module: 'modules.yml (alert.enabled)', subcommands: [] },
  { name: 'alertraw', aliases: [], permission: 'bungeecord.command.alertraw', module: 'modules.yml (alert.enabled)', subcommands: [] },
  { name: 'find', aliases: [], permission: 'bungeecord.command.find', module: 'modules.yml (find.enabled)', subcommands: [] },
  { name: 'glist', aliases: [], permission: 'bungeecord.command.list', module: 'modules.yml (list.enabled)', subcommands: [] },
  { name: 'send', aliases: [], permission: 'bungeecord.command.send', module: 'modules.yml (send.enabled)', subcommands: [] },
  { name: 'server', aliases: [], permission: 'bungeecord.command.server', module: 'modules.yml (server.enabled)', subcommands: [] },
  { name: 'gkick', aliases: [], permission: 'bungeecord.command.kick', module: 'module/cmd-kick', subcommands: [] },
];

const permissions = [
  'flamecord.reload',
  'flamecord.stats',
  'flamecord.whitelist',
  'flamecord.firewall',
  'flamecord.accounts',
  'flamecord.lockdown',
  'flamecord.servermanager',
  'flamecord.settings',
  'flamecord.settings.view',
  'flamecord.settings.edit',
  'flamecord.settings.reload',
  'flamecord.settings.reset',
  'flamecord.settings.file.*',
  'flamecord.settings.file.<filename>',
  'flamecord.bplugins',
  'flamecord.bip',
  'flamecord.bkick',
  'bungeecord.command.end',
  'bungeecord.command.ip',
  'bungeecord.command.perms',
  'bungeecord.command.reload',
  'bungeecord.command.alert',
  'bungeecord.command.alertraw',
  'bungeecord.command.find',
  'bungeecord.command.list',
  'bungeecord.command.send',
  'bungeecord.command.server',
  'bungeecord.command.kick',
];

const manifest = {
  generatedAt: new Date().toISOString(),
  version: versionMatch ? versionMatch[1] : '3.0.0',
  javaTarget,
  javaToolchain: toolchainMatch ? Number(toolchainMatch[1]) : 25,
  gradleVersion: '9.9.2',
  supportedMinecraftVersions: supportedVersions,
  configs: {
    'config.yml': configYmlOptions,
    'flamecord.yml': flamecordOptions,
    'waterfall.yml': waterfallOptions,
    'modules.yml': modulesOptions,
    'messages.yml': messagesOptions,
  },
  commands,
  permissions,
};

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`[sync-flamecord] Wrote ${outFile}`);
console.log(`  Version: ${manifest.version} | Java ${manifest.javaTarget}+ (Toolchain ${manifest.javaToolchain}) | MC ${supportedVersions[0]} - ${supportedVersions[supportedVersions.length - 1]}`);
for (const [cfg, opts] of Object.entries(manifest.configs)) {
  console.log(`  ${cfg}: ${opts.length} options`);
}
console.log(`  Commands: ${commands.length} | Permissions: ${permissions.length}`);
