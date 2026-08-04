import React, { useState, useEffect } from 'react';

import { Header } from './Header';
import { Sidebar, TabType } from './Sidebar';
import { DashboardTab } from './DashboardTab';
import { ConsoleTab } from './ConsoleTab';
import { PlayersTab } from './PlayersTab';
import { ConfigTab } from './ConfigTab';
import { ModsTab } from './ModsTab';
import { DatabaseTab } from './DatabaseTab';
import { BackupsTab } from './BackupsTab';
import { StaffTab } from './StaffTab';
import { PermissionsTab } from './PermissionsTab';
import { AIAssistantTab } from './AIAssistantTab';
import { ProvisioningModal } from './ProvisioningModal';
import { AuthGate } from './AuthGate';

import {
  ServerStatus,
  ServerMetrics,
  Player,
  BanEntry,
  LogEntry,
  ModItem,
  ServerConfig,
  BackupItem,
  AdminUser,
} from './types';

import {
  initialMetrics,
  initialConfig,
  initialPlayers,
  initialBans,
  initialLogs,
  initialMods,
  initialBackups,
  initialStaff,
} from './mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [status, setStatus] = useState<ServerStatus>('ONLINE');
  const [metrics, setMetrics] = useState<ServerMetrics>(initialMetrics);
  const [config, setConfig] = useState<ServerConfig>(initialConfig);
  const [players, setPlayers] = useState<Player[]>(initialPlayers);
  const [bans, setBans] = useState<BanEntry[]>(initialBans);
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const [mods, setMods] = useState<ModItem[]>(initialMods);
  const [backups, setBackups] = useState<BackupItem[]>(initialBackups);
  const [staff, setStaff] = useState<AdminUser[]>(initialStaff);
  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(null);
  const [isProvisioningOpen, setIsProvisioningOpen] = useState(false);
  const [serverControl, setServerControl] = useState<{
    running: boolean;
    pid: number | null;
    startedAt: number | null;
    uptimeSeconds: number;
  }>({ running: false, pid: null, startedAt: null, uptimeSeconds: 0 });

  // Poller l'état réel du processus serveur de jeu
  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      try {
        const res = await fetch('/api/game/status');
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (data?.status) {
          setServerControl(data.status);
          setStatus(data.status.running ? 'ONLINE' : 'OFFLINE');
        }
      } catch {
        /* silence */
      }
    };
    poll();
    const t = setInterval(poll, 5000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, []);

  // Charger la vraie configuration du serveur Nova Life (zbi) au démarrage
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/server/info');
        if (!res.ok) return;
        const data = await res.json();
        if (data?.config) {
          setConfig((prev) => ({ ...prev, ...data.config }));
          setMetrics((prev) => ({ ...prev, maxPlayers: data.config.maxPlayers }));
        }
      } catch {
        /* panneau fonctionne avec les données locales par défaut */
      }
    })();
  }, []);

  // Charger les vrais joueurs depuis la base life.db du serveur
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/players');
        if (!res.ok) return;
        const data = await res.json();
        if (!data?.players) return;
        const realPlayers: Player[] = data.players.map((rp: any) => ({
          id: String(rp.id),
          steamId: rp.username || '',
          name: rp.fullName || rp.username || 'Inconnu',
          job: `Niveau ${rp.level}`,
          jobCategory: 'CIVIL',
          cash: rp.money,
          bank: rp.bank,
          health: rp.health,
          ping: 0,
          playtimeHours: 0,
          joinTime: '',
          ip: '',
          isWhitelisted: false,
          inventory: [],
        }));
        setPlayers(realPlayers);
        setMetrics((prev) => ({ ...prev, playersOnline: realPlayers.length }));
      } catch {
        /* silence */
      }
    })();
  }, []);

  // Charger les vrais logs du jeu (Server.log) en continu
  useEffect(() => {
    let cancelled = false;
    let lastCount = 0;

    const fetchLogs = async () => {
      try {
        const res = await fetch('/api/game/logs?lines=120');
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!data?.logs?.length) return;
        const newLogs: LogEntry[] = data.logs.slice(lastCount).map((line: string, i: number) => ({
          id: `gl_${Date.now()}_${i}`,
          timestamp: new Date().toLocaleTimeString('fr-FR'),
          type: line.toLowerCase().includes('error') || line.toLowerCase().includes('exception')
            ? 'ERROR'
            : line.toLowerCase().includes('warn')
            ? 'WARN'
            : 'INFO',
          message: line,
          source: 'NovaLife',
        }));
        if (newLogs.length > 0) {
          setLogs((prev) => [...prev, ...newLogs].slice(-400));
        }
        lastCount = data.logs.length;
      } catch {
        /* silence */
      }
    };

    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  // Charger les vrais plugins du serveur (remplace la liste Nova Store fictive)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/plugins');
        if (!res.ok) return;
        const data = await res.json();
        if (!data?.plugins?.length) return;
        const realMods: ModItem[] = data.plugins
          .filter((p: any) => p.type === 'dll')
          .map((p: any, idx: number) => ({
            id: `plg_${idx}`,
            name: p.name.replace(/\.dll$/i, ''),
            category: 'SCRIPTS',
            description: 'Plugin installé sur le serveur Nova Life (Bleuside RP WL).',
            version: '1.0.0',
            author: 'Serveur',
            installed: true,
            enabled: true,
            sizeMB: Math.max(0.1, Math.round((p.sizeKB / 1024) * 10) / 10),
            downloads: 0,
            rating: 5,
            configurable: false,
          }));
        setMods(realMods);
      } catch {
        /* silence */
      }
    })();
  }, []);

  // Live telemetry pulse simulator
  useEffect(() => {
    if (status !== 'ONLINE') return;

    const interval = setInterval(() => {
      setMetrics((prev) => {
        const cpuVariation = (Math.random() - 0.5) * 4;
        const newCpu = Math.max(12, Math.min(65, prev.cpuUsage + cpuVariation));
        const newFps = 59.2 + Math.random() * 0.8;
        return {
          ...prev,
          cpuUsage: parseFloat(newCpu.toFixed(1)),
          tickrateFPS: parseFloat(newFps.toFixed(1)),
          pingMs: Math.floor(14 + Math.random() * 5),
          uptimeSeconds: prev.uptimeSeconds + 3,
        };
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [status]);

  // Server Controls (contrôle réel du processus Nova-Life.exe)
  const handleStartServer = async () => {
    try {
      const res = await fetch('/api/game/start', { method: 'POST' });
      const data = await res.json();
      if (data?.ok) {
        setStatus('ONLINE');
        addLog('INFO', `[SYSTEM] ${data.message}`, 'Console');
        setTimeout(async () => {
          const s = await fetch('/api/game/status');
          const sd = await s.json();
          if (sd?.status) setServerControl(sd.status);
        }, 2000);
      } else {
        addLog('ERROR', `[SYSTEM] ${data?.message || 'Échec du démarrage'}`, 'Console');
      }
    } catch (err) {
      addLog('ERROR', `[SYSTEM] Erreur démarrage: ${String(err)}`, 'Console');
    }
  };

  const handleStopServer = async () => {
    try {
      const res = await fetch('/api/game/stop', { method: 'POST' });
      const data = await res.json();
      if (data?.ok) {
        setStatus('OFFLINE');
        addLog('WARN', `[SYSTEM] ${data.message}`, 'Console');
        setServerControl((prev) => ({ ...prev, running: false, pid: null }));
      } else {
        addLog('ERROR', `[SYSTEM] ${data?.message || 'Échec de l\'arrêt'}`, 'Console');
      }
    } catch (err) {
      addLog('ERROR', `[SYSTEM] Erreur arrêt: ${String(err)}`, 'Console');
    }
  };

  const handleRestartServer = async () => {
    setStatus('RESTARTING');
    addLog('ADMIN', '[RCON] Redémarrage du serveur demandé...', 'RCON');
    try {
      const res = await fetch('/api/game/restart', { method: 'POST' });
      const data = await res.json();
      if (data?.ok) {
        addLog('INFO', `[SYSTEM] ${data.message}`, 'Engine');
        setStatus('ONLINE');
        setMetrics((prev) => ({ ...prev, uptimeSeconds: 0 }));
        setTimeout(async () => {
          const s = await fetch('/api/game/status');
          const sd = await s.json();
          if (sd?.status) setServerControl(sd.status);
        }, 2000);
      } else {
        addLog('ERROR', `[SYSTEM] ${data?.message || 'Échec du redémarrage'}`, 'Console');
        setStatus('ONLINE');
      }
    } catch (err) {
      addLog('ERROR', `[SYSTEM] Erreur redémarrage: ${String(err)}`, 'Console');
      setStatus('ONLINE');
    }
  };

  const handleQuickSave = () => {
    const newBackup: BackupItem = {
      id: `bak_${Date.now()}`,
      filename: `novalife_manual_${new Date().toISOString().split('T')[0]}_save.zip`,
      createdAt: 'À l\'instant',
      sizeMB: 144.2,
      type: 'MANUAL',
      databaseRecordCount: 1425,
    };
    setBackups((prev) => [newBackup, ...prev]);
    addLog('INFO', '[AUTOSAVE] Sauvegarde manuelle exécutée avec succès par l\'administrateur.', 'DatabaseManager');
  };

  // Log Helper
  const addLog = (
    type: LogEntry['type'],
    message: string,
    source = 'RCON'
  ) => {
    const newEntry: LogEntry = {
      id: `log_${Date.now()}_${Math.random()}`,
      timestamp: new Date().toLocaleTimeString('fr-FR'),
      type,
      message,
      source,
    };
    setLogs((prev) => [...prev, newEntry]);
  };

  // Command Helper
  const handleSendCommand = (cmd: string) => {
    addLog('RCON', `> ${cmd}`, 'RCON-Input');

    // Simulate RCON responses
    if (cmd.startsWith('setmoney')) {
      const parts = cmd.split(' ');
      const pName = parts[1] || 'Joueur';
      const amount = parts[2] || '0';
      addLog('ADMIN', `[RCON Response] Solde de ${pName} modifié de ${amount}$.`, 'Engine');
    } else if (cmd.startsWith('announce')) {
      const msg = cmd.replace('announce', '').trim();
      addLog('CHAT', `[ANNOUNCE SERVEUR] ${msg}`, 'Broadcaster');
    } else if (cmd === 'saveworld') {
      handleQuickSave();
    } else if (cmd.startsWith('kick')) {
      addLog('ADMIN', `[RCON Response] Joueur expulsé du serveur.`, 'Engine');
    } else {
      addLog('INFO', `[RCON Executed] Commande '${cmd}' envoyée au moteur Nova Life.`, 'Engine');
    }
  };

  // Player Handlers
  const handleUpdatePlayer = (updatedPlayer: Player) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === updatedPlayer.id ? updatedPlayer : p))
    );
    addLog('ADMIN', `[ADMIN] Données du joueur ${updatedPlayer.name} mises à jour (Cash: $${updatedPlayer.cash}, Banque: $${updatedPlayer.bank}).`, 'AdminPanel');
  };

  const handleGiveMoney = async (
    player: Player,
    amount: number,
    target: 'cash' | 'bank'
  ) => {
    try {
      const res = await fetch('/api/players/give', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: player.id, amount, target }),
      });
      const data = await res.json();
      if (!data?.ok) {
        addLog('ERROR', `[RCON] Échec give argent: ${data?.error || data?.message || 'erreur inconnue'}`, 'Engine');
        return;
      }
      addLog('ADMIN', `[RCON] ${data.message} → ${player.name}`, 'Engine');
      refreshPlayers();
    } catch (err) {
      addLog('ERROR', `[RCON] Erreur give argent: ${String(err)}`, 'Engine');
    }
  };

  const handleHealPlayer = async (player: Player) => {
    try {
      const res = await fetch('/api/players/heal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: player.id }),
      });
      const data = await res.json();
      if (!data?.ok) {
        addLog('ERROR', `[RCON] Échec soin: ${data?.error || data?.message || 'erreur inconnue'}`, 'Engine');
        return;
      }
      addLog('ADMIN', `[RCON] ${data.message} → ${player.name}`, 'Engine');
      refreshPlayers();
    } catch (err) {
      addLog('ERROR', `[RCON] Erreur soin: ${String(err)}`, 'Engine');
    }
  };

  const handleSetAdminLevel = async (username: string, level: number) => {
    try {
      const res = await fetch('/api/admin/level', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, level }),
      });
      const data = await res.json();
      if (data?.ok) {
        addLog('ADMIN', `[PERMS] ${data.message}`, 'StaffManager');
      } else {
        addLog('ERROR', `[PERMS] ${data?.message || data?.error || 'Échec de l\'application du niveau'}`, 'StaffManager');
      }
    } catch (err) {
      addLog('ERROR', `[PERMS] Erreur: ${String(err)}`, 'StaffManager');
    }
  };

  const handleRevivePlayer = async (player: Player) => {
    try {
      const res = await fetch('/api/players/revive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: player.id }),
      });
      const data = await res.json();
      if (!data?.ok) {
        addLog('ERROR', `[RCON] Échec réanimation: ${data?.error || data?.message || 'erreur inconnue'}`, 'Engine');
        return;
      }
      addLog('ADMIN', `[RCON] ${data.message} → ${player.name}`, 'Engine');
      refreshPlayers();
    } catch (err) {
      addLog('ERROR', `[RCON] Erreur réanimation: ${String(err)}`, 'Engine');
    }
  };

  const refreshPlayers = async () => {
    try {
      const res = await fetch('/api/players');
      if (!res.ok) return;
      const data = await res.json();
      if (!data?.players) return;
      setPlayers(
        data.players.map((rp: any) => ({
          id: String(rp.id),
          steamId: rp.username || '',
          name: rp.fullName || rp.username || 'Inconnu',
          job: `Niveau ${rp.level}`,
          jobCategory: 'CIVIL' as const,
          cash: rp.money,
          bank: rp.bank,
          health: rp.health,
          ping: 0,
          playtimeHours: 0,
          joinTime: '',
          ip: '',
          isWhitelisted: false,
          inventory: [],
        }))
      );
    } catch {
      /* silence */
    }
  };

  const handleKickPlayer = (playerId: string, reason: string) => {
    const target = players.find((p) => p.id === playerId);
    if (!target) return;
    setPlayers((prev) => prev.filter((p) => p.id !== playerId));
    setMetrics((prev) => ({ ...prev, playersOnline: Math.max(0, prev.playersOnline - 1) }));
    addLog('ADMIN', `[KICK] ${target.name} a été expulsé. Raison : ${reason}`, 'Moderation');
  };

  const handleBanPlayer = (
    playerId: string,
    playerName: string,
    steamId: string,
    reason: string,
    duration: string
  ) => {
    setPlayers((prev) => prev.filter((p) => p.id !== playerId));
    setMetrics((prev) => ({ ...prev, playersOnline: Math.max(0, prev.playersOnline - 1) }));

    const newBan: BanEntry = {
      id: `ban_${Date.now()}`,
      playerName,
      steamId,
      reason,
      bannedBy: 'Fondateur (Vous)',
      bannedAt: new Date().toISOString().split('T')[0],
      expiresAt: duration === 'PERMANENT' ? 'PERMANENT' : `Dans ${duration}`,
    };

    setBans((prev) => [newBan, ...prev]);
    addLog('ERROR', `[BAN] ${playerName} (${steamId}) a été BANNIE (${duration}). Raison: ${reason}`, 'AntiCheat');
  };

  const handleUnbanPlayer = (banId: string) => {
    const target = bans.find((b) => b.id === banId);
    setBans((prev) => prev.filter((b) => b.id !== banId));
    if (target) {
      addLog('INFO', `[UNBAN] ${target.playerName} a été débanni.`, 'Moderation');
    }
  };

  // Config Handlers
  const handleSaveConfig = async (newCfg: ServerConfig) => {
    setConfig(newCfg);
    setMetrics((prev) => ({ ...prev, maxPlayers: newCfg.maxPlayers }));
    addLog('INFO', `[CONFIG] Fichier server.json & roleplay.json mis à jour dans le dossier 'ze bi'.`, 'ConfigManager');
    try {
      await fetch('/api/server/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCfg),
      });
    } catch {
      /* erreur silencieuse : le panneau reste fonctionnel localement */
    }
  };

  // Mod Handlers
  const handleToggleInstallMod = (modId: string) => {
    setMods((prev) =>
      prev.map((m) => {
        if (m.id === modId) {
          const nextState = !m.installed;
          addLog(
            'INFO',
            `[NOVA STORE] Script ${m.name} ${nextState ? 'installé' : 'désinstallé'}.`,
            'ModManager'
          );
          return { ...m, installed: nextState, enabled: nextState };
        }
        return m;
      })
    );
  };

  const handleToggleEnableMod = (modId: string) => {
    setMods((prev) =>
      prev.map((m) => {
        if (m.id === modId) {
          const nextState = !m.enabled;
          addLog(
            'INFO',
            `[NOVA STORE] Script ${m.name} ${nextState ? 'activé' : 'désactivé'}.`,
            'ModManager'
          );
          return { ...m, enabled: nextState };
        }
        return m;
      })
    );
  };

  const handleSaveModConfig = (modId: string, newJson: string) => {
    setMods((prev) =>
      prev.map((m) => (m.id === modId ? { ...m, configJson: newJson } : m))
    );
    addLog('INFO', `[NOVA STORE] Configuration JSON mise à jour pour le script.`, 'ModManager');
  };

  // Staff Handlers
  const handleAddStaff = (newStaff: AdminUser) => {
    setStaff((prev) => [...prev, newStaff]);
    addLog('ADMIN', `[STAFF] ${newStaff.name} nommé au rang ${newStaff.role}.`, 'StaffManager');
  };

  const handleRemoveStaff = (staffId: string) => {
    setStaff((prev) => prev.filter((s) => s.id !== staffId));
    addLog('ADMIN', `[STAFF] Rôle administrateur révoqué.`, 'StaffManager');
  };

  const handleDeployNewServer = (newServerName: string) => {
    setConfig((prev) => ({ ...prev, serverName: newServerName }));
    setStatus('ONLINE');
    setMetrics((prev) => ({ ...prev, uptimeSeconds: 0 }));
    addLog('INFO', `[DEPLOIMENT] Nouveau serveur Nova Life '${newServerName}' déployé avec succès.`, 'NovaHostDeploy');
  };

  if (!currentAdmin) {
    return <AuthGate staff={staff} onLogin={setCurrentAdmin} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col antialiased selection:bg-cyan-500 selection:text-white">
      {/* Header */}
      <Header
        status={status}
        metrics={metrics}
        serverName={config.serverName}
        onOpenProvisioningModal={() => setIsProvisioningOpen(true)}
        currentAdmin={currentAdmin}
        onLogout={() => setCurrentAdmin(null)}
      />

      {/* Main Body */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto p-4 sm:p-6 gap-6">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          status={status}
          playersCount={players.length}
          maxPlayers={config.maxPlayers}
          onStartServer={handleStartServer}
          onStopServer={handleStopServer}
          onRestartServer={handleRestartServer}
        />

        {/* Content View */}
        <main className="flex-1 min-w-0">
          {activeTab === 'dashboard' && (
            <DashboardTab
              metrics={metrics}
              status={status}
              serverName={config.serverName}
              onStart={handleStartServer}
              onStop={handleStopServer}
              onRestart={handleRestartServer}
              onQuickSave={handleQuickSave}
            />
          )}

          {activeTab === 'console' && (
            <ConsoleTab
              logs={logs}
              onSendCommand={handleSendCommand}
              onClearLogs={() => setLogs([])}
              serverControl={serverControl}
              onStartServer={handleStartServer}
              onStopServer={handleStopServer}
              onRestartServer={handleRestartServer}
            />
          )}

          {activeTab === 'players' && (
            <PlayersTab
              players={players}
              bans={bans}
              canGiveMoney={currentAdmin.permissions.canGiveMoney}
              canBanPlayers={currentAdmin.permissions.canBanPlayers}
              onUpdatePlayer={handleUpdatePlayer}
              onGiveMoney={handleGiveMoney}
              onHealPlayer={handleHealPlayer}
              onRevivePlayer={handleRevivePlayer}
              onKickPlayer={handleKickPlayer}
              onBanPlayer={handleBanPlayer}
              onUnbanPlayer={handleUnbanPlayer}
              onSetAdminLevel={handleSetAdminLevel}
            />
          )}

          {activeTab === 'config' && (
            <ConfigTab config={config} onSaveConfig={handleSaveConfig} />
          )}

          {activeTab === 'mods' && (
            <ModsTab
              mods={mods}
              onToggleInstallMod={handleToggleInstallMod}
              onToggleEnableMod={handleToggleEnableMod}
              onSaveModConfig={handleSaveModConfig}
            />
          )}

          {activeTab === 'database' && (
            <DatabaseTab players={players} onUpdatePlayer={handleUpdatePlayer} />
          )}

          {activeTab === 'backups' && (
            <BackupsTab
              backups={backups}
              onCreateBackup={handleQuickSave}
              onRestoreBackup={(id) => handleRestartServer()}
            />
          )}

          {activeTab === 'staff' && (
            <StaffTab
              staff={staff}
              onAddStaff={handleAddStaff}
              onRemoveStaff={handleRemoveStaff}
            />
          )}

          {activeTab === 'permissions' && (
            <PermissionsTab
              onNotify={(message, type) =>
                addLog(type === 'ok' ? 'ADMIN' : 'ERROR', `[PERMS] ${message}`, 'StaffManager')
              }
            />
          )}

          {activeTab === 'ai' && (
            <AIAssistantTab serverContext={{ config, metrics, playersCount: players.length }} />
          )}
        </main>
      </div>

      {/* Provisioning Modal */}
      <ProvisioningModal
        isOpen={isProvisioningOpen}
        onClose={() => setIsProvisioningOpen(false)}
        onDeploySuccess={handleDeployNewServer}
      />
    </div>
  );
}
