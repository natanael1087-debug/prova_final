// Relatório de auditoria — uso do professor.
//
//   npm run auditoria                          → audita o projeto atual
//   node tests/util/relatorio-auditoria.js <pasta-do-aluno>
//                                              → audita outro projeto, usando os
//                                                hashes de referência DESTA cópia
//   ... --retrato 5                            → extrai o código da execução nº 5
//                                                em .historico/retrato-0005/
//
// Os resultados são indícios para conversar com o aluno, não provas.
let fs = require("fs");
let path = require("path");
let zlib = require("zlib");
let { hash, normalizado } = require("./auditoria");

let args = process.argv.slice(2);
let iRetrato = args.indexOf("--retrato");
let numRetrato = iRetrato >= 0 ? Number(args[iRetrato + 1]) : null;
let pastaArg = args.find((a, i) => !a.startsWith("--") && !(iRetrato >= 0 && i === iRetrato + 1));
let RAIZ = path.resolve(pastaArg || path.join(__dirname, "..", ".."));
let HIST = path.join(RAIZ, ".historico");
let LOG = path.join(HIST, "execucoes.jsonl");

let fmt = (n) => (Math.round(n * 100) / 100).toFixed(2).replace(".", ",");
let hora = (iso) => {
  try {
    return new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Fortaleza", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  } catch (e) {
    return iso.slice(5, 16).replace("T", " ");
  }
};

// ---------------------------------------------------------------- retrato
if (numRetrato) {
  let arq = path.join(HIST, "retratos", String(numRetrato).padStart(4, "0") + ".json.gz");
  if (!fs.existsSync(arq)) {
    console.log("Retrato não encontrado: " + arq);
    process.exit(1);
  }
  let dados = JSON.parse(zlib.gunzipSync(fs.readFileSync(arq)).toString("utf8"));
  let destino = path.join(HIST, "retrato-" + String(numRetrato).padStart(4, "0"));
  fs.mkdirSync(destino, { recursive: true });
  for (let [nome, conteudo] of Object.entries(dados)) fs.writeFileSync(path.join(destino, nome), conteudo);
  console.log(`Código da execução nº ${numRetrato} extraído em ${destino}`);
  process.exit(0);
}

let integridade = [];   // alertas objetivos: o histórico ou os testes foram mexidos
let sinais = [];        // sinais para conversa: ritmo, saltos, estilo
console.log("\n=================== AUDITORIA ===================");
console.log("  Projeto: " + RAIZ);

// ---------------------------------------------------------------- histórico
let registros = [];
let cadeiaOk = true;
let problemasCadeia = [];
if (!fs.existsSync(LOG)) {
  integridade.push("não há histórico de execuções (.historico/ ausente ou apagado)");
} else {
  let linhas = fs.readFileSync(LOG, "utf8").split("\n").filter((l) => l.trim() !== "");
  let anterior = "inicio";
  let esperadoN = 1;
  linhas.forEach((linha, i) => {
    let r;
    try {
      r = JSON.parse(linha);
    } catch (e) {
      cadeiaOk = false;
      problemasCadeia.push(`linha ${i + 1} ilegível`);
      return;
    }
    let { hash: h, ...semHash } = r;
    if (r.n !== esperadoN) problemasCadeia.push(`faltam registros antes da execução ${r.n}`);
    esperadoN = r.n + 1;
    if (r.anterior !== anterior) problemasCadeia.push(`execução ${r.n} não aponta para a anterior`);
    if (hash(r.anterior + JSON.stringify(semHash)).slice(0, 32) !== h) problemasCadeia.push(`execução ${r.n} foi editada`);
    let arqRetrato = path.join(HIST, "retratos", r.retrato || "");
    if (!fs.existsSync(arqRetrato)) {
      problemasCadeia.push(`retrato da execução ${r.n} ausente`);
    } else {
      try {
        let dados = JSON.parse(zlib.gunzipSync(fs.readFileSync(arqRetrato)).toString("utf8"));
        let registrados = {};
        for (let a of r.arquivos || []) registrados[a.nome] = a.hash;
        let nomes = new Set([...Object.keys(dados), ...Object.keys(registrados)]);
        for (let nome of nomes) {
          if (!(nome in dados) || hash(dados[nome]).slice(0, 16) !== registrados[nome]) {
            problemasCadeia.push(`retrato da execução ${r.n} não confere com o registro (${nome})`);
            break;
          }
        }
      } catch (e) {
        problemasCadeia.push(`retrato da execução ${r.n} ilegível`);
      }
    }
    anterior = h;
    registros.push(r);
  });
  let referenciados = new Set(registros.map((r) => r.retrato));
  let pastaRetratos = path.join(HIST, "retratos");
  if (fs.existsSync(pastaRetratos)) {
    let orfaos = fs.readdirSync(pastaRetratos).filter((n) => n.endsWith(".json.gz") && !referenciados.has(n));
    if (orfaos.length > 0) problemasCadeia.push(`retratos sem registro correspondente: ${orfaos.slice(0, 5).join(", ")}${orfaos.length > 5 ? ", ..." : ""}`);
  }
  if (problemasCadeia.length > 0) cadeiaOk = false;
  if (registros.length === 0) integridade.push("o histórico existe, mas não tem nenhuma execução registrada");
}

