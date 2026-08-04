import React from 'react';
import {
  LayoutDashboard,
  Terminal,
  Users,
  SlidersHorizontal,
  Package,
  Database,
  HardDriveDownload,
  Shield,
  Bot,
  Play,
  Square,
  RotateCw,
  Sparkles,
  KeyRound
} from 'lucide-react';
import { ServerStatus } from '../types';

export type TabType =
  | 'dashboard'
  | 'console'
  | 'players'
  | 'config'
  | 'mods'
  | 'database'
  | 'backups'
  | 'staff'
  | 'permissions'
  | 'ai';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  status: ServerStatus;
  playersCount: number;
  maxPlayers: number;
  onStartServer: () => void;
  onStopServer: () => void;
  onRestartServer: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  status,
  playersCount,
  maxPlayers,
  onStartServer,
  onStopServer,
  onRestartServer,
}) => {
  const menuItems = [
    {
      id: 'dashboard' as TabType,
      label: 'Aperçu & Télémétrie',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'console' as TabType,
      label: 'Console RCON & Logs',
      icon: Terminal,
      badge: status === 'ONLINE' ? 'LIVE' : null,
      badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    },
    {
      id: 'players' as TabType,
      label: 'Joueurs & Sanctions',
      icon: Users,
      badge: `${playersCount}/${maxPlayers}`,
      badgeColor: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    },
    {
      id: 'config' as TabType,
      label: 'Configuration .INI',
      icon: SlidersHorizontal,
      badge: null,
    },
    {
      id: 'mods' as TabType,
      label: 'Nova Store (Mods)',
      icon: Package,
      badge: '4 Actifs',
      badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    },
    {
      id: 'database' as TabType,
      label: 'Base de Données',
      icon: Database,
      badge: null,
    },
    {
      id: 'backups' as TabType,
      label: 'Sauvegardes & Auto',
      icon: HardDriveDownload,
      badge: null,
    },
    {
      id: 'staff' as TabType,
      label: 'Équipe & Perms',
      icon: Shield,
      badge: '3 Staffs',
      badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    },
    {
      id: 'permissions' as TabType,
      label: 'Permissions Admin',
      icon: KeyRound,
      badge: null,
    },
    {
      id: 'ai' as TabType,
      label: 'Assistant NovaBot IA',
      icon: Bot,
      badge: 'IA 3.6',
      badgeColor: 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border-cyan-500/30',
      highlight: true,
    },
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
      <div className="p-3 space-y-1">
        <div className="px-3 py-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Panneau de Contrôle
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 font-semibold'
                    : item.highlight
                    ? 'text-cyan-300 hover:bg-slate-800/80 bg-slate-950/40 border border-cyan-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive
                        ? 'text-white'
                        : item.highlight
                        ? 'text-cyan-400 animate-pulse'
                        : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`px-2 py-0.5 text-[10px] rounded-md font-mono border ${
                      isActive
                        ? 'bg-white/20 text-white border-transparent'
                        : item.badgeColor || 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Quick Control Console */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/60 m-2 rounded-xl">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
            Contrôle Serveur
          </span>
          <span className="text-[10px] text-slate-400 font-mono">Port 27015</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {status === 'OFFLINE' ? (
            <button
              onClick={onStartServer}
              className="col-span-3 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-2 px-3 rounded-lg text-xs font-semibold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>DÉMARRER</span>
            </button>
          ) : (
            <>
              <button
                onClick={onRestartServer}
                disabled={status === 'RESTARTING'}
                title="Redémarrer le serveur Nova Life"
                className="flex items-center justify-center gap-1 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 py-2 rounded-lg text-[11px] font-semibold transition-all disabled:opacity-50 cursor-pointer"
              >
                <RotateCw className={`w-3.5 h-3.5 ${status === 'RESTARTING' ? 'animate-spin' : ''}`} />
                <span>RELANCER</span>
              </button>

              <button
                onClick={onStopServer}
                title="Arrêter le serveur"
                className="col-span-2 flex items-center justify-center gap-1 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 py-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>ARRÊTER</span>
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
};
