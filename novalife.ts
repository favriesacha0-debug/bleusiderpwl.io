import fs from "fs";
import path from "path";
import os from "os";
import { execFileSync, spawn } from "child_process";

const PYTHON = process.env.NOLIFE_PYTHON || "python";

export interface NovaLifeServerConfig {
  serverName: string;
  serverDescription: string;
  maxPlayers: number;
  serverPassword: string;
  rconPassword: string;
  startingMoneyCash: number;
  startingMoneyBank: number;
  dayDurationMinutes: number;
  nightDurationMinutes: number;
  taxRatePercent: number;
  policeSalary: number;
  emsSalary: number;
  civilianMinWage: number;
  pvpMode: string;
  weatherSync: boolean;
  voiceDistanceMeters: number;
  whitelistEnabled: boolean;
  autoSaveIntervalMinutes: number;
  autoRestartTime: string;
}

interface ServerJson {
  serverName: string;
  serverListName?: string;
  serverSlot: number;
  serverPort: number;
  queryPort: number;
  steamPort: number;
  isPublicServer: boolean;
  useAdminPinAuth: boolean;
  isWhitelisted: boolean;
  autoSaveIntervalSeconds: number;
  serverFramerate: number;
}

interface RoleplayJson {
  startBank: number;
}

function serverRoot(): string {
  const envPath = process.env.NOLIFE_SERVER_PATH;
  if (envPath) return envPath;
  return path.join(process.cwd(), "Servers", "ze bi");
}

function readJson<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
  } catch {
    return fallback;
  }
}

function writeJson(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 4), "utf-8");
}

export function loadNovaLifeConfig(): NovaLifeServerConfig {
  const root = serverRoot();
  const server = readJson<ServerJson>(path.join(root, "Config", "server.json"), {
    serverName: "ze bi",
    serverSlot: 32,
    serverPort: 8080,
    queryPort: 27015,
    steamPort: 27016,
    isPublicServer: false,
    useAdminPinAuth: false,
    isWhitelisted: false,
    autoSaveIntervalSeconds: 1800,
    serverFramerate: 60,
  });
  const roleplay = readJson<RoleplayJson>(path.join(root, "Config", "roleplay.json"), {
    startBank: 0,
  });

  return {
    serverName: server.serverName.trim() || "ze bi",
    serverDescription: server.serverListName || "",
    maxPlayers: server.serverSlot,
    serverPassword: "",
    rconPassword: "",
    startingMoneyCash: 10000,
    startingMoneyBank: roleplay.startBank || 0,
    dayDurationMinutes: 45,
    nightDurationMinutes: 15,
    taxRatePercent: 8,
    policeSalary: 2800,
    emsSalary: 2600,
    civilianMinWage: 1200,
    pvpMode: "SAFE_ZONES_ONLY",
    weatherSync: true,
    voiceDistanceMeters: 15,
    whitelistEnabled: server.isWhitelisted,
    autoSaveIntervalMinutes: Math.round(server.autoSaveIntervalSeconds / 60),
    autoRestartTime: "04:00",
  };
}

export function saveNovaLifeConfig(cfg: NovaLifeServerConfig): void {
  const root = serverRoot();
  const serverPath = path.join(root, "Config", "server.json");
  const roleplayPath = path.join(root, "Config", "roleplay.json");

  const server = readJson<ServerJson>(serverPath, {} as ServerJson);
  const roleplay = readJson<RoleplayJson>(roleplayPath, {} as RoleplayJson);

  writeJson(serverPath, {
    ...server,
    serverName: cfg.serverName,
    serverListName: cfg.serverDescription,
    serverSlot: cfg.maxPlayers,
    isWhitelisted: cfg.whitelistEnabled,
    autoSaveIntervalSeconds: cfg.autoSaveIntervalMinutes * 60,
  });

  writeJson(roleplayPath, {
    ...roleplay,
    startBank: cfg.startingMoneyBank,
  });
}

export function listPlugins(): Array<{ name: string; type: string; sizeKB: number }> {
  const root = serverRoot();
  const pluginsDir = path.join(root, "Plugins");
  if (!fs.existsSync(pluginsDir)) return [];
  return fs.readdirSync(pluginsDir).map((entry) => {
    const full = path.join(pluginsDir, entry);
    const stat = fs.statSync(full);
    return {
      name: entry,
      type: stat.isDirectory() ? "folder" : "dll",
      sizeKB: stat.isDirectory() ? 0 : Math.round(stat.size / 1024),
    };
  });
}

