import fs from "fs";
import path from "path";
import os from "os";
import { execFileSync, spawn } from "child_process";

const PYTHON = process.env.NOLIFE_PYTHON || "python";


// ===============================
// TYPES CONFIG NOVA LIFE
// ===============================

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


// ===============================
// CHEMIN DU SERVEUR
// ===============================

export function serverRoot(): string {

  const envPath = process.env.NOLIFE_SERVER_PATH;

  if (envPath) {
    return envPath;
  }

  return path.join(
    process.cwd(),
    "Servers",
    "ze bi"
  );
}


// ===============================
// LECTURE / ECRITURE JSON
// ===============================

function readJson<T>(
  filePath: string,
  fallback: T
): T {

  try {

    if (!fs.existsSync(filePath)) {
      return fallback;
    }

    return JSON.parse(
      fs.readFileSync(filePath, "utf-8")
    ) as T;

  } catch {

    return fallback;

  }
}



function writeJson(
  filePath: string,
  data: unknown
): void {


  const folder = path.dirname(filePath);


  if (!fs.existsSync(folder)) {

    fs.mkdirSync(folder, {
      recursive: true
    });

  }


  fs.writeFileSync(
    filePath,
    JSON.stringify(
      data,
      null,
      4
    ),
    "utf-8"
  );

}



// ===============================
// CHARGER CONFIG NOVA LIFE
// ===============================

export function loadNovaLifeConfig(): NovaLifeServerConfig {


  const root = serverRoot();


  const server = readJson<ServerJson>(
    path.join(
      root,
      "Config",
      "server.json"
    ),
    {

      serverName: "Nova Life RP",

      serverSlot: 32,

      serverPort: 8080,

      queryPort: 27015,

      steamPort: 27016,

      isPublicServer: false,

      useAdminPinAuth: false,

      isWhitelisted: false,

      autoSaveIntervalSeconds: 1800,

      serverFramerate: 60

    }
  );



  const roleplay = readJson<RoleplayJson>(
    path.join(
      root,
      "Config",
      "roleplay.json"
    ),
    {
      startBank: 0
    }
  );



  return {

    serverName:
      server.serverName.trim()
      || "Nova Life RP",


    serverDescription:
      server.serverListName || "",


    maxPlayers:
      server.serverSlot,


    serverPassword:
      "",


    rconPassword:
      "",



    startingMoneyCash:
      10000,


    startingMoneyBank:
      roleplay.startBank || 0,



    dayDurationMinutes:
      45,


    nightDurationMinutes:
      15,



    taxRatePercent:
      8,



    policeSalary:
      2800,


    emsSalary:
      2600,


    civilianMinWage:
      1200,



    pvpMode:
      "SAFE_ZONES_ONLY",



    weatherSync:
      true,



    voiceDistanceMeters:
      15,



    whitelistEnabled:
      server.isWhitelisted,



    autoSaveIntervalMinutes:
      Math.round(
        server.autoSaveIntervalSeconds / 60
      ),



    autoRestartTime:
      "04:00"

  };

}



// ===============================
// SAUVEGARDER CONFIG
// ===============================

export function saveNovaLifeConfig(
  cfg: NovaLifeServerConfig
): void {


  const root = serverRoot();


  const serverFile =
    path.join(
      root,
      "Config",
      "server.json"
    );


  const roleplayFile =
    path.join(
      root,
      "Config",
      "roleplay.json"
    );



  const server =
    readJson<ServerJson>(
      serverFile,
      {} as ServerJson
    );


  const roleplay =
    readJson<RoleplayJson>(
      roleplayFile,
      {} as RoleplayJson
    );



  writeJson(
    serverFile,
    {

      ...server,

      serverName:
        cfg.serverName,


      serverListName:
        cfg.serverDescription,


      serverSlot:
        cfg.maxPlayers,


      isWhitelisted:
        cfg.whitelistEnabled,


      autoSaveIntervalSeconds:
        cfg.autoSaveIntervalMinutes * 60

    }
  );



  writeJson(
    roleplayFile,
    {

      ...roleplay,

      startBank:
        cfg.startingMoneyBank

    }
  );

}



// ===============================
// CHEMIN DATABASE
// ===============================

export function dbFilePath(): string {

  return path.join(
    serverRoot(),
    "life.db"
  );

}// ===============================
// JOUEURS NOVA LIFE
// ===============================

export interface RealPlayer {

  id: string;

  username: string;

  fullName: string;

  money: number;

