import React, { useState } from 'react';
import {
  HardDriveDownload,
  Plus,
  Clock,
  RotateCcw,
  Download,
  CheckCircle2,
  Calendar,
  Database,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { BackupItem } from '../types';

interface BackupsTabProps {
  backups: BackupItem[];
  onCreateBackup: () => void;
  onRestoreBackup: (backupId: string) => void;
}

export const BackupsTab: React.FC<BackupsTabProps> = ({
  backups,
  onCreateBackup,
  onRestoreBackup,
}) => {
  const [autoSaveInterval, setAutoSaveInterval] = useState('30');
  const [autoRestartTime, setAutoRestartTime] = useState('04:00');
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const handleRestore = (id: string, name: string) => {
    if (confirm(`Êtes-vous sûr de vouloir restaurer la sauvegarde ${name} ? Le serveur redémarrera automatiquement.`)) {
      setRestoringId(id);
      setTimeout(() => {
        onRestoreBackup(id);
        setRestoringId(null);
      }, 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Backup */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <HardDriveDownload className="w-5 h-5 text-cyan-400" />
            Gestionnaire de Sauvegardes & Tâches Automatisées
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Protéger les données des joueurs et les comptes bancaires avec des backups ZIP réguliers et des redémarrages programmés.
          </p>
        </div>

        <button
          onClick={onCreateBackup}
          className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-cyan-600/20 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Créer une Sauvegarde Maintenant</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Backups List (2/3 width) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              Archives Disponibles ({backups.length})
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Stockage utilisé: ~417 MB
            </span>
          </div>

          <div className="divide-y divide-slate-800/80">
            {backups.map((bak) => (
              <div
                key={bak.id}
                className="p-4 hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono font-bold text-xs text-slate-200">
                      {bak.filename}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                        bak.type === 'AUTOMATIC'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                      }`}
                    >
                      {bak.type === 'AUTOMATIC' ? 'AUTO' : 'MANUEL'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 flex items-center gap-3">
                    <span>Créée le {bak.createdAt}</span>
                    <span>• {bak.sizeMB} MB</span>
                    <span>• {bak.databaseRecordCount} comptes</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRestore(bak.id, bak.filename)}
                    disabled={restoringId === bak.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${restoringId === bak.id ? 'animate-spin' : ''}`} />
                    <span>{restoringId === bak.id ? 'Restauration...' : 'Restaurer'}</span>
                  </button>

                  <a
                    href={`#download-${bak.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      alert(`Téléchargement simulé de l'archive ${bak.filename} (${bak.sizeMB} MB)`);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Télécharger</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Schedule Auto-Task Settings (1/3 width) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-purple-400" />
            Tâches Automatiques
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                Fréquence des Sauvegardes BDD Auto:
              </label>
              <select
                value={autoSaveInterval}
                onChange={(e) => setAutoSaveInterval(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl p-2.5 focus:outline-none focus:border-purple-500 font-mono"
              >
                <option value="15">Toutes les 15 minutes</option>
                <option value="30">Toutes les 30 minutes (Recommandé)</option>
                <option value="60">Toutes les heures</option>
                <option value="360">Toutes les 6 heures</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                Redémarrage Quotidien Programmé:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={autoRestartTime}
                  onChange={(e) => setAutoRestartTime(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-cyan-400 font-mono text-sm rounded-xl p-2.5 focus:outline-none focus:border-cyan-500 flex-1"
                />
                <span className="text-slate-400 text-xs font-semibold">Heure FR</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Un message d'avertissement RP sera diffusé aux joueurs 15 min, 5 min et 1 min avant l'extinction.
              </p>
            </div>

            <div className="p-3 bg-emerald-950/30 border border-emerald-800/40 rounded-xl text-xs text-emerald-300 space-y-1">
              <p className="font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Cloud Backup Sécurisé
              </p>
              <p className="text-[11px] text-emerald-200/80 leading-relaxed">
                Vos sauvegardes sont automatiquement dupliquées sur 3 centres de données NovaHost distants.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
