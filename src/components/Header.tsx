import React, { useState } from 'react';
import {
  Server,
  Activity,
  Copy,
  Check,
  PlusCircle,
  ShieldCheck,
  Wifi,
  ExternalLink,
  ChevronDown,
  LogOut
} from 'lucide-react';
import { ServerStatus, ServerMetrics, AdminUser } from '../types';

interface HeaderProps {
  status: ServerStatus;
  metrics: ServerMetrics;
  serverName: string;
  onOpenProvisioningModal: () => void;
  currentAdmin: AdminUser;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  status,
  metrics,
  serverName,
  onOpenProvisioningModal,
  currentAdmin,
  onLogout,
}) => {
  const [copied, setCopied] = useState(false);
  const connectUrl = 'novalife://connect/10.9.45.180:27015';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(connectUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'ONLINE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            EN LIGNE ({metrics.tickrateFPS.toFixed(0)} FPS)
          </span>
        );
      case 'RESTARTING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
            REDÉMARRAGE...
          </span>
        );
      case 'MAINTENANCE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30">
            MAINTENANCE
          </span>
        );
      case 'OFFLINE':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            HORS LIGNE
          </span>
        );
    }
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-40 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand & Server Switcher */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 p-0.5 shadow-lg shadow-blue-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Server className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base tracking-tight bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                  NOVAHOST
                </h1>
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider">
                  FREE ADMIN
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block truncate max-w-[240px] md:max-w-[360px]">
                {serverName}
              </p>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-800 hidden md:block" />

          {/* Status Badge */}
          <div className="hidden sm:flex items-center gap-3">
            {getStatusBadge()}
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800/60 px-2.5 py-1 rounded-lg border border-slate-700/50">
              <Wifi className="w-3.5 h-3.5 text-slate-400" />
              <span>{metrics.pingMs} ms</span>
            </div>
          </div>
        </div>

        {/* Server Direct Connect Link & Actions */}
        <div className="flex items-center gap-3">
          {/* Direct Join Link Button */}
          <div className="hidden lg:flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg p-1 text-xs">
            <span className="text-slate-400 font-mono pl-2">10.9.45.180:27015</span>
            <button
              onClick={handleCopyLink}
              title="Copier le lien de connexion directe Nova Life"
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-md transition-colors font-medium cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-semibold">Copié !</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Rejoindre</span>
                </>
              )}
            </button>
          </div>

          {/* Free Admin Plan Badge */}
          <div className="hidden xl:flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 px-2.5 py-1.5 rounded-lg">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Offre Admin Illimitée • 16GB NVMe</span>
          </div>

          {/* Connected Staff Badge */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-cyan-300 bg-cyan-950/40 border border-cyan-800/50 px-2.5 py-1.5 rounded-lg">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold">{currentAdmin.name}</span>
            <span className="text-cyan-500/70 font-mono text-[10px]">({currentAdmin.role})</span>
          </div>

          {/* Logout */}
          <button
            onClick={onLogout}
            title="Se déconnecter"
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 px-2.5 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden lg:inline">Déconnexion</span>
          </button>

          {/* Create Server Modal trigger */}
          <button
            onClick={onOpenProvisioningModal}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-medium text-xs px-3.5 py-2 rounded-lg shadow-md shadow-blue-600/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Créer un Serveur Gratuit</span>
            <span className="sm:hidden">Nouveau</span>
          </button>
        </div>
      </div>
    </header>
  );
};