export function listBackups(): Array<{ name: string; sizeKB: number; modified: string }> {
  const root = serverRoot();
  const backupsDir = path.join(root, "Backups");
  if (!fs.existsSync(backupsDir)) return [];
  return fs.readdirSync(backupsDir)
    .filter((entry) => entry.toLowerCase().endsWith(".db"))
    .map((entry) => {
      const full = path.join(backupsDir, entry);
      const stat = fs.statSync(full);
      return {
        name: entry,
        sizeKB: Math.round(stat.size / 1024),
        modified: stat.mtime.toISOString(),
      };
    })
    .sort((a, b) => (a.modified < b.modified ? 1 : -1));
}

export function serverPath(): string {
  return serverRoot();
}

function dbFilePath(): string {
  return path.join(serverRoot(), "life.db");
}

export interface RealPlayer {
  id: string;
  username: string;
  fullName: string;
  money: number;
  bank: number;
  health: number;
  level: number;
}

function runPythonScript(script: string, dbPath: string): string {
  const tmp = path.join(os.tmpdir(), `nvl_sync_${Date.now()}.py`);
  fs.writeFileSync(tmp, script, "utf-8");
  try {
    return execFileSync(PYTHON, [tmp, dbPath], { encoding: "utf-8", timeout: 15000 });
  } finally {
    try {
      fs.unlinkSync(tmp);
    } catch {
      // ignore
    }
  }
}

export function loadPlayers(): RealPlayer[] {
  const script = [
    "import sqlite3, json, sys",
    "db = sys.argv[1]",
    "conn = sqlite3.connect(db)",
    "cur = conn.cursor()",
    "cur.execute(\"SELECT ch.Id, a.Username, ch.Firstname, ch.Lastname, ch.Money, ch.Bank, ch.Health, ch.Level FROM Characters ch LEFT JOIN Accounts a ON a.Id = ch.AccountId ORDER BY ch.LastName ASC\")",
    "out = [{\"id\": str(r[0]), \"username\": r[1] or \"\", \"fullName\": ((r[2] or \"\") + \" \" + (r[3] or \"\")).strip(), \"money\": r[4] or 0, \"bank\": r[5] or 0, \"health\": r[6] or 100, \"level\": r[7] or 1} for r in cur.fetchall()]",
    "conn.close()",
    "print(json.dumps(out, ensure_ascii=False))",
  ].join("\n");
  const output = runPythonScript(script, dbFilePath());
  const lines = output.trim().split(/\r?\n/);
  const jsonLine = lines[lines.length - 1] || "[]";
  return JSON.parse(jsonLine) as RealPlayer[];
}

export interface GiveResult {
  ok: boolean;
  message: string;
}

type MoneyTarget = "cash" | "bank" | "both";

export function giveMoney(characterId: string, amount: number, target: MoneyTarget = "both"): GiveResult {
  const setClause =
    target === "cash" ? "Money = Money + ?" :
    target === "bank" ? "Bank = Bank + ?" :
    "Money = Money + ?, Bank = Bank + ?";
  const script = [
    "import sqlite3, sys",
    "db = sys.argv[1]",
    "conn = sqlite3.connect(db)",
    "cur = conn.cursor()",
    "cur.execute(\"SELECT Id, Firstname, Lastname FROM Characters WHERE Id = ?\", (sys.argv[2],))",
    "row = cur.fetchone()",
    "if row is None:",
    "    print('PLAYER_NOT_FOUND')",
    "    sys.exit(0)",
    `cur.execute(\"UPDATE Characters SET ${setClause} WHERE Id = ?\", (float(sys.argv[3]), float(sys.argv[3]), sys.argv[2]))`,
    "conn.commit()",
    "conn.close()",
    "print('OK')",
  ].join("\n");
  const tmp = path.join(os.tmpdir(), `nvl_sync_${Date.now()}.py`);
  fs.writeFileSync(tmp, script, "utf-8");
  try {
    const output = execFileSync(PYTHON, [tmp, dbFilePath(), characterId, String(amount)], {
      encoding: "utf-8",
      timeout: 15000,
    }).trim();
    if (output.includes("PLAYER_NOT_FOUND")) {
      return { ok: false, message: "Personnage introuvable." };
    }
    const label = target === "cash" ? "liquide" : target === "bank" ? "banque" : "liquide + banque";
    const sign = amount >= 0 ? "+" : "";
    return { ok: true, message: `Argent (${label}): ${sign}$${amount}` };
  } catch (e: any) {
    return { ok: false, message: String(e?.stderr || e?.message) };
  } finally {
    try {
      fs.unlinkSync(tmp);
    } catch {
      // ignore
    }
  }
}