if (registros.length > 0) {
  let primeiro = registros[0];
  let ultimo = registros[registros.length - 1];
  let minutosTotal = (new Date(ultimo.quando) - new Date(primeiro.quando)) / 60000;
  console.log(`  Execuções: ${registros.length}   Período: ${hora(primeiro.quando)} → ${hora(ultimo.quando)} (${Math.round(minutosTotal)} min)`);
  console.log(`  Nota: ${fmt(primeiro.nota)} → ${fmt(ultimo.nota)} de ${fmt(ultimo.total)}`);
  console.log("\n   nº  quando        nota    Δnota   linhas  Δlinhas  ritmo");

  let maiorRitmo = { valor: 0, n: 0, linhas: 0, min: 0 };
  let maiorSalto = { valor: 0, n: 0 };
  registros.forEach((r, i) => {
    let dNota = i === 0 ? null : r.nota - registros[i - 1].nota;
    let dLinhas = i === 0 ? null : r.linhas - registros[i - 1].linhas;
    let min = i === 0 ? 0 : Math.max((new Date(r.quando) - new Date(registros[i - 1].quando)) / 60000, 0.5);
    let ritmo = dLinhas && dLinhas > 0 ? dLinhas / min : 0;
    if (ritmo > maiorRitmo.valor) maiorRitmo = { valor: ritmo, n: r.n, linhas: dLinhas, min: min };
    if (dNota !== null && dNota > maiorSalto.valor) maiorSalto = { valor: dNota, n: r.n, linhas: dLinhas };
    let sinal = (v, f) => (v === null ? "" : (v >= 0 ? "+" : "") + f(v));
    let marca = (dNota !== null && dNota >= 3 && dLinhas >= 40) || (ritmo > 30 && dLinhas >= 30) ? "  ⚠" : "";
    console.log(
      "  " + String(r.n).padStart(3) + "  " + hora(r.quando).padEnd(12) + "  " + fmt(r.nota).padStart(5) +
      "  " + sinal(dNota, fmt).padStart(6) + "  " + String(r.linhas).padStart(6) + "  " +
      sinal(dLinhas, String).padStart(7) + "  " + (ritmo > 0 ? ritmo.toFixed(1).replace(".", ",") + " l/min" : "") + marca
    );
  });

  if (maiorSalto.valor >= 3 && maiorSalto.linhas >= 40) sinais.push(`salto de nota de +${fmt(maiorSalto.valor)} com +${maiorSalto.linhas} linhas em uma única execução (nº ${maiorSalto.n})`);
  if (maiorRitmo.valor > 30 && maiorRitmo.linhas >= 30) {
    sinais.push(`+${maiorRitmo.linhas} linhas em ${maiorRitmo.min.toFixed(1)} min (${maiorRitmo.valor.toFixed(0)} linhas/min) antes da execução nº ${maiorRitmo.n}`);
  }
  let notaProva = ultimo.nota - (registros[0].nota || 0);
  if (registros.length < 5 && notaProva >= 4) sinais.push(`só ${registros.length} execuções para ganhar ${fmt(notaProva)} pontos`);
  if (minutosTotal < 20 && notaProva >= 5) sinais.push(`${fmt(notaProva)} pontos ganhos em ${Math.round(minutosTotal)} minutos`);

  // histórico reiniciado ou trazido de outra pasta/computador
  let parte2 = (rr) => Object.entries(rr.questoes || {}).filter(([q]) => Number(q.slice(1)) >= 10).reduce((t, [, v]) => t + v, 0);
  if (parte2(primeiro) > 0) integridade.push(`a primeira execução registrada já tinha ${fmt(parte2(primeiro))} pontos da Parte 2 (histórico pode ter sido reiniciado)`);
  if (registros.length === 1) integridade.push("apenas uma execução registrada (histórico pode ter sido reiniciado)");
  let maquinas = new Set(registros.map((rr) => rr.maquina).filter(Boolean));
  let pastas = new Set(registros.map((rr) => rr.pasta).filter(Boolean));
  if (maquinas.size > 1) integridade.push(`execuções feitas em ${maquinas.size} computadores ou usuários diferentes`);
  if (pastas.size > 1) integridade.push(`execuções feitas em ${pastas.size} pastas diferentes (histórico copiado de outro projeto?)`);

  // código entregue diferente do último testado
  let srcAtual = {};
  let pastaSrc = path.join(RAIZ, "src");
  if (fs.existsSync(pastaSrc)) {
    for (let nome of fs.readdirSync(pastaSrc).filter((n) => n.endsWith(".ts"))) {
      srcAtual[nome] = hash(normalizado(path.join(pastaSrc, nome))).slice(0, 16);
    }
  }
  let testados = {};
  for (let a of ultimo.arquivos) testados[a.nome] = a.hash;
  let diferentes = Object.keys({ ...srcAtual, ...testados }).filter((n) => srcAtual[n] !== testados[n]);
  if (diferentes.length > 0) integridade.push(`código entregue difere da última execução registrada: ${diferentes.join(", ")}`);
}

