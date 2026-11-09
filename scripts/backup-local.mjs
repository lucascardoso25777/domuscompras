import fs from "node:fs";
import path from "node:path";

const dataDir = process.env.DOMUS_DATA_DIR || path.resolve(process.cwd(), "data");
const source = path.join(dataDir, "domus.sqlite");
const backupDir = path.join(dataDir, "backups");
if (!fs.existsSync(source)) {
  console.error(`Banco não encontrado em ${source}. Inicie o servidor e salve pelo menos uma alteração antes do backup.`);
  process.exit(1);
}
fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replaceAll(":", "-").replace(/\.\d{3}Z$/, "Z");
const target = path.join(backupDir, `domus-${stamp}.sqlite`);
fs.copyFileSync(source, target);
console.log(`Backup criado: ${target}`);
