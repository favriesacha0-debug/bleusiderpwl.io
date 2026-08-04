import React from 'react';
import {
  Cpu,
  HardDrive,
  Activity,
  Users,
  Play,
  RotateCw,
  Square,
  ShieldCheck,
  Zap,
  Clock,
  Server,
  Save,
  Download,
  Flame,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { ServerMetrics, ServerStatus } from '../types';

interface DashboardTabProps {
  metrics: ServerMetrics;
  status: ServerStatus;
  serverName: string;
  onStart: () => void;
  onStop: () => void;
  onRestart: () => void;
  onQuickSave: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  metrics,
  status,
  serverName,
  onStart,
  onStop,
  onRestart,
  onQuickSave,
}) => {
  const formatUptime = (totalSeconds: number) => {
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${days}j ${hours}h ${minutes}m`;
  };

  // Simulated 24h activity points
  const playerActivityData = [12, 18, 22, 14, 8, 4, 6, 15, 28, 38, 48, 54, 60, 58, 42, 35, 28];

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                NOVA LIFE ROLEPLAY v1.8.4
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Uptime: {formatUptime(metrics.uptimeSeconds)}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-100 tracking-tight">
              {serverName}
            </h2>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Hébergé sur NovaHost Cloud • 16 Cores Intel Xeon NVMe • Protection Anti-DDoS Arbor Active
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            {status === 'OFFLINE' ? (
              <button
                onClick={onStart}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Démarrer le Serveur
              </button>
            ) : (
              <>
                <button
                  onClick={onRestart}
                  disabled={status === 'RESTARTING'}
                  className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 font-semibold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  <RotateCw className={`w-4 h-4 ${status === 'RESTARTING' ? 'animate-spin' : ''}`} />
                  Redémarrer (Soft)
                </button>

                <button
                  onClick={onQuickSave}
                  className="flex items-center gap-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 font-semibold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4 text-blue-400" />
                  Sauvegarder BDD
                </button>

                <button
                  onClick={onStop}
                  className="flex items-center gap-2 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 font-semibold text-xs px-3.5 py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  <Square className="w-4 h-4 fill-current" />
                  Arrêter
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CPU Usage Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Processeur (vCPU)
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-black text-slate-100 font-mono">
              {metrics.cpuUsage}%
            </span>
            <span className="text-xs text-slate-400">/ 4.0 GHz</span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                metrics.cpuUsage > 80 ? 'bg-rose-500' : 'bg-blue-500'
              }`}
              style={{ width: `${metrics.cpuUsage}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Charge système très faible (Optimisé)</p>
        </div>

        {/* RAM Usage Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Mémoire Vive (RAM)
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <HardDrive className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-black text-slate-100 font-mono">
              {metrics.ramUsageGB.toFixed(1)} GB
            </span>
            <span className="text-xs text-slate-400">/ {metrics.ramTotalGB} GB</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-purple-500 h-full transition-all duration-500"
              style={{ width: `${(metrics.ramUsageGB / metrics.ramTotalGB) * 100}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Dédiée 16GB DDR5 High Speed</p>
        </div>

        {/* Players Online Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Joueurs Connectés
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-black text-slate-100 font-mono">
              {metrics.playersOnline}
            </span>
            <span className="text-xs text-slate-400">/ {metrics.maxPlayers} Slots</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-400 h-full transition-all duration-500"
              style={{ width: `${(metrics.playersOnline / metrics.maxPlayers) * 100}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Pics à 60 joueurs aux heures de pointe</p>
        </div>

        {/* Tickrate FPS Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Fluidité Tickrate
            </span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-black text-emerald-400 font-mono">
              {metrics.tickrateFPS.toFixed(1)}
            </span>
            <span className="text-xs text-slate-400">FPS Target 60</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-cyan-400 h-full" style={{ width: '99%' }} />
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Aucun ralentissement ou perte de tick</p>
        </div>
      </div>

      {/* Graph & Server Spec Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Player Activity Graph (2/3 width) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-200">
                  Affluence des Joueurs sur 24h
                </h3>
                <p className="text-xs text-slate-400">
                  Historique de fréquentation en temps réel
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md">
                +14% cette semaine
              </span>
            </div>

            {/* Simulated Visual Area Graph */}
            <div className="h-44 flex items-end gap-2 pt-6 pb-2 px-2 bg-slate-950/60 rounded-xl border border-slate-800/80">
              {playerActivityData.map((count, index) => {
                const heightPercent = (count / 64) * 100;
                return (
                  <div
                    key={index}
                    className="flex-1 flex flex-col items-center gap-1 group relative h-full justify-end"
                  >
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-slate-800 text-slate-200 text-[10px] px-2 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-20">
                      {count} joueurs
                    </div>
                    <div
                      className="w-full bg-gradient-to-t from-blue-600 to-cyan-400 rounded-t-md transition-all duration-300 group-hover:from-blue-500 group-hover:to-cyan-300"
                      style={{ height: `${heightPercent}%` }}
                    />
                    <span className="text-[9px] text-slate-500 font-mono">
                      {index * 1.5}h
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800/80 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Moyenne: 32 joueurs / heure
            </span>
            <span className="text-slate-500">Auto-refresh toutes les 5s</span>
          </div>
        </div>

        {/* Server Specification Panel (1/3 width) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
            <Server className="w-4 h-4 text-cyan-400" />
            Spécifications de l'Hébergeur
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Offre d'Hébergement:</span>
              <span className="font-semibold text-cyan-400">Nova-Free Admin Pro</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Processeur Dédié:</span>
              <span className="font-semibold text-slate-200">4 vCores 4.2 GHz</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Mémoire Allocable:</span>
              <span className="font-semibold text-slate-200">16 GB DDR5 RAM</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Stockage Disque:</span>
              <span className="font-semibold text-slate-200">100 GB NVMe PCIe 4.0</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Protection Anti-DDoS:</span>
              <span className="font-semibold text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Arbor Game Shield
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Emplacement Data Center:</span>
              <span className="font-semibold text-slate-200">🇫🇷 Paris (Gravelines)</span>
            </div>
          </div>

          <div className="p-3 bg-blue-950/30 border border-blue-800/40 rounded-xl text-xs text-blue-300 space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-cyan-400" />
              Offre Administrateur Offerte
            </p>
            <p className="text-[11px] text-blue-200/80 leading-relaxed">
              Votre serveur Nova Life bénéficie d'une gratuité totale réservée aux fondateurs et administrateurs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