// ---------------------------------------------------------------- integridade
{
  let maqs = new Set(registros.map((rr) => rr.maquina).filter(Boolean)).size;
  let pas = new Set(registros.map((rr) => rr.pasta).filter(Boolean)).size;
  if (registros.length > 0)
    console.log(`\n  Origem das execuções: ${maqs} computador(es), ${pas} pasta(s)` +
      (pas === 1 ? " (uma só pasta não confirma onde a prova foi feita: confira no laboratório)" : ""));
}
console.log("\n  Cadeia do histórico: " + (registros.length === 0 ? "—" : cadeiaOk ? "íntegra" : "QUEBRADA"));
for (let p of problemasCadeia) console.log("    · " + p);
if (!cadeiaOk) integridade.push("histórico adulterado ou incompleto");

let alteradosHist = new Set();
for (let r of registros) for (let a of r.testesAlterados || []) alteradosHist.add(`${a} (execução ${r.n})`);
let referencia = {};
let arqRef = path.join(__dirname, "integridade.json");
if (fs.existsSync(arqRef)) referencia = JSON.parse(fs.readFileSync(arqRef, "utf8"));
let alteradosAgora = [];
for (let [rel, esperado] of Object.entries(referencia)) {
  let arq = path.join(RAIZ, rel);
  if (!fs.existsSync(arq)) alteradosAgora.push(rel + " (ausente)");
  else if (hash(normalizado(arq)) !== esperado) alteradosAgora.push(rel);
}
console.log("  Testes alterados: " + (alteradosAgora.length === 0 && alteradosHist.size === 0 ? "não" : "SIM"));
for (let a of alteradosAgora) console.log("    · agora: " + a);
for (let a of alteradosHist) console.log("    · durante a prova: " + a);
if (alteradosAgora.length > 0 || alteradosHist.size > 0) integridade.push("arquivos de teste foram alterados");

// ---------------------------------------------------------------- estilo
let padroes = [
  [/\bconst\b/, "const"],
  [/\boverride\b/, "override"],
  [/\breadonly\b/, "readonly"],
  [/Object\.setPrototypeOf/, "Object.setPrototypeOf"],
  [/this\.name\s*=/, "this.name = ... em exceção"],
  [/\/\*\*/, "comentário JSDoc /** */"],
  [/\.(find|filter|reduce|map|some|every)\s*\(/, "find/filter/reduce/map/some/every"],
  [/(^|[^\w])#[a-zA-Z_]\w*/, "campo privado #"],
  [/\?\.|\?\?/, "?. ou ??"],
  [/=>/, "arrow function =>"],
  [/["'`][^"'`]*\b(must|cannot|not found|invalid|already exists|greater than|should)\b[^"'`]*["'`]/i, "mensagem em inglês"],
];
let ocorrencias = new Map();
let pastaSrc = path.join(RAIZ, "src");
if (fs.existsSync(pastaSrc)) {
  for (let nome of fs.readdirSync(pastaSrc).filter((n) => n.endsWith(".ts")).sort()) {
    normalizado(path.join(pastaSrc, nome)).split("\n").forEach((linha, i) => {
      for (let [re, rotulo] of padroes) {
        if (re.test(linha)) {
          if (!ocorrencias.has(rotulo)) ocorrencias.set(rotulo, []);
          ocorrencias.get(rotulo).push(`${nome}:${i + 1}`);
        }
      }
    });
  }
}
console.log("  Estilo fora do padrão das aulas: " + (ocorrencias.size === 0 ? "nenhum" : ""));
for (let [rotulo, lugares] of ocorrencias) {
  let mostra = lugares.slice(0, 4).join(", ") + (lugares.length > 4 ? ", ..." : "");
  console.log(`    · ${rotulo} (${lugares.length}x): ${mostra}`);
}
if (ocorrencias.size >= 2) sinais.push(`estilo atípico: ${[...ocorrencias.keys()].join(", ")}`);

// ---------------------------------------------------------------- resumo
console.log("\n  Integridade: " + (integridade.length === 0 ? "nenhum problema" : ""));
for (let i of integridade) console.log("    ✘ " + i);
console.log("  Sinais para conversa: " + (sinais.length === 0 ? "nenhum" : ""));
for (let i of sinais) console.log("    ⚠ " + i);
console.log("=================================================");
console.log("  Os sinais não provam uso de IA: servem para orientar uma conversa com o aluno.");
console.log("  Confirme a nota rodando os testes com a SUA cópia íntegra da pasta tests/.");
if (registros.length > 0) console.log("  Ver o código de uma execução: npm run auditoria -- --retrato <nº>");
console.log("");
