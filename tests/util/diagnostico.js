// Diagnósticos exibidos junto com a nota — NÃO ALTERE.
//  - nomes de arquivos, classes e métodos parecidos (mas diferentes) dos pedidos no enunciado;
//  - erros de compilação do TypeScript.
let fs = require("fs");
let path = require("path");
let ts = require("typescript");

let SRC = path.join(__dirname, "..", "..", "src");

let ESPERADO = {
  "entrega.ts": { Entrega: ["calcularFrete", "finalizar", "alterarDistancia", "id", "destinatario", "distanciaKm", "pesoKg", "entregue"] },
  "central-entregas.ts": {
    CentralEntregas: ["consultar", "incluir", "calcularFaturamento", "totalizarFretesExpressos", "alterarDescontoBicicletas", "finalizarEntrega", "incluirVarias"],
  },
  "excecoes.ts": { ValorInvalidoError: [], EntregaError: [], EntregaDuplicadaError: [], EntregaNaoEncontradaError: [] },
  "entrega-moto.ts": { EntregaMoto: ["calcularFrete", "expressa"] },
  "entrega-bicicleta.ts": { EntregaBicicleta: ["calcularFrete", "descontoPercentual"] },
};

function normal(s) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function distancia(a, b) {
  let d = [];
  for (let i = 0; i <= a.length; i++) d[i] = [i];
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}

function parecido(encontrado, pedido) {
  let a = normal(encontrado);
  let b = normal(pedido);
  if (a === b) return true;
  if (a.length >= 5 && b.length >= 5 && (a.includes(b) || b.includes(a))) return true;
  return distancia(a, b) <= Math.max(2, Math.floor(b.length / 5));
}

// Lê os arquivos de src/ e devolve { arquivos: [...], classes: {Nome: {arquivo, membros: [...]}} }
function lerFontes() {
  let arquivos = [];
  let classes = {};
  if (!fs.existsSync(SRC)) return { arquivos, classes };
  for (let nome of fs.readdirSync(SRC).filter((n) => n.endsWith(".ts"))) {
    arquivos.push(nome);
    let fonte = ts.createSourceFile(nome, fs.readFileSync(path.join(SRC, nome), "utf8"), ts.ScriptTarget.ES2020, true);
    let visitar = (no) => {
      if (ts.isClassDeclaration(no) && no.name) {
        let membros = [];
        for (let m of no.members) {
          if ((ts.isMethodDeclaration(m) || ts.isGetAccessor(m) || ts.isSetAccessor(m)) && m.name) membros.push(m.name.getText(fonte));
        }
        classes[no.name.text] = { arquivo: nome, membros: membros };
      }
      ts.forEachChild(no, visitar);
    };
    visitar(fonte);
  }
  return { arquivos, classes };
}

function verificarNomes(parte2) {
  let avisos = [];
  let esperado = Object.assign({}, ESPERADO);
  if (!parte2) {
    delete esperado["entrega-moto.ts"];
    delete esperado["entrega-bicicleta.ts"];
    esperado["excecoes.ts"] = { ValorInvalidoError: [] };
    esperado["central-entregas.ts"] = { CentralEntregas: ["consultar", "incluir", "calcularFaturamento"] };
  }
  let { arquivos, classes } = lerFontes();
  let arquivosPedidos = Object.keys(esperado);
  let classesPedidas = [].concat(...Object.values(esperado).map((c) => Object.keys(c)));

  for (let pedido of arquivosPedidos) {
    if (arquivos.includes(pedido)) continue;
    let similar = arquivos.find((a) => !arquivosPedidos.includes(a) && parecido(a.replace(/\.ts$/, ""), pedido.replace(/\.ts$/, "")));
    if (similar) avisos.push(`arquivo ${similar} → o enunciado pede ${pedido}`);
  }

  for (let [arquivoPedido, classesDoArquivo] of Object.entries(esperado)) {
    for (let [classePedida, membrosPedidos] of Object.entries(classesDoArquivo)) {
      let nomeReal = classePedida;
      if (!classes[classePedida]) {
        let similar = Object.keys(classes).find((c) => !classesPedidas.includes(c) && parecido(c, classePedida));
        if (!similar) continue;
        avisos.push(`classe ${similar} (${classes[similar].arquivo}) → o enunciado pede ${classePedida}`);
        nomeReal = similar;
      } else if (classes[classePedida].arquivo !== arquivoPedido && arquivos.includes(arquivoPedido)) {
        avisos.push(`classe ${classePedida} está em ${classes[classePedida].arquivo} → o enunciado pede ${arquivoPedido}`);
      }
      let membros = classes[nomeReal].membros;
      for (let membro of membrosPedidos) {
        if (membros.includes(membro)) continue;
        let similar = membros.find((m) => !membrosPedidos.includes(m) && parecido(m, membro));
        if (similar) avisos.push(`${classePedida}.${similar} → o enunciado pede ${membro}`);
      }
    }
  }
  return avisos;
}

function errosTypeScript() {
  if (!fs.existsSync(SRC)) return [];
  let arquivos = fs.readdirSync(SRC).filter((n) => n.endsWith(".ts")).map((n) => path.join(SRC, n));
  if (arquivos.length === 0) return [];
  let programa = ts.createProgram(arquivos, {
    strict: true,
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.CommonJS,
    esModuleInterop: true,
    skipLibCheck: true,
    noEmit: true,
    types: [],
  });
  let erros = [];
  for (let d of ts.getPreEmitDiagnostics(programa)) {
    if (!d.file || !d.file.fileName.startsWith(SRC.replace(/\\/g, "/")) && !d.file.fileName.startsWith(SRC)) continue;
    let { line } = d.file.getLineAndCharacterOfPosition(d.start || 0);
    let msg = ts.flattenDiagnosticMessageText(d.messageText, " ");
    erros.push(`${path.basename(d.file.fileName)}:${line + 1} — ${msg}`);
  }
  return erros;
}

module.exports = { verificarNomes, errosTypeScript };
