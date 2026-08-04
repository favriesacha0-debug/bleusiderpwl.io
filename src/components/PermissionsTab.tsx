import React, { useState, useEffect } from 'react';
import { KeyRound, RefreshCw, Shield, CheckCircle, AlertTriangle, Search } from 'lucide-react';

interface AdminAccount {
  accountId: number;
  username: string;
  steamId: string;
  adminLevel: number;
  admin?: string | null;
}

interface PermissionsTabProps {
  onNotify?: (message: string, type?: 'ok' | 'error') => void;
}

export const PermissionsTab: React.FC<PermissionsTabProps> = ({ onNotify }) => {
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ username: string; ok: boolean; message: string } | null>(null);

  const loadAccounts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/accounts');
      if (!res.ok) return;
      const data = await res.json();
      if (data?.accounts) {
        setAccounts(data.accounts);
        const d: Record<string, number> = {};
        data.accounts.forEach((a: AdminAccount) => {
          d[a.username] = a.adminLevel;
        });
        setDrafts(d);
      }
    } catch {
      /* silence */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const getRoleLabel = (level: number) => {
    if (level >= 15) return { label: 'FONDATEUR', color: 'bg-rose-500/10 text-rose-400 border-rose-500/30' };
    if (level >= 10) return { label: 'SUPER ADMIN', color: 'bg-purple-500/10 text-purple-400 border-purple-500/30' };
    if (level >= 5) return { label: 'ADMIN', color: 'bg-blue-500/10 text-blue-400 border-blue-500/30' };
    if (level >= 1) return { label: 'MODÉRATEUR', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' };
    return { label: 'JOUEUR', color: 'bg-slate-500/10 text-slate-400 border-slate-600/30' };
  };

  const applyLevel = async (username: string) => {
    const level = drafts[username] ?? 0;
    setSaving(username);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/level', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, level }),
      });
      const data = await res.json();
      setFeedback({ username, ok: !!data?.ok, message: data?.message || data?.error || 'Erreur' });
      onNotify?.(data?.ok ? `AdminLevel ${level} appliqué à '${username}'.` : `Échec: ${data?.message || ''}`, data?.ok ? 'ok' : 'error');
      if (data?.ok) {
        setAccounts((prev) =>
          prev.map((a) => (a.username === username ? { ...a, adminLevel: level } : a))
        );
      }
    } catch (err) {
      setFeedback({ username, ok: false, message: String(err) });
    } finally {
      setSaving(null);
    }
  };

  const filtered = accounts.filter(
    (a) =>
      a.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.steamId.includes(searchTerm.trim())
  );

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-indigo-400" />
            Permissions Administrateurs — Bleuside RP WL
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Ajustez directement le niveau admin (0 à 15) de chaque compte dans la base life.db. Changement appliqué en base immédiatement.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Rechercher (pseudo / steamid)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg pl-8 pr-3 py-2 focus:outline-none focus:border-indigo-500 w-52"
            />
          </div>
          <button
            onClick={loadAccounts}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-semibold text-xs px-3 py-2 rounded-lg transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
        </div>
      </div>

      {/* Accounts Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden">
        {loading && accounts.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
            Chargement des comptes...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            Aucun compte trouvé.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <th className="py-3 px-4">Compte</th>
                  <th className="py-3 px-4">SteamID64</th>
                  <th className="py-3 px-4">Niveau</th>
                  <th className="py-3 px-4">Rang</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((acc) => {
                  const role = getRoleLabel(drafts[acc.username] ?? acc.adminLevel);
                  const dirty = (drafts[acc.username] ?? acc.adminLevel) !== acc.adminLevel;
                  return (
                    <tr key={acc.accountId} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                            {acc.username.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-slate-200">{acc.username}</p>
                            <p className="text-[10px] text-slate-500">Compte #{acc.accountId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-400">{acc.steamId}</td>
                      <td className="py-3 px-4 w-48">
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min={0}
                            max={15}
                            value={drafts[acc.username] ?? acc.adminLevel}
                            onChange={(e) =>
                              setDrafts((prev) => ({ ...prev, [acc.username]: Number(e.target.value) }))
                            }
                            className="flex-1 accent-indigo-500"
                          />
                          <span className="w-9 text-center bg-slate-950 border border-slate-800 text-indigo-300 font-mono text-xs font-bold rounded-lg py-1.5">
                            {drafts[acc.username] ?? acc.adminLevel}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded border text-[10px] font-bold ${role.color}`}>
                          {role.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => applyLevel(acc.username)}
                          disabled={saving === acc.username}
                          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-all cursor-pointer ${
                            dirty
                              ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                              : 'bg-slate-800 text-slate-500 border border-slate-700'
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          {saving === acc.username ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ...
                            </>
                          ) : (
                            <>
                              <Shield className="w-3.5 h-3.5" />
                              {dirty ? 'Appliquer' : 'Niveau 15 = Fondateur'}
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-xl p-3 text-xs ${
            feedback.ok
              ? 'bg-emerald-950/40 border border-emerald-800/50 text-emerald-300'
              : 'bg-rose-950/40 border border-rose-800/50 text-rose-300'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>
            <b>{feedback.username}</b> — {feedback.message}
          </span>
        </div>
      )}

      {/* Help Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-400 space-y-1.5">
        <p className="font-bold text-slate-300 flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-400" />
          Échelle des niveaux admin (0 - 15)
        </p>
        <p>• <b>0</b> — Joueur normal, aucun accès admin</p>
        <p>• <b>1 à 4</b> — Modérateur débutant (kick, gestion chat)</p>
        <p>• <b>5 à 9</b> — Admin (ban, give, téléportation)</p>
        <p>• <b>10 à 14</b> — Super Admin (gestion totale + config)</p>
        <p>• <b>15</b> — Fondateur / Propriétaire (accès complet)</p>
      </div>
    </div>
  );
};
