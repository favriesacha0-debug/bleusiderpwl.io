import React, { useState } from 'react';
import {
  Users,
  Search,
  DollarSign,
  ShieldAlert,
  UserX,
  Crosshair,
  Heart,
  Briefcase,
  Package,
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  Filter,
  Shield,
  Edit,
  Clock,
  Sparkles,
  KeyRound
} from 'lucide-react';
import { Player, BanEntry } from '../types';

interface PlayersTabProps {
  players: Player[];
  bans: BanEntry[];
  canGiveMoney: boolean;
  canBanPlayers: boolean;
  onUpdatePlayer: (player: Player) => void;
  onGiveMoney: (player: Player, amount: number, target: 'cash' | 'bank') => void;
  onHealPlayer: (player: Player) => void;
  onRevivePlayer: (player: Player) => void;
  onKickPlayer: (playerId: string, reason: string) => void;
  onBanPlayer: (
    playerId: string,
    playerName: string,
    steamId: string,
    reason: string,
    duration: string
  ) => void;
  onUnbanPlayer: (banId: string) => void;
  onSetAdminLevel: (username: string, level: number) => void;
}

export const PlayersTab: React.FC<PlayersTabProps> = ({
  players,
  bans,
  canGiveMoney,
  canBanPlayers,
  onUpdatePlayer,
  onGiveMoney,
  onHealPlayer,
  onRevivePlayer,
  onKickPlayer,
  onBanPlayer,
  onUnbanPlayer,
  onSetAdminLevel,
}) => {
  const [subTab, setSubTab] = useState<'PLAYERS' | 'BANS'>('PLAYERS');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  // Modals state
  const [showMoneyModal, setShowMoneyModal] = useState(false);
  const [moneyAmount, setMoneyAmount] = useState('50000');
  const [moneyTarget, setMoneyTarget] = useState<'cash' | 'bank'>('cash');

  const [showKickModal, setShowKickModal] = useState(false);
  const [kickReason, setKickReason] = useState('Non-respect du règlement RP (Conduite HRP)');

  const [showBanModal, setShowBanModal] = useState(false);
  const [banReason, setBanReason] = useState('Comportement Toxique / Mass Freekill');
  const [banDuration, setBanDuration] = useState('24h');

  const [showPermModal, setShowPermModal] = useState(false);
  const [permLevel, setPermLevel] = useState(0);
  const [permSaving, setPermSaving] = useState(false);
  const [permFeedback, setPermFeedback] = useState('');

  // Filtered Players
  const filteredPlayers = players.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.steamId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.job.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat =
      categoryFilter === 'ALL' || p.jobCategory === categoryFilter;
    return matchesSearch && matchesCat;
  });

  // Handle Money Action
  const handleMoneySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayer) return;
    const amount = parseInt(moneyAmount) || 0;
    onGiveMoney(selectedPlayer, amount, moneyTarget);
    setShowMoneyModal(false);
  };

  // Handle Inventory Item Remove
  const handleRemoveItem = (itemIdx: number) => {
    if (!selectedPlayer) return;
    const newInv = [...selectedPlayer.inventory];
    newInv.splice(itemIdx, 1);
    const updated = { ...selectedPlayer, inventory: newInv };
    onUpdatePlayer(updated);
    setSelectedPlayer(updated);
  };

  // Handle Add Item
  const handleAddItem = () => {
    if (!selectedPlayer) return;
    const itemPrompt = prompt('Nom de l\'item Nova Life à ajouter:', 'Pistolet Beretta 92FS');
    if (!itemPrompt) return;
    const updated = {
      ...selectedPlayer,
      inventory: [...selectedPlayer.inventory, { item: itemPrompt, qty: 1 }],
    };
    onUpdatePlayer(updated);
    setSelectedPlayer(updated);
  };

  // Handle Kick Submit
  const handleKickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayer) return;
    onKickPlayer(selectedPlayer.id, kickReason);
    setShowKickModal(false);
    setSelectedPlayer(null);
  };

  // Handle Ban Submit
  const handleBanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayer) return;
    onBanPlayer(
      selectedPlayer.id,
      selectedPlayer.name,
      selectedPlayer.steamId,
      banReason,
      banDuration
    );
    setShowBanModal(false);
    setSelectedPlayer(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Toggle & Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        {/* SubTab Toggle */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setSubTab('PLAYERS')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              subTab === 'PLAYERS'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            👥 Joueurs en Ligne ({players.length})
          </button>
          <button
            onClick={() => setSubTab('BANS')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              subTab === 'BANS'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🔨 Liste des Bannis ({bans.length})
          </button>
        </div>

        {subTab === 'PLAYERS' && (
          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Nom RP, Steam ID, Métier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-blue-500 w-52 sm:w-64"
              />
            </div>

            {/* Faction Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">Toutes les factions</option>
              <option value="POLICE">Police Nationale</option>
              <option value="EMS">SAMU / EMS</option>
              <option value="CIVIL">Civils</option>
              <option value="GANG">Gangs & Mafias</option>
              <option value="BUSINESS">Entreprises</option>
            </select>
          </div>
        )}
      </div>

      {subTab === 'PLAYERS' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Players Table (2/3 width) */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950/80 text-[11px] font-bold text-slate-400 uppercase border-b border-slate-800">
                    <th className="py-3 px-4">Joueur / Métier</th>
                    <th className="py-3 px-4">Santé</th>
                    <th className="py-3 px-4">Argent (Liquide / Banque)</th>
                    <th className="py-3 px-4">Ping</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filteredPlayers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        Aucun joueur trouvé.
                      </td>
                    </tr>
                  ) : (
                    filteredPlayers.map((player) => {
                      const isSelected = selectedPlayer?.id === player.id;
                      return (
                        <tr
                          key={player.id}
                          className={`hover:bg-slate-800/40 transition-colors ${
                            isSelected ? 'bg-blue-950/30 border-l-4 border-blue-500' : ''
                          }`}
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-blue-400 font-bold uppercase text-xs shrink-0">
                                {player.name.substring(0, 2)}
                              </div>
                              <div>
                                <p className="font-bold text-slate-200">{player.name}</p>
                                <p className="text-[11px] text-cyan-400 font-medium">
                                  {player.job}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="w-20">
                              <div className="flex justify-between text-[10px] text-slate-400 mb-0.5 font-mono">
                                <span>{player.health}%</span>
                              </div>
                              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${
                                    player.health > 50 ? 'bg-emerald-400' : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${player.health}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 font-mono">
                            <p className="text-emerald-400 font-semibold">
                              ${player.cash.toLocaleString()}
                            </p>
                            <p className="text-slate-400 text-[11px]">
                              B: ${player.bank.toLocaleString()}
                            </p>
                          </td>

                          <td className="py-3.5 px-4 font-mono text-slate-400">
                            {player.ping} ms
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => setSelectedPlayer(player)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow transition-all cursor-pointer"
                            >
                              Gérer
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Player Details & Actions Sidebar (1/3 width) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
            {selectedPlayer ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-100">
                      {selectedPlayer.name}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono">
                      SteamID: {selectedPlayer.steamId}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30 text-xs font-bold">
                    {selectedPlayer.jobCategory}
                  </span>
                </div>

                {/* Quick Player Stat Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Lequide</span>
                    <span className="text-emerald-400 font-bold">
                      ${selectedPlayer.cash.toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Banque</span>
                    <span className="text-cyan-400 font-bold">
                      ${selectedPlayer.bank.toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Temps de jeu</span>
                    <span className="text-slate-200 font-bold">
                      {selectedPlayer.playtimeHours} heures
                    </span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Adresse IP</span>
                    <span className="text-slate-400 text-[11px]">
                      {selectedPlayer.ip}
                    </span>
                  </div>
                </div>

                {/* Quick Actions Buttons */}
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Actions d'Administration
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {canGiveMoney && (
                      <button
                        onClick={() => setShowMoneyModal(true)}
                        className="flex items-center justify-center gap-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                      >
                        <DollarSign className="w-3.5 h-3.5" />
                        Give / Take
                      </button>
                    )}

                    {canGiveMoney && (
                      <button
                        onClick={() => {
                          onHealPlayer(selectedPlayer);
                          setSelectedPlayer((prev) => (prev ? { ...prev, health: 100 } : prev));
                        }}
                        className="flex items-center justify-center gap-1.5 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        Soigner (100%)
                      </button>
                    )}

                    {canGiveMoney && (
                      <button
                        onClick={() => {
                          onRevivePlayer(selectedPlayer);
                          setSelectedPlayer((prev) => (prev ? { ...prev, health: 100 } : prev));
                        }}
                        className="flex items-center justify-center gap-1.5 bg-teal-600/20 hover:bg-teal-600/30 text-teal-300 border border-teal-500/30 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                        title="Réanimer via le plugin revive.dll"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        Réanimer (Revive)
                      </button>
                    )}

                    {canBanPlayers && (
                      <button
                        onClick={() => setShowKickModal(true)}
                        className="flex items-center justify-center gap-1.5 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                      >
                        <UserX className="w-3.5 h-3.5" />
                        Kick (Raison)
                      </button>
                    )}

                    {canBanPlayers && (
                      <button
                        onClick={() => setShowBanModal(true)}
                        className="flex items-center justify-center gap-1.5 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Bannir Joueur
                      </button>
                    )}

                    {canBanPlayers && (
                      <button
                        onClick={() => {
                          setPermLevel(0);
                          setPermFeedback('');
                          setShowPermModal(true);
                        }}
                        className="flex items-center justify-center gap-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer col-span-2"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        Permissions Admin (Niveau)
                      </button>
                    )}

                    {!canGiveMoney && !canBanPlayers && (
                      <div className="col-span-2 py-2 rounded-lg bg-slate-950/60 border border-slate-800 text-center text-[11px] text-slate-500">
                        Accès lecture seule : aucune action autorisée pour votre rang.
                      </div>
                    )}
                  </div>
                </div>

                {/* Inventory Editor */}
                <div className="space-y-2 pt-3 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-purple-400" />
                      Inventaire RP
                    </span>
                    <button
                      onClick={handleAddItem}
                      className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Ajouter
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-44 overflow-y-auto">
                    {selectedPlayer.inventory.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between bg-slate-950 p-2 rounded-lg border border-slate-800/80 text-xs"
                      >
                        <span className="text-slate-200">{item.item}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-purple-400 font-bold">
                            x{item.qty}
                          </span>
                          <button
                            onClick={() => handleRemoveItem(idx)}
                            className="text-slate-500 hover:text-rose-400 cursor-pointer"
                            title="Retirer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-center space-y-2">
                <Users className="w-10 h-10 opacity-30" />
                <p className="text-xs">Sélectionnez un joueur dans le tableau pour afficher sa fiche complète et appliquer des sanctions.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* BAN LIST TAB */
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-slate-950/40">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              Registre des Bannissements Actifs
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/80 text-[11px] font-bold text-slate-400 uppercase border-b border-slate-800">
                  <th className="py-3 px-4">Joueur Banni</th>
                  <th className="py-3 px-4">Motif de la Sanction</th>
                  <th className="py-3 px-4">Auteur</th>
                  <th className="py-3 px-4">Date / Expiration</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {bans.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      Aucun joueur actuellement banni.
                    </td>
                  </tr>
                ) : (
                  bans.map((ban) => (
                    <tr key={ban.id} className="hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-bold text-rose-300">
                        {ban.playerName}
                        <span className="block text-[10px] font-mono text-slate-500 font-normal">
                          {ban.steamId}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-300 max-w-xs">
                        {ban.reason}
                        {ban.proofUrl && (
                          <a
                            href={ban.proofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="block text-[10px] text-cyan-400 hover:underline mt-0.5"
                          >
                            Voir la preuve vidéo
                          </a>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-purple-300 font-medium">
                        {ban.bannedBy}
                      </td>

                      <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                        <div>{ban.bannedAt}</div>
                        <span className="text-amber-400 font-bold">{ban.expiresAt}</span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => onUnbanPlayer(ban.id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs shadow transition-all cursor-pointer"
                        >
                          Débannir
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Give Money Modal */}
      {showMoneyModal && selectedPlayer && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              Modifier le solde de {selectedPlayer.name}
            </h3>

            <form onSubmit={handleMoneySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Type de compte:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMoneyTarget('cash')}
                    className={`py-2 text-xs font-bold rounded-lg border cursor-pointer ${
                      moneyTarget === 'cash'
                        ? 'bg-emerald-600 text-white border-emerald-500'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    Argent Liquide
                  </button>
                  <button
                    type="button"
                    onClick={() => setMoneyTarget('bank')}
                    className={`py-2 text-xs font-bold rounded-lg border cursor-pointer ${
                      moneyTarget === 'bank'
                        ? 'bg-blue-600 text-white border-blue-500'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    Compte Bancaire
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Montant en $ (positif pour ajouter, négatif pour retirer):
                </label>
                <input
                  type="number"
                  value={moneyAmount}
                  onChange={(e) => setMoneyAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 font-mono text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMoneyModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Confirmer le Solde
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Kick Modal */}
      {showKickModal && selectedPlayer && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <UserX className="w-5 h-5 text-amber-400" />
              Expulser (Kick) {selectedPlayer.name}
            </h3>

            <form onSubmit={handleKickSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Raison de l'expulsion (Sera affichée au joueur):
                </label>
                <textarea
                  value={kickReason}
                  onChange={(e) => setKickReason(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl p-3 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowKickModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Expulser du Serveur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ban Modal */}
      {showBanModal && selectedPlayer && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              Bannir {selectedPlayer.name}
            </h3>

            <form onSubmit={handleBanSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Durée de la Sanction:
                </label>
                <select
                  value={banDuration}
                  onChange={(e) => setBanDuration(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-rose-500"
                >
                  <option value="1h">1 Heure (Avertissement)</option>
                  <option value="24h">24 Heures (1 Jour)</option>
                  <option value="7d">7 Jours (1 Semaine)</option>
                  <option value="30d">30 Jours (1 Mois)</option>
                  <option value="PERMANENT">PERMANENT (Définitif)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Motif complet du ban:
                </label>
                <textarea
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl p-3 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBanModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Appliquer le Bannissement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Permissions Admin Modal */}
      {showPermModal && selectedPlayer && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-indigo-400" />
              Permissions Admin — {selectedPlayer.name}
            </h3>
            <p className="text-xs text-slate-400">
              Définissez le niveau d'administration (0 à 15) pour le compte{' '}
              <span className="font-mono text-cyan-400">{selectedPlayer.steamId}</span>.
              0 = joueur normal, 15 = propriétaire/fondateur.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">
                Niveau Admin (0 - 15):
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={15}
                  value={permLevel}
                  onChange={(e) => {
                    setPermLevel(Number(e.target.value));
                    setPermFeedback('');
                  }}
                  className="flex-1 accent-indigo-500"
                />
                <span className="w-12 text-center bg-slate-950 border border-slate-800 text-indigo-300 font-mono text-sm font-bold rounded-lg py-2">
                  {permLevel}
                </span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>0 · Joueur</span>
                <span>7 · Modérateur</span>
                <span>15 · Fondateur</span>
              </div>
            </div>

            {permFeedback && (
              <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-3 text-xs text-slate-200">
                {permFeedback}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPermModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Fermer
              </button>
              <button
                type="button"
                disabled={permSaving}
                onClick={() => {
                  setPermSaving(true);
                  onSetAdminLevel(selectedPlayer.steamId, permLevel);
                  setPermFeedback(`Demande envoyée : AdminLevel ${permLevel} pour ${selectedPlayer.steamId}`);
                  setPermSaving(false);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-2"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Appliquer le Niveau
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
