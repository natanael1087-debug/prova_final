// Registro de execuções — NÃO ALTERE.
// A cada execução dos testes, guarda em .historico/ a nota, o tamanho do código
// e uma cópia compactada da pasta src/. A pasta .historico faz parte da entrega.
let fs = require("fs");
let path = require("path");
let crypto = require("crypto");
let zlib = require("zlib");
let os = require("os");

let RAIZ = path.join(__dirname, "..", "..");
let HIST = path.join(RAIZ, ".historico");
let LOG = path.join(HIST, "execucoes.jsonl");
let RETRATOS = path.join(HIST, "retratos");

function hash(texto) {
  return crypto.createHash("sha256").update(texto).digest("hex");
}

// Conteúdo normalizado (sem \r), para o Windows não gerar diferença falsa.
function normalizado(arquivo) {
  return fs.readFileSync(arquivo, "utf8").replace(/\r\n/g, "\n");
}

// Arquivos de src/ com linhas, bytes e hash.
function lerSrc() {
  let pasta = path.join(RAIZ, "src");
  let arquivos = [];
  if (!fs.existsSync(pasta)) return arquivos;
  for (let nome of fs.readdirSync(pasta).sort()) {
    if (!nome.endsWith(".ts")) continue;
    let conteudo = normalizado(path.join(pasta, nome));
    arquivos.push({
      nome: nome,
      linhas: conteudo.split("\n").filter((l) => l.trim() !== "").length,
      bytes: Buffer.byteLength(conteudo),
      hash: hash(conteudo).slice(0, 16),
      conteudo: conteudo,
    });
  }
  return arquivos;
}

// Compara os arquivos de testes com os hashes de referência.
function verificarTestes(pastaTestes, referencia) {
  let alterados = [];
  for (let [rel, esperado] of Object.entries(referencia)) {
    let arquivo = path.join(pastaTestes, "..", rel);
    if (!fs.existsSync(arquivo)) {
      alterados.push(rel + " (ausente)");
    } else if (hash(normalizado(arquivo)) !== esperado) {
      alterados.push(rel);
    }
  }
  return alterados;
}

function ultimoRegistro() {
  if (!fs.existsSync(LOG)) return null;
  let linhas = fs.readFileSync(LOG, "utf8").split("\n").filter((l) => l.trim() !== "");
  if (linhas.length === 0) return null;
  try {
    return JSON.parse(linhas[linhas.length - 1]);
  } catch (e) {
    return { n: linhas.length, hash: "ilegivel" };
  }
}

function registrar(info) {
  try {
    fs.mkdirSync(RETRATOS, { recursive: true });
    let anterior = ultimoRegistro();
    let n = anterior ? anterior.n + 1 : 1;
    let src = lerSrc();

    let referencia = {};
    let arqRef = path.join(__dirname, "integridade.json");
    if (fs.existsSync(arqRef)) referencia = JSON.parse(fs.readFileSync(arqRef, "utf8"));

    // retrato compactado do src/
    let retrato = {};
    for (let a of src) retrato[a.nome] = a.conteudo;
    let nomeRetrato = String(n).padStart(4, "0") + ".json.gz";
    fs.writeFileSync(path.join(RETRATOS, nomeRetrato), zlib.gzipSync(JSON.stringify(retrato)));

    let registro = {
      n: n,
      quando: new Date().toISOString(),
      nota: Math.round(info.obtido * 100) / 100,
      total: Math.round(info.total * 100) / 100,
      questoes: info.questoes,
      arquivos: src.map((a) => ({ nome: a.nome, linhas: a.linhas, bytes: a.bytes, hash: a.hash })),
      linhas: src.reduce((t, a) => t + a.linhas, 0),
      testesAlterados: verificarTestes(path.join(RAIZ, "tests"), referencia),
      retrato: nomeRetrato,
      maquina: hash(os.hostname() + "|" + os.userInfo().username).slice(0, 10),
      pasta: hash(path.resolve(RAIZ)).slice(0, 10),
      anterior: anterior ? anterior.hash : "inicio",
    };
    registro.hash = hash(registro.anterior + JSON.stringify(registro)).slice(0, 32);
    fs.appendFileSync(LOG, JSON.stringify(registro) + "\n");
    console.log(`  Execução nº ${n} registrada em .historico/ (não apague: faz parte da entrega)`);
  } catch (e) {
    console.log("  Aviso: não foi possível registrar a execução em .historico/");
  }
}

module.exports = { registrar, hash, normalizado };