  bank: number;

  health: number;

  level: number;

}



// ===============================
// EXECUTION PYTHON SQLITE
// ===============================

function runPythonScript(
  script: string,
  dbPath: string
): string {


  const tmp =
    path.join(
      os.tmpdir(),
      `nvl_${Date.now()}.py`
    );


  fs.writeFileSync(
    tmp,
    script,
    "utf-8"
  );


  try {

    return execFileSync(
      PYTHON,
      [
        tmp,
        dbPath
      ],
      {
        encoding: "utf-8",
        timeout: 15000
      }
    );


  } finally {


    try {

      fs.unlinkSync(tmp);

    } catch {}

  }

}



// ===============================
// LISTE DES JOUEURS
// ===============================

export function loadPlayers(): RealPlayer[] {


  const script = `

import sqlite3
import json
import sys


db = sys.argv[1]


conn = sqlite3.connect(db)

cur = conn.cursor()


cur.execute("""
SELECT
ch.Id,
a.Username,
ch.Firstname,
ch.Lastname,
ch.Money,
ch.Bank,
ch.Health,
ch.Level

FROM Characters ch

LEFT JOIN Accounts a
ON a.Id = ch.AccountId

ORDER BY ch.Lastname ASC

""")


players = []


for r in cur.fetchall():

    players.append({

        "id": str(r[0]),

        "username": r[1] or "",

        "fullName":
            ((r[2] or "") + " " + (r[3] or "")).strip(),

        "money": r[4] or 0,

        "bank": r[5] or 0,

        "health": r[6] or 100,

        "level": r[7] or 1

    })


conn.close()


print(
    json.dumps(
        players,
        ensure_ascii=False
    )
)

`;



  const result =
    runPythonScript(
      script,
      dbFilePath()
    );



  return JSON.parse(
    result.trim()
  ) as RealPlayer[];

}




// ===============================
// RESULTAT ACTION ADMIN
// ===============================

export interface GiveResult {

  ok: boolean;

  message: string;

}



type MoneyTarget =
  | "cash"
  | "bank"
  | "both";




// ===============================
// DONNER ARGENT
// ===============================

export function giveMoney(
  characterId: string,
  amount: number,
  target: MoneyTarget = "both"
): GiveResult {



  let query = "";



  if (target === "cash") {

    query =
      "Money = Money + ?";

  }


  else if (target === "bank") {

    query =
      "Bank = Bank + ?";

  }


  else {

    query =
      "Money = Money + ?, Bank = Bank + ?";

  }



  const script = `

import sqlite3
import sys


db = sys.argv[1]

player = sys.argv[2]

amount = float(sys.argv[3])


conn = sqlite3.connect(db)

cur = conn.cursor()



cur.execute(
"SELECT Id FROM Characters WHERE Id=?",
(player,)
)


if cur.fetchone() is None:

    print("NOT_FOUND")

    exit()



cur.execute(
"UPDATE Characters SET ${query} WHERE Id=?",
(amount, amount, player)
)


conn.commit()

conn.close()


print("OK")

`;



  try {


    const output =
      runPythonScript(
        script,
        dbFilePath()
      );



    if(output.includes("NOT_FOUND")) {

      return {

        ok:false,

        message:
          "Joueur introuvable."

      };

    }



    return {

      ok:true,

      message:
        `Argent ajouté : $${amount}`

    };


  } catch(e:any) {


    return {

      ok:false,

      message:
        String(e.message)

    };

  }

}




// ===============================
// HEAL JOUEUR
// ===============================

export function healPlayer(
  characterId:string
):GiveResult {



const script = `

import sqlite3
import sys


db=sys.argv[1]

id=sys.argv[2]


conn=sqlite3.connect(db)

cur=conn.cursor()



cur.execute("""
UPDATE Characters

SET

Health=100,
Hunger=100,
Thirst=100,
HasBCR=0,
HasCode=0,
PrisonTime=0

WHERE Id=?

""",(id,))


conn.commit()

conn.close()


print("OK")

`;



try {


runPythonScript(
script,
dbFilePath()
);



return {

ok:true,

message:
"Joueur soigné."

};


}

catch(e:any){


return {

ok:false,

message:String(e.message)

};


}

}




// ===============================
// REVIVE JOUEUR
// ===============================

export function revivePlayer(
characterId:string
):GiveResult {


return healPlayer(characterId);

}// ===============================
// PLUGINS NOVA LIFE
// ===============================

export interface PluginInfo {

