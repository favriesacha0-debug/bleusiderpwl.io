import React, { useState } from "react";
import { Shield, KeyRound, AlertTriangle, Lock, User } from "lucide-react";
import { AdminUser } from "../types";

interface AuthGateProps {
  staff: AdminUser[];
  onLogin: (admin: AdminUser) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({ staff, onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = username.trim();
    if (!user || !password) {
      setError("Veuillez saisir votre identifiant et votre mot de passe.");
      return;
    }
    const found = staff.find(
      (s) =>
        (s.username ?? s.name).trim().toLowerCase() === user.toLowerCase() &&
        s.password === password
    );
    if (!found) {
      setError("Identifiant ou mot de passe incorrect.");
      return;
    }
    onLogin(found);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 antialiased">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 p-0.5 shadow-lg shadow-blue-500/30">
            <div className="w-full h-full bg-slate-950 rounded-[15px] flex items-center justify-center">
              <Lock className="w-7 h-7 text-cyan-400" />
            </div>
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
            NOVAHOST
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Accès réservé au Staff de Bleuside RP WL
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm font-bold text-slate-100">
              Connexion Staff
            </h2>
          </div>

          <p className="text-xs text-slate-400 mb-4">
            Saisissez votre <span className="font-mono text-cyan-400">identifiant</span> et votre{" "}
            <span className="font-mono text-cyan-400">mot de passe</span> pour accéder au panneau
            d'administration.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Identifiant
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setError(""); }}
                  placeholder="Ex: Sacha"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-sm rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Mot de passe
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                placeholder="••••"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 bg-rose-950/40 border border-rose-800/50 rounded-xl p-3 text-xs text-rose-300">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-600/20 transition-all cursor-pointer"
            >
              <Shield className="w-4 h-4" />
              Se connecter au Panneau
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] text-slate-600 mt-5">
          Comptes staff définis par le fondateur dans l'onglet &quot;Staff&quot;.
        </p>
      </div>
    </div>
  );
};
