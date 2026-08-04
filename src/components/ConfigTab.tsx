import React, { useState } from 'react';
import {
  SlidersHorizontal,
  Code,
  FileText,
  Save,
  CheckCircle,
  HelpCircle,
  Shield,
  DollarSign,
  Clock,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { ServerConfig } from '../types';

interface ConfigTabProps {
  config: ServerConfig;
  onSaveConfig: (newConfig: ServerConfig) => void;
}

export const ConfigTab: React.FC<ConfigTabProps> = ({ config, onSaveConfig }) => {
  const [viewMode, setViewMode] = useState<'FORM' | 'RAW'>('FORM');
  const [formData, setFormData] = useState<ServerConfig>(config);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Generate RAW .ini file content from state
  const generateRawIni = (cfg: ServerConfig) => {
    return `; ========================================================
; NOVA LIFE ROLEPLAY SERVER CONFIGURATION FILE (server.ini)
; Host: NovaHost Free Admin Engine v1.8
; ========================================================

[ServerSettings]
ServerName="${cfg.serverName}"
Description="${cfg.serverDescription}"
MaxPlayers=${cfg.maxPlayers}
ServerPassword="${cfg.serverPassword}"
RconPassword="${cfg.rconPassword}"
AutoSaveIntervalMinutes=${cfg.autoSaveIntervalMinutes}
AutoRestartTime="${cfg.autoRestartTime}"

[Economy]
StartingMoneyCash=${cfg.startingMoneyCash}
StartingMoneyBank=${cfg.startingMoneyBank}
TaxRatePercent=${cfg.taxRatePercent}
PoliceSalary=${cfg.policeSalary}
EmsSalary=${cfg.emsSalary}
CivilianMinWage=${cfg.civilianMinWage}

[Gameplay]
DayDurationMinutes=${cfg.dayDurationMinutes}
NightDurationMinutes=${cfg.nightDurationMinutes}
PvpMode="${cfg.pvpMode}"
WeatherSync=${cfg.weatherSync ? 'true' : 'false'}
VoiceDistanceMeters=${cfg.voiceDistanceMeters}
WhitelistEnabled=${cfg.whitelistEnabled ? 'true' : 'false'}
`;
  };

  const [rawContent, setRawContent] = useState(generateRawIni(formData));

  const handleFormChange = (key: keyof ServerConfig, value: any) => {
    const updated = { ...formData, [key]: value };
    setFormData(updated);
    setRawContent(generateRawIni(updated));
  };

  const handleSave = () => {
    onSaveConfig(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Mode Switcher */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-bold text-slate-100">
            Fichier de Configuration Serveur (`server.ini`)
          </h2>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode('FORM')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'FORM'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Mode Formulaire</span>
            </button>
            <button
              onClick={() => setViewMode('RAW')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'RAW'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Mode Code Brut (.INI)</span>
            </button>
          </div>

          <button
            onClick={handleSave}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            {savedSuccess ? (
              <>
                <CheckCircle className="w-4 h-4 text-white" />
                <span>Enregistré !</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Sauvegarder & Appliquer</span>
              </>
            )}
          </button>
        </div>
      </div>

      {viewMode === 'FORM' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* General Server Settings */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              Informations & Connexion
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Nom du Serveur Nova Life:
                </label>
                <input
                  type="text"
                  value={formData.serverName}
                  onChange={(e) => handleFormChange('serverName', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl p-2.5 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Description RP:
                </label>
                <textarea
                  value={formData.serverDescription}
                  onChange={(e) => handleFormChange('serverDescription', e.target.value)}
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl p-2.5 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">
                    Slots Joueurs (Max 128):
                  </label>
                  <input
                    type="number"
                    value={formData.maxPlayers}
                    onChange={(e) => handleFormChange('maxPlayers', parseInt(e.target.value) || 32)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl p-2.5 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">
                    Mot de passe Serveur:
                  </label>
                  <input
                    type="text"
                    placeholder="Aucun (Public)"
                    value={formData.serverPassword}
                    onChange={(e) => handleFormChange('serverPassword', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl p-2.5 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Mot de passe RCON Admin:
                </label>
                <input
                  type="password"
                  value={formData.rconPassword}
                  onChange={(e) => handleFormChange('rconPassword', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl p-2.5 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Economy Settings */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              Paramètres Économiques & Salaires
            </h3>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">
                    Argent Liquide de Départ ($):
                  </label>
                  <input
                    type="number"
                    value={formData.startingMoneyCash}
                    onChange={(e) => handleFormChange('startingMoneyCash', parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 text-emerald-400 font-mono rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">
                    Banque de Départ ($):
                  </label>
                  <input
                    type="number"
                    value={formData.startingMoneyBank}
                    onChange={(e) => handleFormChange('startingMoneyBank', parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 text-cyan-400 font-mono rounded-xl p-2.5 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">
                    Salaire Police ($/h):
                  </label>
                  <input
                    type="number"
                    value={formData.policeSalary}
                    onChange={(e) => handleFormChange('policeSalary', parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-100 font-mono rounded-xl p-2.5 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">
                    Salaire SAMU ($/h):
                  </label>
                  <input
                    type="number"
                    value={formData.emsSalary}
                    onChange={(e) => handleFormChange('emsSalary', parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-100 font-mono rounded-xl p-2.5 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">
                    SMIC Civil ($/h):
                  </label>
                  <input
                    type="number"
                    value={formData.civilianMinWage}
                    onChange={(e) => handleFormChange('civilianMinWage', parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-100 font-mono rounded-xl p-2.5 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">
                    Taux de Taxe Globale (%):
                  </label>
                  <input
                    type="number"
                    value={formData.taxRatePercent}
                    onChange={(e) => handleFormChange('taxRatePercent', parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-100 font-mono rounded-xl p-2.5 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Gameplay & Time Settings */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4 md:col-span-2">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" />
              Gameplay & Durée du Jour/Nuit
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Durée du Jour (Minutes):
                </label>
                <input
                  type="number"
                  value={formData.dayDurationMinutes}
                  onChange={(e) => handleFormChange('dayDurationMinutes', parseInt(e.target.value) || 30)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl p-2.5 focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Durée de la Nuit (Minutes):
                </label>
                <input
                  type="number"
                  value={formData.nightDurationMinutes}
                  onChange={(e) => handleFormChange('nightDurationMinutes', parseInt(e.target.value) || 15)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl p-2.5 focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Mode PVP / Tirs:
                </label>
                <select
                  value={formData.pvpMode}
                  onChange={(e) => handleFormChange('pvpMode', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl p-2.5 focus:outline-none focus:border-purple-500"
                >
                  <option value="SAFE_ZONES_ONLY">Safe Zones Uniquement (Recommandé RP)</option>
                  <option value="ENABLED">PVP Partout (Hardcore)</option>
                  <option value="DISABLED">PVP Désactivé (Peaceful)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* RAW INI FILE EDITOR */
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Éditeur de code brut `server.ini` - Modifiez et enregistrez directement.</span>
            <span className="font-mono text-cyan-400">Syntaxe: INI Configuration</span>
          </div>

          <textarea
            value={rawContent}
            onChange={(e) => setRawContent(e.target.value)}
            rows={18}
            className="w-full bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs rounded-xl p-4 focus:outline-none focus:border-cyan-500 leading-relaxed"
          />
        </div>
      )}
    </div>
  );
};
