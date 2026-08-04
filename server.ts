import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import {
  loadNovaLifeConfig,
  saveNovaLifeConfig,
  listPlugins,
  listBackups,
  serverPath,
  loadPlayers,
  giveMoney,
  healPlayer,
  revivePlayer,
  readGameLog,
  serverRunning,
  startServerProc,
  stopServerProc,
  restartServerProc,
  serverStatus,
  listAdminAccounts,
  setAdminLevel,
} from "./novalife";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 8081;

  app.use(express.json());

  // --- Pilotage du vrai dossier du serveur Nova Life (ze bi) ---
  app.get("/api/server/info", (req, res) => {
    try {
      res.json({
        config: loadNovaLifeConfig(),
        path: serverPath(),
        plugins: listPlugins(),
        backups: listBackups(),
      });
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  app.post("/api/server/config", (req, res) => {
    try {
      const cfg = loadNovaLifeConfig();
      const merged = { ...cfg, ...(req.body || {}) };
      saveNovaLifeConfig(merged);
      res.json({ ok: true, config: loadNovaLifeConfig() });
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  // --- Synchronisation réelle avec le jeu (vrais joueurs, argent, logs) ---
  app.get("/api/players", (req, res) => {
    try {
      res.json({ players: loadPlayers() });
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  app.post("/api/players/give", (req, res) => {
    try {
      const { id, amount, target } = req.body || {};
      const amt = Math.round(Number(amount) || 0);
      if (!id || amt === 0) {
        return res.status(400).json({ ok: false, error: "id et montant requis." });
      }
      res.json(giveMoney(String(id), amt, target === "bank" || target === "cash" ? target : "both"));
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  app.post("/api/players/heal", (req, res) => {
    try {
      const { id } = req.body || {};
      if (!id) {
        return res.status(400).json({ ok: false, error: "id requis." });
      }
      res.json(healPlayer(String(id)));
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  app.post("/api/players/revive", (req, res) => {
    try {
      const { id } = req.body || {};
      if (!id) {
        return res.status(400).json({ ok: false, error: "id requis." });
      }
      res.json(revivePlayer(String(id)));
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  app.get("/api/plugins", (req, res) => {
    try {
      res.json({ plugins: listPlugins() });
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  app.get("/api/game/logs", (req, res) => {
    try {
      const n = Math.min(Number(req.query.lines) || 50, 500);
      res.json({ logs: readGameLog(n) });
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  // --- Contrôle du processus serveur de jeu (start / stop / restart / statut) ---
  app.get("/api/game/status", (req, res) => {
    try {
      res.json({ status: serverStatus() });
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  app.post("/api/game/start", (req, res) => {
    try {
      res.json(startServerProc());
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  app.post("/api/game/stop", (req, res) => {
    try {
      res.json(stopServerProc());
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  app.post("/api/game/restart", (req, res) => {
    try {
      res.json(restartServerProc());
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  // --- Permissions admin directes (Accounts.AdminLevel) ---
  app.get("/api/admin/accounts", (req, res) => {
    try {
      res.json({ accounts: listAdminAccounts() });
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  app.post("/api/admin/level", (req, res) => {
    try {
      const { username, level } = req.body || {};
      const lvl = Math.max(0, Math.min(15, Math.round(Number(level) || 0)));
      if (!username) {
        return res.status(400).json({ ok: false, error: "username requis." });
      }
      res.json(setAdminLevel(String(username), lvl));
    } catch (error: any) {
      res.status(500).json({ error: String(error?.message || error) });
    }
  });

  // Gemini AI endpoint for Nova Life Server Admin Assistant
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, context } = req.body;

      if (!message) {
        return res.status(400).json({ error: "Le message est requis." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "Clé API Gemini non configurée dans process.env.GEMINI_API_KEY",
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const systemInstruction = `Tu es "NovaBot Admin AI", un assistant spécialisé et expert dans l'administration, le paramétrage et la gestion des serveurs de jeu Nova Life RP.
Tu réponds en français de façon claire, technique, courtoise et immédiatement utile pour un administrateur ou fondateur de serveur Nova Life.

Tes compétences principales :
1. Résolution de bugs et crashs serveur Nova Life RP (analyses de logs, conflits de scripts, problèmes de BDD SQLite/MySQL).
2. Configuration de fichiers server.ini, economy.json, jobs.json, whitelist.json, permissions.ini.
3. Conseils d'équilibrage de l'économie RP (salaires, prix des véhicules, taxes de la banque centrale, drogues, braquages).
4. Rédaction de règles de serveur RP (Discord et In-Game), annonces d'évènements, messages d'avertissement et modèles de réponses aux demandes de débannissement (unban tickets).
5. Guide d'utilisation des commandes RCON Nova Life (ex: setmoney, teleport, kick, ban, saveworld, setjob, spawnitem).

Contexte actuel du serveur communiqué :
${JSON.stringify(context || {})}

Sois précis, formate ton texte en markdown avec des blocs de code explicites quand tu donnes des commandes ou configurations.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: message,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      return res.json({ response: response.text });
    } catch (error: any) {
      console.error("Erreur API AI:", error);
      return res.status(500).json({
        error: "Erreur lors de la communication avec l'assistant AI Nova Life.",
        details: error?.message || String(error),
      });
    }
  });

  // Healthcheck endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "NovaHost Server Engine" });
  });

  // Vite middleware for dev or static files for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[NovaHost] Serveur démarré sur http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Échec du démarrage de NovaHost Server:", err);
});