  name: string;

  type: string;

  sizeKB: number;

}



export function listPlugins(): PluginInfo[] {


  const pluginsPath =
    path.join(
      serverRoot(),
      "Plugins"
    );


  if (!fs.existsSync(pluginsPath)) {

    return [];

  }



  return fs.readdirSync(
    pluginsPath
  ).map(file => {


    const full =
      path.join(
        pluginsPath,
        file
      );


    const stat =
      fs.statSync(full);



    return {

      name:file,

      type:
        stat.isDirectory()
        ? "folder"
        : "dll",


      sizeKB:
        stat.isDirectory()
        ? 0
        : Math.round(
            stat.size / 1024
          )

    };


  });

}



// ===============================
// BACKUPS DATABASE
// ===============================

export interface BackupInfo {

  name:string;

  sizeKB:number;

  modified:string;

}



export function listBackups(): BackupInfo[] {


  const backupPath =
    path.join(
      serverRoot(),
      "Backups"
    );



  if(!fs.existsSync(backupPath)) {

    return [];

  }



  return fs.readdirSync(
    backupPath
  )

  .filter(
    f =>
    f.toLowerCase()
    .endsWith(".db")
  )

  .map(file=>{


    const full =
      path.join(
        backupPath,
        file
      );


    const stat =
      fs.statSync(full);



    return {

      name:file,

      sizeKB:
        Math.round(
          stat.size / 1024
        ),

      modified:
        stat.mtime.toISOString()

    };


  })

  .sort(
    (a,b)=>
    a.modified < b.modified
    ? 1
    : -1
  );

}



// ===============================
// LOG SERVEUR
// ===============================

export function readGameLog(
  lines:number = 50
):string[] {



  const gameRoot =
    path.dirname(
      path.dirname(
        serverRoot()
      )
    );



  const logFile =
    path.join(
      gameRoot,
      "Server.log"
    );



  if(!fs.existsSync(logFile)) {


    return [
      "(Aucun log serveur trouvé)"
    ];

  }



  const content =
    fs.readFileSync(
      logFile,
      "utf-8"
    );



  const logs =
    content
    .split(/\r?\n/)
    .filter(
      l =>
      l.trim().length > 0
    );



  return logs.slice(
    -lines
  );

}



// ===============================
// INFOS CHEMIN SERVEUR
// ===============================

export function serverPath():string {

  return serverRoot();

}// ===============================
// CONTROLE PROCESSUS NOVA LIFE
// ===============================


let serverHandle:
{
  proc: import("child_process").ChildProcess;
  startedAt:number;
}
| null = null;



function findDedicatedPid():number | null {


  try {


    const output =
      execFileSync(
        "powershell",
        [
          "-NoProfile",
          "-Command",
          `
          Get-CimInstance Win32_Process -Filter "Name='Nova-Life.exe'" |
          Where-Object {
            $_.CommandLine -like '*-startServer*'
          } |
          Select-Object -First 1 -ExpandProperty ProcessId
          `
        ],
        {
          encoding:"utf-8",
          timeout:10000
        }
      );



    const pid =
      Number(
        output.trim()
      );



    return Number.isInteger(pid) && pid > 0
      ? pid
      : null;



  } catch {


    return null;


  }

}




// Vérifie si le serveur tourne

export function serverRunning():boolean {


  if(
    serverHandle &&
    serverHandle.proc.exitCode === null
  ) {

    return true;

  }



  serverHandle = null;



  return findDedicatedPid() !== null;


}





// ===============================
// START SERVER
// ===============================


export function startServerProc():
{
 ok:boolean;
 message:string;
}

{


  if(serverRunning()) {


    return {

      ok:false,

      message:
      "Le serveur est déjà lancé."

    };

  }




  const gameRoot =
    path.dirname(
      path.dirname(
        serverRoot()
      )
    );



  const exe =
    path.join(
      gameRoot,
      "Nova-Life.exe"
    );




  if(!fs.existsSync(exe)) {


    return {

      ok:false,

      message:
      "Nova-Life.exe introuvable : "
      + exe

    };

  }




  const proc =
    spawn(

      exe,

      [

        "-batchmode",

        "-nographics",

        "-startServer",

        path.basename(
          serverRoot()
        ),

        "-logFile",

        "Server.log"

      ],

      {

        cwd:gameRoot,

        detached:false,

        stdio:"ignore",

        windowsHide:true

      }

    );




  serverHandle =
  {

    proc,

    startedAt:
    Date.now()

  };





  proc.on(
    "exit",
    ()=>{

      serverHandle=null;

    }
  );





  return {


    ok:true,


    message:
    `Nova Life démarré PID ${proc.pid}`


  };

}




