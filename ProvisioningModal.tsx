import React, { useState } from 'react';
import {
  Server,
  PlusCircle,
  X,
  CheckCircle2,
  Globe,
  HardDrive,
  Cpu,
  ShieldCheck,
  Zap,
  RotateCw
} from 'lucide-react';

interface ProvisioningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDeploySuccess: (serverName: string) => void;
}

export const ProvisioningModal: React.FC<ProvisioningModalProps> = ({
  isOpen,
  onClose,
  onDeploySuccess,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [serverName, setServerName] = useState('🔥 [FR] NOVA LIFE RP - MON NOUVEAU SERVEUR');
  const [region, setRegion] = useState('PARIS');
  const [slots, setSlots] = useState('64');
  const [deployProgress, setDeployProgress] = useState(0);
  const [deployStatusText, setDeployStatusText] = useState('Allocation du vCPU...');

  if (!isOpen) return null;

  const handleStartDeploy = () => {
    setStep(3);
    setDeployProgress(15);
    setDeployStatusText('Provisionnement du conteneur Cloud Run...');

    setTimeout(() => {
      setDeployProgress(45);
      setDeployStatusText('Création de la base de données SQLite Nova Life...');
    }, 1200);

    setTimeout(() => {
      setDeployProgress(75);
      setDeployStatusText('Téléchargement du moteur Nova Engine v1.8.4...');
    }, 2400);

    setTimeout(() => {
      setDeployProgress(100);
      setDeployStatusText('Serveur démarré avec succès !');
    }, 3600);

    setTimeout(() => {
      onDeploySuccess(serverName);
      onClose();
      setStep(1);
    }, 4200);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl relative space-y-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 p-0.5 shadow-lg shadow-cyan-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <PlusCircle className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">
              Créer un Serveur Nova Life Gratuit
            </h3>
            <p className="text-xs text-slate-400">
              Offre Administrateur Offerte • 0€ / Mois • NVMe 100 GB
            </p>
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Nom de votre Serveur RP:
              </label>
              <input
                type="text"
                value={serverName}
                onChange={(e) => setServerName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl p-3 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Localisation du Serveur:
                </label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl p-3 focus:outline-none focus:border-cyan-500"
                >
                  <option value="PARIS">🇫🇷 Paris (France)</option>
                  <option value="FRANKFURT">🇩🇪 Francfort (Allemagne)</option>
                  <option value="MONTREAL">🇨🇦 Montréal (Canada)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Capacité Slots:
                </label>
                <select
                  value={slots}
                  onChange={(e) => setSlots(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl p-3 focus:outline-none focus:border-cyan-500 font-mono"
                >
                  <option value="32">32 Slots (Petite communauté)</option>
                  <option value="64">64 Slots (Recommandé RP)</option>
                  <option value="128">128 Slots (Large communauté)</option>
                </select>
              </div>
            </div>

            <div className="p-3 bg-blue-950/40 border border-blue-800/40 rounded-xl text-xs text-blue-300 space-y-1">
              <p className="font-semibold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                Spécifications Incluses Gratuitement
              </p>
              <ul className="text-[11px] text-blue-200/80 list-disc list-inside space-y-0.5">
                <li>Processeur: 4 vCores Intel Xeon 4.2 GHz</li>
                <li>RAM: 16 GB DDR5 High Speed</li>
                <li>Stockage: 100 GB NVMe PCIe 4.0</li>
                <li>Anti-DDoS: Game Arbor Shield illimité</li>
              </ul>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={handleStartDeploy}
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-xl text-xs shadow-lg shadow-cyan-600/20 cursor-pointer"
              >
                Lancer le Déploiement Immédiat
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="py-8 space-y-6 text-center">
            <div className="w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mx-auto animate-pulse">
              <RotateCw className="w-8 h-8 animate-spin" />
            </div>

            <div>
              <h4 className="text-base font-bold text-slate-100">
                Instanciation de votre Serveur Nova Life...
              </h4>
              <p className="text-xs text-cyan-400 font-mono mt-1">
                {deployStatusText}
              </p>
            </div>

            <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
              <div
                className="bg-gradient-to-r from-cyan-500 to-blue-600 h-full transition-all duration-500"
                style={{ width: `${deployProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