export function healPlayer(characterId: string): GiveResult {
  const script = [
    "import sqlite3, sys",
    "db = sys.argv[1]",
    "conn = sqlite3.connect(db)",
    "cur = conn.cursor()",
    "cur.execute(\"UPDATE Characters SET Health = 100, Hunger = 100, Thirst = 100, HasBCR = 0, HasCode = 0, PrisonTime = 0 WHERE Id = ?\", (sys.argv[2],))",
    "conn.commit()",
    "conn.close()",
    "print('OK')",
  ].join("\n");
  const tmp = path.join(os.tmpdir(), `nvl_sync_${Date.now()}.py`);
  fs.writeFileSync(tmp, script, "utf-8");
  try {
    execFileSync(PYTHON, [tmp, dbFilePath(), characterId], { encoding: "utf-8", timeout: 15000 });
    return { ok: true, message: "Vie, faim, soif restaurées à 100% - état de mort annulé" };
  } catch (e: any) {
    return { ok: false, message: String(e?.stderr || e?.message) };
  } finally {
    try {
      fs.unlinkSync(tmp);
    } catch {
      // ignore
    }
  }
}

export function revivePlayer(characterId: string): GiveResult {
  const script = [
    "import sqlite3, sys",
    "db = sys.argv[1]",
    "conn = sqlite3.connect(db)",
    "cur = conn.cursor()",
    "cur.execute(\"UPDATE Characters SET Health = 100, Hunger = 100, Thirst = 100, HasBCR = 0, HasCode = 0, PrisonTime = 0 WHERE Id = ?\", (sys.argv[2],))",
    "conn.commit()",
    "conn.close()",
    "print('OK')",
  ].join("\n");
  const tmp = path.join(os.tmpdir(), `nvl_sync_${Date.now()}.py`);
  fs.writeFileSync(tmp, script, "utf-8");
  try {
    execFileSync(PYTHON, [tmp, dbFilePath(), characterId], { encoding: "utf-8", timeout: 15000 });
    return { ok: true, message: "Joueur réanimé : vie 100%, état de mort annulé (revive)" };
  } catch (e: any) {
    return { ok: false, message: String(e?.stderr || e?.message) };
  } finally {
    try {
      fs.unlinkSync(tmp);
    } catch {
      // ignore
    }
  }
}

export function readGameLog(lines: number = 50): string[] {
  const gameRoot = path.dirname(path.dirname(serverRoot()));
  const logFile = path.join(gameRoot, "Server.log");
  if (!fs.existsSync(logFile)) return ["(Aucun log serveur trouvé)"];
  const content = fs.readFileSync(logFile, "utf-8");
  const allLines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  return allLines.slice(-lines);
}

// --- Contrôle du processus serveur (démarrer / arrêter / redémarrer) ---

let serverHandle: { proc: import("child_process").ChildProcess; startedAt: number } | null = null;

function findDedicatedPid(): number | null {
  try {
    const out = execFileSync(
      "powershell",
      [
        "-NoProfile",
        "-Command",
        "Get-CimInstance Win32_Process -Filter \"Name='Nova-Life.exe'\" | Where-Object { $_.CommandLine -like '*-startServer*' } | Select-Object -First 1 -ExpandProperty ProcessId",
      ],
      { encoding: "utf-8", timeout: 10000 }
    );
    const pid = Number(out.trim());
    return Number.isInteger(pid) && pid > 0 ? pid : null;
  } catch {
    return null;
  }
}

export function serverRunning(): boolean {
  if (serverHandle?.proc && serverHandle.proc.exitCode === null) return true;
  serverHandle = null;
  return findDedicatedPid() !== null;
}

export function startServerProc(): { ok: boolean; message: string } {
  if (serverRunning()) {
    return { ok: false, message: "Le serveur est déjà en cours d'exécution." };
  }
  const gameRoot = path.dirname(path.dirname(serverRoot()));
  const exe = path.join(gameRoot, "Nova-Life.exe");
  if (!fs.existsSync(exe)) {
    return { ok: false, message: `Binaire Nova-Life.exe introuvable : ${exe}` };
  }
  const proc = spawn(
    exe,
    ["-batchmode", "-nographics", "-startServer", path.basename(serverRoot()), "-logFile", "Server.log"],
    {
      cwd: gameRoot,
      detached: false,
      stdio: "ignore",
      windowsHide: true,
    }
  );
  serverHandle = { proc, startedAt: Date.now() };
  proc.on("exit", () => {
    serverHandle = null;
  });
  return { ok: true, message: `Serveur Nova Life démarré (PID ${proc.pid}).` };
}

export function stopServerProc(): { ok: boolean; message: string } {
  const pid = serverHandle?.proc && serverHandle.proc.exitCode === null
    ? serverHandle.proc.pid
    : findDedicatedPid();
  if (!pid) {
    return { ok: false, message: "Aucun serveur en cours d'exécution." };
  }
  stopPid(pid);
  serverHandle = null;
  return { ok: true, message: `Serveur arrêté (PID ${pid}).` };
}

