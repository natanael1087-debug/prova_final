// Reporter de nota — NÃO ALTERE.
// Mostra uma linha por questão, somando os pontos indicados no início do
// nome de cada teste, no formato [0,10] Q1 ...
// Para ver os erros completos do Jest: npm run detalhes
// Traduz um erro inesperado (arquivo ausente, método inexistente...) em poucas palavras.
function motivoErro(msg) {
  let m;
  if ((m = /Não consegui carregar ([\w.-]+) \(Cannot find module/.exec(msg))) return m[1] + " não existe";
  if ((m = /Não consegui carregar ([\w.-]+)/.exec(msg))) return m[1] + " com erro";
  if ((m = /([\w.-]+) não exporta "(\w+)"(.*)/.exec(msg))) return m[1] + " não exporta " + m[2] + m[3];
  if ((m = /Arquivo ([\w.-]+) não encontrado/.exec(msg))) return m[1] + " não existe";
  if ((m = /Classe (\w+) não encontrada em ([\w.-]+)/.exec(msg))) return "classe " + m[1] + " não existe em " + m[2];
  if ((m = /Método (\w+)\(\) não encontrado/.exec(msg))) return m[1] + "() não existe";
  if ((m = /\.(\w+) is not a function/.exec(msg))) return m[1] + "() não existe";
  if ((m = /(\w+) is not a constructor/.exec(msg))) return m[1] + " não é uma classe";
  if (/Maximum call stack/.test(msg)) return "recursão infinita: o método chama a si mesmo";
  if ((m = /Cannot read properties of (\w+)/.exec(msg))) return "acessou propriedade de " + m[1];
  if ((m = /^(\w+): /.exec(msg))) return "lançou " + (m[1] == "Error" ? "exceção" : m[1]) + " inesperada";
  return msg;
}

// Lista, em poucas palavras, todos os casos que falharam em um teste.
function motivos(teste) {
  let msg = (teste.failureMessages || []).join("\n").replace(/\u001b\[[0-9;]*m/g, "");
  let lista = [];
  for (let m of msg.matchAll(/\[caso\] (.+)/g)) lista.push(m[1].trim());
  for (let m of msg.matchAll(/\[erro\] (.+)/g)) lista.push(motivoErro(m[1].trim()));
  return lista;
}

class ReporterNota {
  onRunComplete(_contextos, resultados) {
    let questoes = new Map();
    let falhasDeArquivo = [];

    for (let arquivo of resultados.testResults) {
      if (arquivo.testExecError) {
        falhasDeArquivo.push(arquivo.testFilePath.split(/[\\/]/).pop());
      }
      for (let teste of arquivo.testResults) {
        let m = /^\[(\d+),(\d+)\] Q(\d+)\s*(.*)$/.exec(teste.title);
        if (!m) continue;
        let pontos = Number(m[1] + "." + m[2]);
        let numero = Number(m[3]);
        let grupo = (teste.ancestorTitles[teste.ancestorTitles.length - 1] || "").replace(/^Classe /, "").replace(/^Validações com exceções$/, "Exceções");
        if (!questoes.has(numero)) questoes.set(numero, { grupo: grupo, total: 0, obtido: 0, falhas: [] });
        let q = questoes.get(numero);
        q.total += pontos;
        if (teste.status === "passed") q.obtido += pontos;
        else {
          let lista = motivos(teste);
          if (lista.length === 0) lista = [m[4]];
          for (let texto of lista) if (!q.falhas.includes(texto)) q.falhas.push(texto);
        }
      }
    }

    let fmt = (n) => n.toFixed(2).replace(".", ",");
    let obtido = 0;
    let total = 0;

    // Diagnósticos (só existem nos testes da prova).
    let fsD = require("fs");
    let pathD = require("path");
    let diag = null;
    if (fsD.existsSync(pathD.join(__dirname, "util", "diagnostico.js"))) {
      try { diag = require("./util/diagnostico"); } catch (e) { diag = null; }
    }
    if (diag) {
      let avisos = [];
      try { avisos = diag.verificarNomes(fsD.existsSync(pathD.join(__dirname, "prova.test.ts"))); } catch (e) {}
      if (avisos.length > 0) {
        console.log("\n  ⚠ Nomes diferentes do enunciado (essas partes não pontuam até o nome ser corrigido):");
        for (let a of avisos) console.log("    · " + a);
      }
    }
    console.log("\n====================== NOTA ======================");
    for (let numero of [...questoes.keys()].sort((a, b) => a - b)) {
      let q = questoes.get(numero);
      obtido += q.obtido;
      total += q.total;
      let ok = q.falhas.length === 0;
      let rotulo = ("Q" + numero).padEnd(4);
      console.log(`  ${ok ? "✔" : "✘"} ${rotulo} ${q.grupo.padEnd(17)} ${fmt(q.obtido)} / ${fmt(q.total)}`);
      for (let f of q.falhas) console.log("         · " + f);
    }
    for (let f of falhasDeArquivo) console.log(`  ✘ ${f} não rodou (veja: npm run detalhes)`);
    console.log("--------------------------------------------------");
    console.log(`  NOTA: ${fmt(obtido)} de ${fmt(total)}`);
    console.log("==================================================");
    console.log("  Erros completos: npm run detalhes\n");

    if (diag) {
      let erros = [];
      try { erros = diag.errosTypeScript(); } catch (e) {}
      if (erros.length > 0) {
        console.log("  Erros de compilação do TypeScript (podem explicar falhas acima):");
        for (let e of erros.slice(0, 6)) console.log("    · " + e);
        if (erros.length > 6) console.log(`    · ... e mais ${erros.length - 6}`);
        console.log("");
      }
    }

    // Registro da execução (só existe nos testes da prova).
    let fs = require("fs");
    let path = require("path");
    if (fs.existsSync(path.join(__dirname, "util", "auditoria.js"))) {
      let resumo = {};
      for (let [numero, q] of questoes) resumo["Q" + numero] = Math.round(q.obtido * 100) / 100;
      require("./util/auditoria").registrar({ obtido: obtido, total: total, questoes: resumo });
      console.log("");
    }
  }
}
module.exports = ReporterNota;
