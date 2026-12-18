// Executa os testes com limite de tempo — NÃO ALTERE.
// Um laço infinito no código trava o Jest; aqui o processo é encerrado depois
// do limite e o aluno é avisado, em vez de o terminal ficar parado.
let { spawn, execSync } = require("child_process");
let path = require("path");

let LIMITE_SEGUNDOS = 90;
let raiz = path.join(__dirname, "..", "..");
let jest = require.resolve("jest/bin/jest", { paths: [raiz] });
let args = process.argv.includes("--detalhes")
  ? ["--reporters=default", "--reporters=./tests/reporter-nota.js"]
  : [];

let windows = process.platform === "win32";
let filho = spawn(process.execPath, [jest, ...args], { cwd: raiz, stdio: "inherit", detached: !windows });

let tempo = setTimeout(() => {
  console.log(`\n  ✘ Tempo esgotado (${LIMITE_SEGUNDOS} s): os testes não terminaram.`);
  console.log("    Provável laço infinito (while/for sem saída, ou método que chama a si mesmo sem parar).");
  console.log("    Nenhuma nota foi calculada nesta execução. Corrija o laço e rode npm test de novo.\n");
  try {
    if (windows) execSync(`taskkill /pid ${filho.pid} /T /F`, { stdio: "ignore" });
    else process.kill(-filho.pid, "SIGKILL");
  } catch (e) {
    try { filho.kill("SIGKILL"); } catch (e2) {}
  }
  process.exit(1);
}, LIMITE_SEGUNDOS * 1000);

filho.on("exit", (codigo) => {
  clearTimeout(tempo);
  process.exit(codigo === null ? 1 : codigo);
});
