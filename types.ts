export type ServerStatus = 'ONLINE' | 'OFFLINE' | 'RESTARTING' | 'MAINTENANCE';

export interface ServerMetrics {
  cpuUsage: number; // percentage
  ramUsageGB: number; // GB
  ramTotalGB: number; // GB
  diskUsageGB: number; // GB
  diskTotalGB: number; // GB
  tickrateFPS: number; // target 60
  playersOnline: number;
  maxPlayers: number;
  uptimeSeconds: number;
  pingMs: number;
}

export interface Player {
  id: string;
  steamId: string;
  name: string;
  job: string; // e.g., 'Police Nationale', 'SAMU 75', 'Civil', 'Gangster', 'Chauffeur Taxi', 'Maire'
  jobCategory: 'POLICE' | 'EMS' | 'CIVIL' | 'GANG' | 'BUSINESS' | 'ADMIN';
  cash: number;
  bank: number;
  health: number; // 0-100
  ping: number;
  playtimeHours: number;
  joinTime: string;
  ip: string;
  isWhitelisted: boolean;
  inventory: Array<{ item: string; qty: number; icon?: string }>;
}

export interface BanEntry {
  id: string;
  steamId: string;
  playerName: string;
  reason: string;
  bannedBy: string;
  bannedAt: string;
  expiresAt: string; // 'PERMANENT' or timestamp
  proofUrl?: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  type: 'INFO' | 'WARN' | 'ERROR' | 'CHAT' | 'ADMIN' | 'KILLFEED' | 'RCON';
  message: string;
  source?: string;
}

export interface ModItem {
  id: string;
  name: string;
  category: 'SCRIPTS' | 'VEHICLES' | 'ECONOMY' | 'HUD' | 'MAPPING' | 'JOBS';
  description: string;
  version: string;
  author: string;
  installed: boolean;
  enabled: boolean;
  sizeMB: number;
  downloads: number;
  rating: number;
  configurable: boolean;
  configJson?: string;
}

export interface ServerConfig {
  serverName: string;
  serverDescription: string;
  maxPlayers: number;
  serverPassword: string;
  rconPassword: string;
  startingMoneyCash: number;
  startingMoneyBank: number;
  dayDurationMinutes: number;
  nightDurationMinutes: number;
  taxRatePercent: number;
  policeSalary: number;
  emsSalary: number;
  civilianMinWage: number;
  pvpMode: 'ENABLED' | 'SAFE_ZONES_ONLY' | 'DISABLED';
  weatherSync: boolean;
  voiceDistanceMeters: number;
  whitelistEnabled: boolean;
  autoSaveIntervalMinutes: number;
  autoRestartTime: string;
}

export interface BackupItem {
  id: string;
  filename: string;
  createdAt: string;
  sizeMB: number;
  type: 'AUTOMATIC' | 'MANUAL';
  databaseRecordCount: number;
}

export interface AdminUser {
  id: string;
  name: string;
  username?: string;
  password?: string;
  role: 'FONDATEUR' | 'SUPER_ADMIN' | 'ADMIN' | 'MODERATEUR' | 'STAFF';
  steamId: string;
  lastLogin: string;
  permissions: {
    canUseConsole: boolean;
    canGiveMoney: boolean;
    canManageMods: boolean;
    canEditConfig: boolean;
    canBanPlayers: boolean;
    canWipeServer: boolean;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'USER' | 'AI';
  text: string;
  timestamp: string;
}
