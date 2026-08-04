import { loadPlayers, readGameLog, giveMoney } from "./novalife";
const p = loadPlayers();
console.log("PLAYERS:", JSON.stringify(p));
const l = readGameLog(5);
console.log("LOGS:", l.length);
