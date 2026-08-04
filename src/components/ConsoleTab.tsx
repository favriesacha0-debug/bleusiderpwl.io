import React, { useState, useEffect, useRef } from 'react';
import {
  Terminal as TerminalIcon,
  Send,
  Trash2,
  Pause,
  Play,
  Filter,
  Search,
  Sparkles,
  ChevronRight,
  Info,
  AlertTriangle,
  XCircle,
  MessageSquare,
  Shield,
  Zap,
  Power,
  RotateCcw,
  Square,
  Server
} from 'lucide-react';
import { LogEntry } from '../types';

interface ServerControlState {
  running: boolean;
  pid: number | null;
  startedAt: number | null;
  uptimeSeconds: number;
}

interface ConsoleTabProps {
  logs: LogEntry[];
  onSendCommand: (cmd: string) => void;
  onClearLogs: () => void;
  serverControl?: ServerControlState;
  onStartServer?: () => void;
  onStopServer?: () => void;
  onRestartServer?: () => void;
}

export const ConsoleTab: React.FC<ConsoleTabProps> = ({
  logs,
  onSendCommand,
  onClearLogs,
  serverControl,
  onStartServer,
  onStopServer,
  onRestartServer,
}) => {
  const [inputCommand, setInputCommand] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const uptimeText = serverControl?.running && serverControl.startedAt
    ? formatUptime(Math.floor((now - serverControl.startedAt) / 1000))
    : '—';

  // Quick Command suggestions for Nova Life RCON
  const quickCmds = [
    { cmd: 'setmoney Alexandre_Dubois 50000', label: '💰 Give Argent' },
    { cmd: 'announce Redémarrage serveur dans 5 minutes !', label: '📢 Annonce RP' },
    { cmd: 'saveworld', label: '💾 Sauvegarder BDD' },
    { cmd: 'kick Lucas_Gamer99 HRP Vocal', label: '👢 Kick Joueur' },
    { cmd: 'weather clear', label: '☀️ Beau Temps' },
    { cmd: 'setjob Moussa_Brahimi SAMU', label: '🚑 Changer Métier' },
  ];

  useEffect(() => {
    if (autoScroll) {
      terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCommand.trim()) return;
    onSendCommand(inputCommand.trim());
    setInputCommand('');
  };

  const filteredLogs = logs.filter((log) => {
    const matchesFilter = filterType === 'ALL' || log.type === filterType;
    const matchesSearch =
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.source?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  function formatUptime(secs: number): string {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  const getLogStyle = (type: LogEntry['type']) => {    switch (type) {
      case 'INFO':
        return 'text-emerald-400 border-l-2 border-emerald-500 pl-2 bg-emerald-500/5';
      case 'WARN':
        return 'text-amber-300 border-l-2 border-amber-500 pl-2 bg-amber-500/5';
      case 'ERROR':
        return 'text-rose-400 border-l-2 border-rose-500 pl-2 bg-rose-500/5 font-semibold';
      case 'CHAT':
        return 'text-cyan-300 border-l-2 border-cyan-500 pl-2 bg-cyan-500/5';
      case 'ADMIN':
        return 'text-purple-300 border-l-2 border-purple-500 pl-2 bg-purple-500/5';
      case 'KILLFEED':
        return 'text-pink-400 border-l-2 border-pink-500 pl-2 bg-pink-500/5';
      case 'RCON':
        return 'text-yellow-400 font-bold border-l-2 border-yellow-400 pl-2 bg-yellow-500/10';
      default:
        return 'text-slate-300';
    }
  };

  return (
    <div className="space-y-4">
      {/* Serveur Process Control */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${serverControl?.running ? 'bg-emerald-600/20 text-emerald-400' : 'bg-rose-600/20 text-rose-400'}`}>
            <Server className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100">Serveur Nova Life</h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${serverControl?.running ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/40' : 'bg-rose-600/20 text-rose-400 border-rose-500/40'}`}>
                {serverControl?.running ? 'EN LIGNE' : 'ARRÊTÉ'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {serverControl?.running ? (
                <>PID {serverControl.pid} • Uptime {uptimeText}</>
              ) : (
                <>Le serveur de jeu est arrêté.</>
              )}
            </p>
          </div>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-2">
          <button
            onClick={onStartServer}
            disabled={serverControl?.running}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4" />
            Démarrer
          </button>
          <button
            onClick={onStopServer}
            disabled={!serverControl?.running}
            className="flex items-center gap-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            <Square className="w-4 h-4" />
            Arrêter
          </button>
          <button
            onClick={onRestartServer}
            className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Redémarrer
          </button>
        </div>
      </div>

      {/* Top Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-bold text-slate-100">
            Console RCON & Logs Système Nova Life
          </h2>
          <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
            {filteredLogs.length} lignes
          </span>
        </div>

        {/* Filter Chips & Search */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Filtrer les logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg pl-8 pr-3 py-1.5 focus:outline-none focus:border-blue-500 w-40 sm:w-56"
            />
          </div>

          {/* Type filter dropdown */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">Tous les types</option>
            <option value="INFO">INFO System</option>
            <option value="CHAT">Chat RP</option>
            <option value="ADMIN">Actions Admin</option>
            <option value="KILLFEED">Killfeed</option>
            <option value="WARN">Alertes Anti-Cheat</option>
            <option value="ERROR">Erreurs</option>
          </select>

          {/* Action buttons */}
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border cursor-pointer ${
              autoScroll
                ? 'bg-blue-600/20 text-blue-400 border-blue-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
            title="Auto-scroll"
          >
            {autoScroll ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Auto-scroll</span>
          </button>

          <button
            onClick={onClearLogs}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1.5 rounded-lg border border-slate-700 cursor-pointer"
            title="Effacer la console"
          >
            <Trash2 className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Terminal Display Container */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs shadow-2xl h-[460px] overflow-y-auto space-y-2 select-text">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2">
            <Info className="w-8 h-8 opacity-40" />
            <p>Aucun log correspondant au filtre sélectionné.</p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className={`py-1 px-2 rounded font-mono leading-relaxed transition-colors flex items-start gap-2 ${getLogStyle(
                log.type
              )}`}
            >
              <span className="text-slate-500 shrink-0 text-[11px]">
                [{log.timestamp}]
              </span>
              {log.source && (
                <span className="text-slate-400 font-bold shrink-0 text-[10px] bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                  {log.source}
                </span>
              )}
              <span className="break-all">{log.message}</span>
            </div>
          ))
        )}
        <div ref={terminalEndRef} />
      </div>

      {/* Quick Suggestions Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap flex items-center gap-1 shrink-0">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          Raccourcis RCON:
        </span>
        {quickCmds.map((q, idx) => (
          <button
            key={idx}
            onClick={() => setInputCommand(q.cmd)}
            className="bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 px-2.5 py-1 rounded-lg text-xs whitespace-nowrap transition-colors cursor-pointer shrink-0"
          >
            {q.label}
          </button>
        ))}
      </div>

      {/* Interactive Command Form */}
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <ChevronRight className="w-4 h-4 text-cyan-400 absolute left-3 top-3" />
          <input
            type="text"
            value={inputCommand}
            onChange={(e) => setInputCommand(e.target.value)}
            placeholder="Saisissez une commande RCON Nova Life (ex: setmoney player 50000, announce, saveworld)..."
            className="w-full bg-slate-900 border border-slate-800 text-slate-100 font-mono text-xs rounded-xl pl-9 pr-4 py-3 focus:outline-none focus:border-cyan-500 shadow-inner"
          />
        </div>

        <button
          type="submit"
          disabled={!inputCommand.trim()}
          className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white px-5 py-3 rounded-xl font-semibold text-xs flex items-center gap-2 shadow-lg shadow-cyan-600/20 transition-all cursor-pointer shrink-0"
        >
          <span>Envoyer</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
