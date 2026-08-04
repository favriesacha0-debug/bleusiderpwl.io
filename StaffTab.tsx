import React, { useState } from 'react';
import {
  Shield,
  UserPlus,
  Key,
  Check,
  X,
  Trash2,
  Lock,
  Sparkles,
  Users
} from 'lucide-react';
import { AdminUser } from '../types';

interface StaffTabProps {
  staff: AdminUser[];
  onAddStaff: (newStaff: AdminUser) => void;
  onRemoveStaff: (staffId: string) => void;
}

export const StaffTab: React.FC<StaffTabProps> = ({
  staff,
  onAddStaff,
  onRemoveStaff,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [steamId, setSteamId] = useState('76561198');
  const [role, setRole] = useState<'SUPER_ADMIN' | 'ADMIN' | 'MODERATEUR'>('ADMIN');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newAdmin: AdminUser = {
      id: `adm_${Date.now()}`,
      name,
      username: username.trim() || name.trim(),
      password: password || undefined,
      role,
      steamId,
      lastLogin: 'Jamais',
      permissions: {
        canUseConsole: role !== 'MODERATEUR',
        canGiveMoney: role === 'SUPER_ADMIN',
        canManageMods: role === 'SUPER_ADMIN',
        canEditConfig: role === 'SUPER_ADMIN',
        canBanPlayers: true,
        canWipeServer: false,
      },
    };

    onAddStaff(newAdmin);
    setShowAddModal(false);
    setName('');
    setUsername('');
    setPassword('');
  };

  const getRoleBadgeStyle = (r: AdminUser['role']) => {
    switch (r) {
      case 'FONDATEUR':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'SUPER_ADMIN':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'ADMIN':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'MODERATEUR':
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-400" />
            Gestion des Administrateurs & Rôles Staff Nova Life
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Définissez précisément les droits d'accès au panneau de contrôle RCON, gestion financière et modération.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-amber-600/20 transition-all cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Nommer un Administrateur</span>
        </button>
      </div>

      {/* Staff Members Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {staff.map((member) => (
          <div
            key={member.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-100">{member.name}</h3>
                <p className="text-[11px] text-slate-500 font-mono">
                  {member.steamId}
                </p>
              </div>

              <span
                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border ${getRoleBadgeStyle(
                  member.role
                )}`}
              >
                {member.role}
              </span>
            </div>

            {/* Permission Checkboxes */}
            <div className="space-y-2 text-xs">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Droits d'Accès Attribués
              </p>

              <div className="space-y-1.5 font-medium">
                <div className="flex items-center justify-between py-1 px-2 rounded bg-slate-950/60">
                  <span className="text-slate-300">Console RCON Directe</span>
                  {member.permissions.canUseConsole ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <X className="w-4 h-4 text-slate-600" />
                  )}
                </div>

                <div className="flex items-center justify-between py-1 px-2 rounded bg-slate-950/60">
                  <span className="text-slate-300">Give & Retrait d'Argent</span>
                  {member.permissions.canGiveMoney ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <X className="w-4 h-4 text-slate-600" />
                  )}
                </div>

                <div className="flex items-center justify-between py-1 px-2 rounded bg-slate-950/60">
                  <span className="text-slate-300">Bannir des Joueurs</span>
                  {member.permissions.canBanPlayers ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <X className="w-4 h-4 text-slate-600" />
                  )}
                </div>

                <div className="flex items-center justify-between py-1 px-2 rounded bg-slate-950/60">
                  <span className="text-slate-300">Modifier server.ini / Config</span>
                  {member.permissions.canEditConfig ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <X className="w-4 h-4 text-slate-600" />
                  )}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
              <span>Vu: {member.lastLogin}</span>
              {member.role !== 'FONDATEUR' && (
                <button
                  onClick={() => onRemoveStaff(member.id)}
                  className="text-rose-400 hover:underline flex items-center gap-1 cursor-pointer font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Révoquer
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-amber-400" />
              Nommer un nouvel Administrateur
            </h3>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Nom RP du Staff / Pseudo Discord:
                </label>
                <input
                  type="text"
                  placeholder="Ex: Thomas_Admin"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  SteamID64 (Format 7656...):
                </label>
                <input
                  type="text"
                  value={steamId}
                  onChange={(e) => setSteamId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs font-mono rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Identifiant de connexion au panneau:
                </label>
                <input
                  type="text"
                  placeholder="Ex: Sacha"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Mot de passe du panneau:
                </label>
                <input
                  type="text"
                  placeholder="Mot de passe pour se connecter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Rang d'Administration:
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                >
                  <option value="MODERATEUR">Modérateur (Ban, Kick, Teleport)</option>
                  <option value="ADMIN">Admin (Console, Ban, Give Money)</option>
                  <option value="SUPER_ADMIN">Super Admin (Gestion totale + Config)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Valider la Nomination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