// ===============================
// STOP SERVER
// ===============================


function stopPid(pid:number){


  try {


    execFileSync(

      "taskkill",

      [

        "/PID",

        String(pid),

        "/T",

        "/F"

      ],

      {
        stdio:"ignore"
      }

    );


  } catch {


    try {


      process.kill(
        pid,
        "SIGKILL"
      );


    } catch {

      // rien

    }

  }

}





export function stopServerProc(){


  const pid =
    serverHandle &&
    serverHandle.proc.exitCode === null

    ?

    serverHandle.proc.pid

    :

    findDedicatedPid();




  if(!pid){


    return {

      ok:false,

      message:
      "Aucun serveur actif."

    };


  }





  stopPid(pid);



  serverHandle=null;




  return {

    ok:true,

    message:
    `Serveur arrêté PID ${pid}`

  };


}




// ===============================
// RESTART SERVER
// ===============================


export function restartServerProc(){


  if(serverRunning()) {


    stopServerProc();


  }



  return startServerProc();


}




// ===============================
// STATUT SERVEUR
// ===============================


export function serverStatus(){


  const running =
    serverRunning();



  let pid:number|null=null;

  let startedAt:number|null=null;

  let uptimeSeconds=0;




  if(
    serverHandle &&
    serverHandle.proc.exitCode===null
  ){


    pid =
      serverHandle.proc.pid;


    startedAt =
      serverHandle.startedAt;



    uptimeSeconds =
      Math.round(
        (
          Date.now()
          -
          startedAt

        ) / 1000
      );



  }

  else {


    pid =
      findDedicatedPid();


  }




  return {


    running,


    pid,


    startedAt,


    uptimeSeconds


  };


}// ======================================
// PARTIE 5/5
// PERMISSIONS ADMIN NOVA LIFE
// ======================================


export interface AdminAccount {

  accountId:number;

  username:string;

  steamId:string;

  adminLevel:number;

  admin:string|null;

}



// ======================================
// LISTE DES ADMINS
// ======================================


export function listAdminAccounts()
:AdminAccount[] {


const script = `

import sqlite3
import sys


db=sys.argv[1]


conn=sqlite3.connect(db)

cur=conn.cursor()



cur.execute("""
SELECT

Id,
Username,
SteamId,
AdminLevel,
Admin

FROM Accounts

ORDER BY AdminLevel DESC

""")


for row in cur.fetchall():

    print(
        "|".join(
            [
            str(row[0]),
            row[1] or "",
            row[2] or "",
            str(row[3] or 0),
            row[4] or ""
            ]
        )
    )



conn.close()

`;



const result =
runPythonScript(
 script,
 dbFilePath()
);



return result
.trim()
.split(/\r?\n/)
.filter(x=>x.includes("|"))
.map(line=>{


const [
id,
username,
steam,
level,
admin
]=line.split("|");



return {

accountId:Number(id),

username,

steamId:steam,

adminLevel:Number(level),

admin:admin || null

};


});


}




// ======================================
// CHANGER LE GRADE ADMIN
// ======================================


export function setAdminLevel(

 username:string,

 level:number

)
:
{
 ok:boolean;

 message:string;

}

{


const script = `

import sqlite3
import sys


db=sys.argv[1]

name=sys.argv[2]

lvl=int(sys.argv[3])


conn=sqlite3.connect(db)

cur=conn.cursor()



cur.execute(

"""

UPDATE Accounts

SET AdminLevel=?

WHERE LOWER(Username)=LOWER(?)

""",

(lvl,name)

)



conn.commit()



if cur.rowcount==0:

    print("NOT_FOUND")

else:

    print("OK")



conn.close()

`;



try{


const output =
runPythonScript(

 script,

 dbFilePath(),

 [
  username,
  String(level)
 ]

);



if(output.includes("NOT_FOUND"))
{


return {

ok:false,

message:
`Compte ${username} introuvable.`

};


}



return {

ok:true,

message:
`AdminLevel ${level} appliqué à ${username}.`

};



}
catch(e:any){


return {

ok:false,

message:
String(e.message)

};


}



}




// ======================================
// RESET ADMIN
// ======================================


export function removeAdmin(

username:string

){


return setAdminLevel(

 username,

 0

);


}