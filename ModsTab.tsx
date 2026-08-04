import React, { useState } from 'react';
import {
  Package,
  Download,
  CheckCircle2,
  Settings2,
  Star,
  Search,
  Zap,
  PlusCircle,
  X,
  Code
} from 'lucide-react';
import { ModItem } from '../types';

interface ModsTabProps {
  mods: ModItem[];
  onToggleInstallMod: (modId: string) => void;
  onToggleEnableMod: (modId: string) => void;
  onSaveModConfig: (modId: string, newConfig: string) => void;
}

export const ModsTab: React.FC<ModsTabProps> = ({
  mods,
  onToggleInstallMod,
  onToggleEnableMod,
  onSaveModConfig,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [configuringMod, setConfiguringMod] = useState<ModItem | null>(null);
  const [configText, setConfigText] = useState('');

  const filteredMods = mods.filter((mod) => {
    const matchesCat = selectedCategory === 'ALL' || mod.category === selectedCategory;
    const matchesSearch =
      mod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mod.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mod.author.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleOpenConfig = (mod: ModItem) => {
    setConfiguringMod(mod);
    setConfigText(mod.configJson || '{\n  "enabled": true\n}');
  };

  const handleSaveConfig = () => {
    if (!configuringMod) return;
    onSaveModConfig(configuringMod.id, configText);
    setConfiguringMod(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Search */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Package className="w-5 h-5 text-purple-400" />
            Plugins Installés sur le Serveur (Bleuside RP WL)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Liste réelle des plugins chargés depuis le dossier Plugins du serveur Nova Life. Les plugins en .dll sont actifs.
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Rechercher un script..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-purple-500 w-48 sm:w-60"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-purple-500"
          >
            <option value="ALL">Toutes les catégories</option>
            <option value="VEHICLES">Véhicules & Gyrophares</option>
            <option value="HUD">HUD & Téléphone</option>
            <option value="JOBS">Métiers & Concessionnaire</option>
            <option value="ECONOMY">Drogues & Économie</option>
            <option value="MAPPING">Mapping & Logements</option>
            <option value="SCRIPTS">Mini-jeux & Casino</option>
          </select>
        </div>
      </div>

      {/* Mod Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMods.map((mod) => (
          <div
            key={mod.id}
            className={`bg-slate-900 border rounded-2xl p-5 shadow-xl flex flex-col justify-between transition-all ${
              mod.installed
                ? 'border-purple-500/40 bg-slate-900/90'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="px-2.5 py-1 text-[10px] font-bold rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/20 uppercase">
                  {mod.category}
                </span>

                <div className="flex items-center gap-1 text-xs text-amber-400 font-bold">
                  <Star className="w-3.5 h-3.5 fill-current text-amber-400" />
                  <span>{mod.rating}</span>
                </div>
              </div>

              <h3 className="text-sm font-bold text-slate-100 mb-1">
                {mod.name}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4 line-clamp-3">
                {mod.description}
              </p>
            </div>

            <div className="space-y-4 pt-3 border-t border-slate-800/80">
              {/* Info Bar */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>v{mod.version} • {mod.author}</span>
                <span>{mod.downloads.toLocaleString()} dl ({mod.sizeMB} MB)</span>
              </div>

              {/* Action Bar */}
              <div className="flex items-center gap-2">
                {mod.installed ? (
                  <>
                    <button
                      onClick={() => onToggleEnableMod(mod.id)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        mod.enabled
                          ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{mod.enabled ? 'ACTIF' : 'DÉSACTIVÉ'}</span>
                    </button>

                    {mod.configurable && (
                      <button
                        onClick={() => handleOpenConfig(mod)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl transition-all cursor-pointer"
                        title="Configurer le script JSON"
                      >
                        <Settings2 className="w-4 h-4 text-purple-400" />
                      </button>
                    )}

                    <button
                      onClick={() => onToggleInstallMod(mod.id)}
                      className="px-3 py-2 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-semibold cursor-pointer"
                      title="Désinstaller"
                    >
                      X
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => onToggleInstallMod(mod.id)}
                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20 transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Installer dans Nova Life</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mod Config Modal */}
      {configuringMod && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-purple-400" />
                Configuration : {configuringMod.name}
              </h3>
              <button
                onClick={() => setConfiguringMod(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Modifiez les paramètres du script au format JSON. Les modifications prennent effet au redémarrage du script.
            </p>

            <textarea
              value={configText}
              onChange={(e) => setConfigText(e.target.value)}
              rows={10}
              className="w-full bg-slate-950 border border-slate-800 text-purple-300 font-mono text-xs rounded-xl p-3 focus:outline-none focus:border-purple-500"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfiguringMod(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveConfig}
                className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Sauvegarder Configuration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