export function restartServerProc(): { ok: boolean; message: string } {
  const wasRunning = serverRunning();
  if (wasRunning) {
    stopServerProc();
  }
  const start = startServerProc();
  return { ok: start.ok, message: `Serveur redémarré. ${start.message}` };
}

function stopPid(pid: number) {
  try {
    execFileSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" });
  } catch {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      // ignore
    }
  }
}

export function serverStatus(): {
  running: boolean;
  pid: number | null;
  startedAt: number | null;
  uptimeSeconds: number;
} {
  const running = serverRunning();
  let pid: number | null = null;
  let startedAt: number | null = null;
  let uptimeSeconds = 0;
  if (serverHandle?.proc && serverHandle.proc.exitCode === null) {
    pid = serverHandle.proc.pid;
    startedAt = serverHandle.startedAt;
    uptimeSeconds = Math.round((Date.now() - serverHandle.startedAt) / 1000);
  } else {
    pid = findDedicatedPid();
    if (pid) {
      try {
        const ps = execFileSync(
          "powershell",
          [
            "-NoProfile",
            "-Command",
            `(Get-Process -Id ${pid} -ErrorAction SilentlyContinue).StartTime.ToUniversalTime().ToString('o')`,
          ],
          { encoding: "utf-8", timeout: 10000 }
        );
        const iso = ps.trim();
        const t = new Date(iso);
        if (!isNaN(t.getTime())) {
          startedAt = t.getTime();
          uptimeSeconds = Math.round((Date.now() - startedAt) / 1000);
        }
      } catch {
        // ignore
      }
    }
  }
  return { running, pid, startedAt, uptimeSeconds };
}

// --- Permissions admin directes (Accounts.AdminLevel dans life.db) ---

export interface AdminAccount {
  accountId: number;
  username: string;
  steamId: string;
  adminLevel: number;
  admin?: string | null;
}

export function listAdminAccounts(): AdminAccount[] {
  const script = [
    "import sqlite3, sys",
    "db = sys.argv[1]",
    "conn = sqlite3.connect(db)",
    "cur = conn.cursor()",
    "cur.execute('SELECT Id, Username, SteamId, AdminLevel, Admin FROM Accounts')",
    "for r in cur.fetchall():",
    "    print('%d|%s|%s|%d|%s' % (r[0], r[1], r[2], r[3] or 0, r[4] if r[4] else 'None'))",
    "conn.close()",
  ].join("\n");
  const tmp = path.join(os.tmpdir(), `nvl_admins_${Date.now()}.py`);
  fs.writeFileSync(tmp, script, "utf-8");
  try {
    const out = execFileSync(PYTHON, [tmp, dbFilePath()], { encoding: "utf-8", timeout: 15000 });
    return out
      .trim()
      .split(/\r?\n/)
      .filter((l) => l.includes("|"))
      .map((line) => {
        const [a, u, s, lvl, adm] = line.split("|");
        return {
          accountId: Number(a),
          username: u,
          steamId: s,
          adminLevel: Number(lvl),
          admin: adm === "None" ? null : adm,
        };
      });
  } catch (e: any) {
    throw new Error(String(e?.stderr || e?.message));
  } finally {
    try {
      fs.unlinkSync(tmp);
    } catch {
      // ignore
    }
  }
}

export function setAdminLevel(username: string, level: number): { ok: boolean; message: string } {
  const script = [
    "import sqlite3, sys",
    "db = sys.argv[1]",
    "conn = sqlite3.connect(db)",
    "cur = conn.cursor()",
    "cur.execute('UPDATE Accounts SET AdminLevel = ? WHERE LOWER(Username) = LOWER(?)', (int(sys.argv[3]), sys.argv[2]))",
    "conn.commit()",
    "print('OK' if cur.rowcount else 'NOT_FOUND')",
    "conn.close()",
  ].join("\n");
  const tmp = path.join(os.tmpdir(), `nvl_perm_${Date.now()}.py`);
  fs.writeFileSync(tmp, script, "utf-8");
  try {
    const out = execFileSync(PYTHON, [tmp, dbFilePath(), username, String(level)], {
      encoding: "utf-8",
      timeout: 15000,
    });
    if (out.trim() === "NOT_FOUND") {
      return { ok: false, message: `Aucun compte '${username}' trouvé.` };
    }
    return { ok: true, message: `AdminLevel ${level} appliqué à '${username}'.` };
  } catch (e: any) {
    return { ok: false, message: String(e?.stderr || e?.message) };
  } finally {
    try {
      fs.unlinkSync(tmp);
    } catch {
      // ignore
    }
  }
}
