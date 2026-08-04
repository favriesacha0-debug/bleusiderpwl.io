import React, { useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Zap,
  Code,
  Shield,
  FileText,
  DollarSign,
  UserCheck,
  AlertTriangle,
  Copy,
  Check
} from 'lucide-react';
import { ChatMessage } from '../types';

interface AIAssistantTabProps {
  serverContext: any;
}

export const AIAssistantTab: React.FC<AIAssistantTabProps> = ({ serverContext }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm0',
      sender: 'AI',
      text: "Bonjour ! Je suis **NovaBot Admin AI**, votre assistant virtuel pour la gestion de votre serveur **Nova Life RP**.\n\nComment puis-je vous aider aujourd'hui ? Je peux générer des règles de serveur, optimiser vos salaires RP, créer des annonces Discord ou vous aider à corriger des bugs de scripts !",
      timestamp: 'Maintenant',
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const quickPrompts = [
    {
      label: '⚙️ Config server.ini 64 slots',
      prompt: 'Génère un exemple de fichier server.ini complet et parfaitement optimisé pour un serveur Nova Life RP de 64 joueurs.',
    },
    {
      label: '📜 Règlement RP FearRP & NoPainRP',
      prompt: 'Rédige une section claire de règlement RP sur le FearRP, le NoPainRP et le WinRP pour notre serveur Nova Life.',
    },
    {
      label: '⚖️ Équilibrer les salaires et l\'économie',
      prompt: 'Donne-moi un guide complet d\'équilibrage économique pour Nova Life RP : salaires conseillés pour la Police, le SAMU, les Civils et le prix conseillé des voitures et maisons.',
    },
    {
      label: '🚨 Annonce Discord Braquage Banque',
      prompt: 'Rédige une annonce Discord stylisée et attrayante pour annoncer un grand événement de Braquage de la Banque Centrale sur notre serveur Nova Life.',
    },
    {
      label: '🛠️ Résoudre un crash de script SQLite',
      prompt: 'Que faire en cas d\'erreur de verrouillage de la base de données SQLite sur Nova Life RP ? Donne-moi les étapes de résolution.',
    },
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const promptText = textToSend || inputPrompt;
    if (!promptText.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'USER',
      text: promptText,
      timestamp: new Date().toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputPrompt('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: promptText,
          context: serverContext,
        }),
      });

      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: 'AI',
        text:
          data.response ||
          "Désolé, je n'ai pas pu générer de réponse pour le moment. Vérifiez que la clé GEMINI_API_KEY est bien disponible dans les secrets de l'application.",
        timestamp: new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          sender: 'AI',
          text: "⚠️ Une erreur s'est produite lors de la connexion à l'IA Gemini. Merci de vérifier vos secrets.",
          timestamp: 'Erreur',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Bot className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              NovaBot Admin IA
              <span className="px-2 py-0.5 text-[10px] rounded bg-cyan-500/20 text-cyan-300 font-mono">
                Gemini 3.6 Flash
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Assistant IA pour la configuration, les conseils d'administration et la résolution de bugs Nova Life.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(qp.prompt)}
            disabled={loading}
            className="bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-colors cursor-pointer shrink-0 disabled:opacity-50"
          >
            {qp.label}
          </button>
        ))}
      </div>

      {/* Chat Messages Stream */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 h-[480px] overflow-y-auto space-y-4 shadow-inner">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 max-w-3xl ${
              msg.sender === 'USER' ? 'ml-auto flex-row-reverse' : ''
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                msg.sender === 'USER'
                  ? 'bg-blue-600 text-white font-bold text-xs'
                  : 'bg-cyan-950 border border-cyan-800 text-cyan-400'
              }`}
            >
              {msg.sender === 'USER' ? 'VOUS' : <Bot className="w-4 h-4" />}
            </div>

            {/* Message Box */}
            <div
              className={`p-4 rounded-2xl text-xs leading-relaxed space-y-2 relative group ${
                msg.sender === 'USER'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none shadow-xl'
              }`}
            >
              <div className="whitespace-pre-wrap font-sans">{msg.text}</div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[10px] opacity-70">
                <span>{msg.timestamp}</span>
                {msg.sender === 'AI' && (
                  <button
                    onClick={() => copyToClipboard(msg.text, msg.id)}
                    className="hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === msg.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copier</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3 text-cyan-400 text-xs font-mono animate-pulse">
            <Bot className="w-5 h-5 text-cyan-400" />
            <span>NovaBot réfléchit à votre réponse...</span>
          </div>
        )}
      </div>

      {/* Input Prompt Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          placeholder="Posez votre question à NovaBot (ex: Comment régler un bug de spawn de véhicule Nova Life ?)..."
          disabled={loading}
          className="flex-1 bg-slate-900 border border-slate-800 text-slate-100 text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-500 shadow-inner"
        />

        <button
          type="submit"
          disabled={loading || !inputPrompt.trim()}
          className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-40 text-white font-semibold text-xs px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-cyan-600/20 transition-all cursor-pointer"
        >
          <span>Envoyer</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
