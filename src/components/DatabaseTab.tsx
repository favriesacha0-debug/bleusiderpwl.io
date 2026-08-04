import React, { useState } from 'react';
import {
  Database,
  Search,
  Car,
  Home,
  AlertTriangle,
  Users,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Player } from '../types';

interface DatabaseTabProps {
  players: Player[];
  onUpdatePlayer: (player: Player) => void;
}

export const DatabaseTab: React.FC<DatabaseTabProps> = ({ players, onUpdatePlayer }) => {
  const [activeTable, setActiveTable] = useState<'BALANCES' | 'VEHICLES' | 'PROPERTIES' | 'AUDIT'>('BALANCES');
  const [searchTerm, setSearchTerm] = useState('');

  // Sample Registered Vehicles
  const vehiclesList = [
    { id: 'v1', plate: 'NL-782-FX', owner: 'Alexandre_Dubois', model: 'Peugeot 508 Gendarmerie', price: 45000, state: 'Garage Commissariat' },
    { id: 'v2', plate: 'LUX-999-FR', owner: 'Julien_Mercier', model: 'Bugatti Chiron Super Sport', price: 2800000, state: 'Sorti (En ville)' },
    { id: 'v3', plate: 'SAM-112-EU', owner: 'Moussa_Brahimi', model: 'VSAV Mercedes Sprinter SAMU', price: 85000, state: 'Garage Hôpital' },
    { id: 'v4', plate: 'GANG-013-NO', owner: 'Reda_VatoLoco', model: 'BMW M5 F90 Competition Dark', price: 195000, state: 'Garage Planqué' },
    { id: 'v5', plate: 'TRUCK-88-AB', owner: 'Enzo_Verstappen', model: 'Camion Scania R500 Poids-Lourd', price: 140000, state: 'Autoroute A1' },
  ];

  // Sample Real Estate Properties
  const propertiesList = [
    { id: 'h1', name: 'Villa Luxueuse Cap d\'Agde', owner: 'Julien_Mercier', value: 1500000, vaultCash: 450000, keysGiven: 3 },
    { id: 'h2', name: 'Appartement Centre-Ville #14', owner: 'Alexandre_Dubois', value: 180000, vaultCash: 2500, keysGiven: 1 },
    { id: 'h3', name: 'Entrepôt Clandestin Zone Sud', owner: 'Reda_VatoLoco', value: 350000, vaultCash: 890000, keysGiven: 5 },
    { id: 'h4', name: 'Studio Etudiant Quartier Nord', owner: 'Lucas_Gamer99', value: 65000, vaultCash: 0, keysGiven: 0 },
  ];

  // Suspicious Money Transactions (Anti-Money Duping)
  const auditLogs = [
    { id: 'a1', timestamp: 'Hier 23:40', player: 'Reda_VatoLoco', action: 'Dépôt Coffre Entrepôt', amount: 500000, riskLevel: 'HIGH', note: 'Gagné lors du Braquage Banque Centrale' },
    { id: 'a2', timestamp: 'Aujourd\'hui 02:15', player: 'Lucas_Gamer99', action: 'Transfert Virement', amount: 90000, riskLevel: 'MEDIUM', note: 'Donation initiale de bienvenue' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Table Switcher */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-bold text-slate-100">
            Explorateur de Base de Données SQLite (`novalife_db.sqlite`)
          </h2>
        </div>

        {/* Table Selector */}
        <div className="flex flex-wrap items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTable('BALANCES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              activeTable === 'BALANCES' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Comptes Joueurs ({players.length})</span>
          </button>

          <button
            onClick={() => setActiveTable('VEHICLES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              activeTable === 'VEHICLES' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>Véhicules ({vehiclesList.length})</span>
          </button>

          <button
            onClick={() => setActiveTable('PROPERTIES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              activeTable === 'PROPERTIES' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Immobilier ({propertiesList.length})</span>
          </button>

          <button
            onClick={() => setActiveTable('AUDIT')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              activeTable === 'AUDIT' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
            <span>Anti-Duplication ({auditLogs.length})</span>
          </button>
        </div>
      </div>

      {/* BALANCES TABLE */}
      {activeTable === 'BALANCES' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100">
              Classement de la Fortune Globale du Serveur
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Total Économie: $3,850,000 en circulation
            </span>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/80 text-[11px] font-bold text-slate-400 uppercase border-b border-slate-800">
                <th className="py-3 px-4">Rang / Citoyen</th>
                <th className="py-3 px-4">Argent Liquide</th>
                <th className="py-3 px-4">Compte Banque</th>
                <th className="py-3 px-4">Fortune Totale</th>
                <th className="py-3 px-4 text-right">Alerte Richesse</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs font-mono">
              {players
                .slice()
                .sort((a, b) => b.cash + b.bank - (a.cash + a.bank))
                .map((p, index) => {
                  const totalNet = p.cash + p.bank;
                  const isMillionaire = totalNet >= 1000000;
                  return (
                    <tr key={p.id} className="hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-sans font-bold text-slate-200">
                        #{index + 1} {p.name}
                        <span className="block text-[10px] text-cyan-400 font-normal">
                          {p.job}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-emerald-400">
                        ${p.cash.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-cyan-400">
                        ${p.bank.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-100">
                        ${totalNet.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {isMillionaire ? (
                          <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                            💰 Millionnaire
                          </span>
                        ) : (
                          <span className="text-slate-500 text-[11px]">Normal</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}

      {/* VEHICLES TABLE */}
      {activeTable === 'VEHICLES' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/80 text-[11px] font-bold text-slate-400 uppercase border-b border-slate-800">
                <th className="py-3 px-4">Plaque d'Immatriculation</th>
                <th className="py-3 px-4">Modèle du Véhicule</th>
                <th className="py-3 px-4">Propriétaire</th>
                <th className="py-3 px-4">Valeur Estimée</th>
                <th className="py-3 px-4 text-right">Localisation / Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {vehiclesList.map((v) => (
                <tr key={v.id} className="hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 font-mono font-bold text-cyan-300">
                    <span className="bg-slate-950 px-2 py-1 rounded border border-slate-700">
                      {v.plate}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-200">{v.model}</td>
                  <td className="py-3.5 px-4 text-slate-300">{v.owner}</td>
                  <td className="py-3.5 px-4 font-mono text-emerald-400 font-semibold">
                    ${v.price.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium text-slate-400">
                    {v.state}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* PROPERTIES TABLE */}
      {activeTable === 'PROPERTIES' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/80 text-[11px] font-bold text-slate-400 uppercase border-b border-slate-800">
                <th className="py-3 px-4">Nom de la Propriété</th>
                <th className="py-3 px-4">Propriétaire Légal</th>
                <th className="py-3 px-4">Valeur Immobilière</th>
                <th className="py-3 px-4">Argent Caché dans le Coffre</th>
                <th className="py-3 px-4 text-right">Double de Clés</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {propertiesList.map((h) => (
                <tr key={h.id} className="hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 font-bold text-slate-200">{h.name}</td>
                  <td className="py-3.5 px-4 text-slate-300">{h.owner}</td>
                  <td className="py-3.5 px-4 font-mono text-emerald-400">
                    ${h.value.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-amber-400 font-bold">
                    ${h.vaultCash.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-400">
                    {h.keysGiven} clés distribuées
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* AUDIT / ANTI-DUPING TABLE */}
      {activeTable === 'AUDIT' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl space-y-4 p-4">
          <div className="p-3 bg-amber-950/30 border border-amber-800/50 rounded-xl text-xs text-amber-300 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <p className="font-bold">Détecteur de Duplication d'Argent & Money Glitch</p>
              <p className="text-[11px] text-amber-200/80">
                Le système enregistre automatiquement tous les dépôts ou transferts supérieurs à $50,000 effectués en moins de 10 minutes.
              </p>
            </div>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/80 text-[11px] font-bold text-slate-400 uppercase border-b border-slate-800">
                <th className="py-3 px-4">Horodatage</th>
                <th className="py-3 px-4">Joueur Concerné</th>
                <th className="py-3 px-4">Type de Transaction</th>
                <th className="py-3 px-4">Montant Mouvementé</th>
                <th className="py-3 px-4 text-right">Remarque Staff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs font-mono">
              {auditLogs.map((a) => (
                <tr key={a.id} className="hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 text-slate-400">{a.timestamp}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-200 font-sans">{a.player}</td>
                  <td className="py-3.5 px-4 text-cyan-300">{a.action}</td>
                  <td className="py-3.5 px-4 text-amber-400 font-bold">
                    ${a.amount.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-400 font-sans">
                    {a.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
