// =====================================================================
// POO 2026.2 — Sistema de Entregas
// PARTE 2 — PROVA (vale 9,0) — NÃO ALTERE ESTE ARQUIVO
//
// npm test           → nota por questão (Parte 1 + Parte 2), com cada caso que falhou
// npm run detalhes   → erros completos do Jest
// =====================================================================
import { carregar, atributosNaoPrivados, chamaSuper, usaInstanceof } from "./util/carregar";
import { teste, igual, instancia, lanca, naoLanca, tentar, todosPrivados, exige, espiar, marcarEntregue, marcarPendente, finalizarControlado } from "./util/verificar";

// A subclasse repassa os dados à Entrega? Só é cobrado se a própria Entrega já recusa distância zero (Q9).
function repassaParaEntrega(Entrega: any, criar: () => any, ent: string, classe: string): void {
  let baseRecusa = false;
  try { new Entrega(1, "Ana", 0, 2); } catch (e) { baseRecusa = true; }
  if (!baseRecusa) return;
  let recusou = false;
  try { criar(); } catch (e) { recusou = true; }
  exige(`${ent} (distância zero)`, recusou, `${classe} aceitou distância zero, que a classe Entrega recusa`);
}

// A subclasse tem o seu próprio calcularFrete() (sobrescrita), chamado mesmo numa lista de Entrega?
function sobrescreveFrete(Entrega: any, objeto: any, descricao: string, sintoma: string): void {
  let lista: any[] = [new Entrega(1, "Ana", 10, 2), objeto];
  let usado = lista[lista.length - 1].calcularFrete;
  exige(descricao, typeof usado === "function" && usado !== Entrega.prototype.calcularFrete, sintoma);
}

// Formata número com vírgula.
function r(n: number): string {
  return String(Math.round(n * 100) / 100).replace(".", ",");
}

describe("Parte 2 — Prova (9,0)", () => {
  // ------------------------------------------------------------ EntregaMoto
  describe("Classe EntregaMoto", () => {
    teste("[0,10] Q10 _expressa private", () => {
      todosPrivados(atributosNaoPrivados("entrega-moto", "EntregaMoto", ["_expressa"]));
    });

    teste("[0,40] Q10 herança, construtor e getter", () => {
      let Entrega = carregar("entrega", "Entrega");
      let EntregaMoto = carregar("entrega-moto", "EntregaMoto");
      let m = new EntregaMoto(3, "Carla", 10, 2, true);
      let ent = 'new EntregaMoto(3, "Carla", 10, 2, true)';
      if (instancia(ent, m, Entrega, "a classe EntregaMoto não herda de Entrega")) {
        igual(`${ent}.id`, m.id, 3);
        igual(`${ent}.destinatario`, m.destinatario, "Carla");
        igual(`${ent}.distanciaKm`, m.distanciaKm, 10);
        igual(`${ent}.pesoKg`, m.pesoKg, 2);
      }
      igual(`${ent}.expressa`, m.expressa, true);
      repassaParaEntrega(Entrega, () => new EntregaMoto(1, "Ana", 0, 2, false), 'new EntregaMoto(1, "Ana", 0, 2, false)', "EntregaMoto");
      igual('new EntregaMoto(4, "Davi", 10, 2, false).expressa', new EntregaMoto(4, "Davi", 10, 2, false).expressa, false);
    });

    teste("[0,60] Q11 calcularFrete() da moto", () => {
      let Entrega = carregar("entrega", "Entrega");
      let EntregaMoto = carregar("entrega-moto", "EntregaMoto");
      // O esperado parte do SEU frete básico (Entrega.calcularFrete()): aqui só a sobrescrita é avaliada.
      for (let [km, kg, exp] of [[10, 2, false], [10, 2, true], [4, 6, true], [4, 6, false]] as [number, number, boolean][]) {
        let base = new Entrega(1, "Ana", km, kg).calcularFrete();
        let esperado = base + 3 + (exp ? 7 : 0);
        let dicas: [number, string][] = exp
          ? [[base + 3, "o acréscimo da entrega expressa não foi aplicado"], [base + 7, "a taxa da moto não foi aplicada"], [base, "retornou só o frete básico"]]
          : [[base + 10, "aplicou o acréscimo de expressa numa entrega comum"], [base, "a taxa da moto não foi aplicada"]];
        igual(`frete básico ${r(base)}, new EntregaMoto(1, "Ana", ${km}, ${kg}, ${exp}).calcularFrete()`, new EntregaMoto(1, "Ana", km, kg, exp).calcularFrete(), esperado, dicas);
      }
    });

    teste("[0,20] Q11 usa super.calcularFrete()", () => {
      exige("EntregaMoto.calcularFrete()", chamaSuper("entrega-moto", "EntregaMoto", "calcularFrete", "calcularFrete"),
        "não chama super.calcularFrete(), exigido no enunciado");
    });

    teste("[0,20] Q11 polimorfismo com motos", () => {
      let Entrega = carregar("entrega", "Entrega");
      let EntregaMoto = carregar("entrega-moto", "EntregaMoto");
      sobrescreveFrete(Entrega, new EntregaMoto(2, "Bruno", 10, 2, true), "lista de Entrega com uma moto expressa: frete da moto",
        "a moto foi calculada pelo calcularFrete() da Entrega");
    });
  });

  // ------------------------------------------------------------ EntregaBicicleta
  describe("Classe EntregaBicicleta", () => {
    teste("[0,10] Q12 _descontoPercentual private", () => {
      todosPrivados(atributosNaoPrivados("entrega-bicicleta", "EntregaBicicleta", ["_descontoPercentual"]));
    });

    teste("[0,20] Q12 herança, construtor e getter", () => {
      let Entrega = carregar("entrega", "Entrega");
      let EntregaBicicleta = carregar("entrega-bicicleta", "EntregaBicicleta");
      let b = new EntregaBicicleta(6, "Fábio", 10, 2, 20);
      let ent = 'new EntregaBicicleta(6, "Fábio", 10, 2, 20)';
      if (instancia(ent, b, Entrega, "a classe EntregaBicicleta não herda de Entrega")) {
        igual(`${ent}.id`, b.id, 6);
        igual(`${ent}.destinatario`, b.destinatario, "Fábio");
        igual(`${ent}.distanciaKm`, b.distanciaKm, 10);
        igual(`${ent}.pesoKg`, b.pesoKg, 2);
      }
      igual(`${ent}.descontoPercentual`, b.descontoPercentual, 20);
      repassaParaEntrega(Entrega, () => new EntregaBicicleta(1, "Ana", 0, 2, 10), 'new EntregaBicicleta(1, "Ana", 0, 2, 10)', "EntregaBicicleta");
    });

    teste("[0,10] Q12 set descontoPercentual: valor válido", () => {
      let EntregaBicicleta = carregar("entrega-bicicleta", "EntregaBicicleta");
      let b = new EntregaBicicleta(6, "Fábio", 10, 2, 20);
      b.descontoPercentual = 50;
      igual("desconto 20, descontoPercentual = 50", b.descontoPercentual, 50, [[20, "o setter não alterou um valor válido"]]);
    });

    teste("[0,05] Q12 set descontoPercentual: limites 0 e 100", () => {
      let EntregaBicicleta = carregar("entrega-bicicleta", "EntregaBicicleta");
      for (let v of [0, 100]) {
        let b = new EntregaBicicleta(6, "Fábio", 10, 2, 20);
        b.descontoPercentual = v;
        igual(`desconto 20, descontoPercentual = ${v}`, b.descontoPercentual, v, [[20, `recusou ${v}, que está dentro do intervalo permitido`]]);
      }
    });

    teste("[0,05] Q12 set descontoPercentual: valores recusados", () => {
      let EntregaBicicleta = carregar("entrega-bicicleta", "EntregaBicicleta");
      for (let v of [101, 150, -1, -5]) {
        let b = new EntregaBicicleta(6, "Fábio", 10, 2, 20);
        tentar(() => { b.descontoPercentual = v; });
        igual(`desconto 20, descontoPercentual = ${v} (deve manter 20)`, b.descontoPercentual, 20, [[v, `aceitou ${v}, fora do intervalo de 0 a 100`]]);
      }
    });

    teste("[0,60] Q13 calcularFrete() da bicicleta", () => {
      let Entrega = carregar("entrega", "Entrega");
      let EntregaBicicleta = carregar("entrega-bicicleta", "EntregaBicicleta");
      // O esperado parte do SEU frete básico (Entrega.calcularFrete()): aqui só a sobrescrita é avaliada.
      for (let [km, kg, d] of [[10, 2, 20], [4, 6, 10], [10, 2, 0], [10, 2, 100]]) {
        let base = new Entrega(1, "Ana", km, kg).calcularFrete();
        let esperado = base - base * (d / 100);
        let dicas: [number, string][] = [
          [base * (d / 100), "retornou o valor do desconto, não o frete com desconto"],
          [base - d, "o desconto não foi aplicado como percentual"],
          [base * d, "o desconto não foi aplicado como percentual"],
          [base - base * d, "o desconto não foi aplicado como percentual"],
        ];
        if (d != 0) dicas.push([base, "não aplicou o desconto"]);
        igual(`frete básico ${r(base)}, new EntregaBicicleta(1, "Ana", ${km}, ${kg}, ${d}).calcularFrete()`, new EntregaBicicleta(1, "Ana", km, kg, d).calcularFrete(), esperado, dicas);
      }
    });

    teste("[0,20] Q13 usa super.calcularFrete()", () => {
      exige("EntregaBicicleta.calcularFrete()", chamaSuper("entrega-bicicleta", "EntregaBicicleta", "calcularFrete", "calcularFrete"),
        "não chama super.calcularFrete(), exigido no enunciado");
    });

    teste("[0,20] Q13 polimorfismo com bicicletas", () => {
      let Entrega = carregar("entrega", "Entrega");
      let EntregaBicicleta = carregar("entrega-bicicleta", "EntregaBicicleta");
      sobrescreveFrete(Entrega, new EntregaBicicleta(2, "Bruno", 10, 2, 20), "lista de Entrega com uma bicicleta (20%): frete da bicicleta",
        "a bicicleta foi calculada pelo calcularFrete() da Entrega");
    });
  });

  // ------------------------------------------------------------ CentralEntregas
  describe("Classe CentralEntregas", () => {
    // Os valores esperados usam o SEU calcularFrete() de cada classe: aqui só o filtro é avaliado.
    let soma = (lista: any[]) => lista.reduce((t: number, x: any) => t + x.calcularFrete(), 0);

    teste("[0,20] Q14 usa instanceof", () => {
      exige("totalizarFretesExpressos()", usaInstanceof("central-entregas", "CentralEntregas", "totalizarFretesExpressos", ["EntregaMoto"]),
        "não usa instanceof EntregaMoto, exigido no enunciado");
    });

    teste("[0,40] Q14 seleção das entregas", () => {
      let Entrega = carregar("entrega", "Entrega");
      let EntregaMoto = carregar("entrega-moto", "EntregaMoto");
      let EntregaBicicleta = carregar("entrega-bicicleta", "EntregaBicicleta");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      let MotoTurbo: any = class extends EntregaMoto {};
      let c1: any = new CentralEntregas();
      let comum = new EntregaMoto(1, "Ana", 10, 2, false);
      c1._entregas.push(comum);
      igual("só uma moto comum (não expressa): totalizarFretesExpressos()", c1.totalizarFretesExpressos(), 0,
        [[soma([comum]), "somou moto que não é expressa"]]);
      let c2: any = new CentralEntregas();
      let outras = [new EntregaBicicleta(2, "Bruno", 10, 2, 20), new Entrega(3, "Carla", 10, 2)];
      c2._entregas.push(...outras);
      igual("só bicicleta e entrega comum: totalizarFretesExpressos()", c2.totalizarFretesExpressos(), 0,
        [[soma(outras), "somou entregas que não são motos"]]);
      let c3: any = new CentralEntregas();
      let turbo = new MotoTurbo(4, "Davi", 10, 2, true);
      c3._entregas.push(turbo);
      igual("só uma moto expressa de uma subclasse de EntregaMoto: totalizarFretesExpressos()", c3.totalizarFretesExpressos(), soma([turbo]),
        [[0, "não reconheceu um objeto de subclasse de EntregaMoto como moto"]]);
    });

    teste("[0,40] Q14 resultado", () => {
      let Entrega = carregar("entrega", "Entrega");
      let EntregaMoto = carregar("entrega-moto", "EntregaMoto");
      let EntregaBicicleta = carregar("entrega-bicicleta", "EntregaBicicleta");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      igual("central vazia, totalizarFretesExpressos()", new CentralEntregas().totalizarFretesExpressos(), 0);
      let c: any = new CentralEntregas();
      let me1 = new EntregaMoto(1, "Ana", 10, 2, true);
      let mc = new EntregaMoto(2, "Bruno", 10, 2, false);
      let me2 = new EntregaMoto(3, "Carla", 4, 6, true);
      let todas = [me1, mc, me2, new EntregaBicicleta(4, "Davi", 10, 2, 20), new Entrega(5, "Eva", 10, 2)];
      c._entregas.push(...todas);
      igual(`motos expressas ${r(me1.calcularFrete())} e ${r(me2.calcularFrete())}, moto comum, bicicleta e entrega comum: totalizarFretesExpressos()`,
        c.totalizarFretesExpressos(), soma([me1, me2]),
        [[soma([me1, mc, me2]), "somou também a moto que não é expressa"], [soma(todas), "somou todas as entregas"], [soma([me1]), "parou na primeira moto expressa"]]);
    });

    teste("[0,20] Q15 usa instanceof", () => {
      exige("alterarDescontoBicicletas()", usaInstanceof("central-entregas", "CentralEntregas", "alterarDescontoBicicletas", ["EntregaBicicleta"]),
        "não usa instanceof EntregaBicicleta, exigido no enunciado");
    });

    teste("[0,40] Q15 seleção das entregas", () => {
      let Entrega = carregar("entrega", "Entrega");
      let EntregaMoto = carregar("entrega-moto", "EntregaMoto");
      let EntregaBicicleta = carregar("entrega-bicicleta", "EntregaBicicleta");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      let BicicletaEletrica: any = class extends EntregaBicicleta {};
      let c1: any = new CentralEntregas();
      let pendente = new EntregaBicicleta(1, "Ana", 10, 2, 10);
      marcarPendente(pendente);
      c1._entregas.push(pendente);
      tentar(() => c1.alterarDescontoBicicletas(30));
      igual("bicicleta pendente (10%), alterarDescontoBicicletas(30)", pendente.descontoPercentual, 30, [[10, "não alterou uma bicicleta pendente"]]);
      let c2: any = new CentralEntregas();
      let entregue = new EntregaBicicleta(2, "Bruno", 4, 6, 10);
      marcarEntregue(entregue);
      c2._entregas.push(entregue);
      tentar(() => c2.alterarDescontoBicicletas(30));
      igual("bicicleta já entregue (10%), alterarDescontoBicicletas(30) (deve manter 10)", entregue.descontoPercentual, 10, [[30, "alterou uma bicicleta já entregue"]]);
      let c3: any = new CentralEntregas();
      let eletrica = new BicicletaEletrica(3, "Carla", 2, 2, 5);
      marcarPendente(eletrica);
      c3._entregas.push(eletrica);
      tentar(() => c3.alterarDescontoBicicletas(30));
      igual("bicicleta pendente de uma subclasse de EntregaBicicleta (5%), alterarDescontoBicicletas(30)", eletrica.descontoPercentual, 30,
        [[5, "não reconheceu um objeto de subclasse de EntregaBicicleta como bicicleta"]]);
      let c4: any = new CentralEntregas();
      let m = new EntregaMoto(4, "Davi", 10, 2, true);
      let e = new Entrega(5, "Eva", 10, 2);
      let fm = m.calcularFrete();
      let fe = e.calcularFrete();
      c4._entregas.push(m, e);
      if (naoLanca("moto e entrega comum, alterarDescontoBicicletas(30)", () => c4.alterarDescontoBicicletas(30))) {
        igual("moto expressa: calcularFrete() não muda", m.calcularFrete(), fm);
        igual("entrega comum: calcularFrete() não muda", e.calcularFrete(), fe);
        exige("moto e entrega comum após alterarDescontoBicicletas(30)", !("descontoPercentual" in m) && !("descontoPercentual" in e),
          "atribuiu desconto a entregas que não são bicicletas");
      }
    });

    teste("[0,40] Q15 resultado", () => {
      let EntregaBicicleta = carregar("entrega-bicicleta", "EntregaBicicleta");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      naoLanca("central vazia, alterarDescontoBicicletas(30)", () => new CentralEntregas().alterarDescontoBicicletas(30));
      let c: any = new CentralEntregas();
      let bs = [new EntregaBicicleta(1, "Ana", 10, 2, 10), new EntregaBicicleta(2, "Bruno", 4, 6, 15), new EntregaBicicleta(3, "Carla", 2, 2, 5)];
      bs.forEach(marcarPendente);
      c._entregas.push(...bs);
      if (naoLanca("três bicicletas pendentes, alterarDescontoBicicletas(30)", () => c.alterarDescontoBicicletas(30))) {
        igual("três bicicletas pendentes: desconto da 1ª", bs[0].descontoPercentual, 30);
        igual("três bicicletas pendentes: desconto da 2ª", bs[1].descontoPercentual, 30, [[15, "deixou de alterar uma bicicleta pendente"]]);
        igual("três bicicletas pendentes: desconto da 3ª", bs[2].descontoPercentual, 30, [[5, "alterou só a primeira bicicleta"]]);
      }
      // o valor inválido deve passar pelo setter da Q12 (comparado com o SEU setter)
      let ref = new EntregaBicicleta(9, "Ref", 10, 2, 10);
      tentar(() => { ref.descontoPercentual = 150; });
      let c2: any = new CentralEntregas();
      let b = new EntregaBicicleta(4, "Davi", 10, 2, 10);
      marcarPendente(b);
      c2._entregas.push(b);
      tentar(() => c2.alterarDescontoBicicletas(150));
      igual("bicicleta (10%), alterarDescontoBicicletas(150): mesmo resultado do setter da Q12", b.descontoPercentual, ref.descontoPercentual,
        [[150, "o desconto foi alterado sem passar pelo setter descontoPercentual"]]);
    });

    teste("[0,30] Q16 finalizarEntrega()", () => {
      let Entrega = carregar("entrega", "Entrega");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      let c: any = new CentralEntregas();
      let e1 = new Entrega(1, "Ana", 10, 2);
      let e2 = new Entrega(2, "Bruno", 4, 6);
      let e3 = new Entrega(3, "Carla", 2, 2);
      // estado e finalizar() controlados: erros da Q1/Q4 não são cobrados de novo aqui
      for (let x of [e1, e2, e3]) { marcarPendente(x); finalizarControlado(x); }
      c._entregas.push(e1, e2, e3);
      c.finalizarEntrega(2);
      igual("entregas [1, 2, 3], finalizarEntrega(2): entrega 2 entregue", e2._entregue, true, [[false, "não finalizou a entrega encontrada"]]);
      igual("entregas [1, 2, 3], finalizarEntrega(2): entrega 1 entregue", e1._entregue, false, [[true, "finalizou a entrega errada"]]);
      igual("entregas [1, 2, 3], finalizarEntrega(2): entrega 3 entregue", e3._entregue, false, [[true, "finalizou a entrega errada"]]);
      let c2: any = new CentralEntregas();
      let f1 = new Entrega(1, "Ana", 10, 2);
      marcarPendente(f1); finalizarControlado(f1);
      c2._entregas.push(f1);
      tentar(() => c2.finalizarEntrega(99));   // ID inexistente: ignora ou lança (Q18)
      igual("entregas [1], finalizarEntrega(99): entrega 1 entregue", f1._entregue, false, [[true, "finalizou uma entrega com outro ID"]]);
    });

    teste("[0,20] Q16 reutiliza consultar() e finalizar()", () => {
      let Entrega = carregar("entrega", "Entrega");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      let c: any = new CentralEntregas();
      let e1 = new Entrega(1, "Ana", 10, 2);
      let e2 = new Entrega(2, "Bruno", 4, 6);
      c._entregas.push(e1, e2);
      let consultas = espiar(c, "consultar");
      let finalizacoes = espiar(e2, "finalizar");
      tentar(() => c.finalizarEntrega(2));
      exige("finalizarEntrega(2)", consultas.chamadas.some((a) => a[0] === 2), "não chamou consultar(2)");
      exige("finalizarEntrega(2)", finalizacoes.chamadas.length === 1, "não chamou finalizar() da entrega encontrada");
    });
  });

  // ------------------------------------------------------------ Exceções
  describe("Exceções", () => {
    teste("[0,25] Q17 EntregaError", () => {
      let EntregaError = carregar("excecoes", "EntregaError");
      let erro = new EntregaError("Erro de entrega");
      igual('new EntregaError("Erro de entrega") é um Error', erro instanceof Error, true, [[false, "a classe não herda de Error"]]);
      igual('new EntregaError("Erro de entrega").message', erro.message, "Erro de entrega", [["", "a mensagem não foi guardada"]]);
    });

    for (let [nome, msg] of [["ValorInvalidoError", "Valor inválido"], ["EntregaDuplicadaError", "Duplicada"], ["EntregaNaoEncontradaError", "Não encontrada"]]) {
      let titulo = nome == "ValorInvalidoError" ? "ValorInvalidoError herda de EntregaError" : nome;
      teste(`[0,25] Q17 ${titulo}`, () => {
        let EntregaError = carregar("excecoes", "EntregaError");
        let Classe = carregar("excecoes", nome);
        let erro = new Classe(msg);
        instancia(`new ${nome}("${msg}")`, erro, EntregaError, `a classe ${nome} não herda de EntregaError`);
        igual(`new ${nome}("${msg}").message`, erro.message, msg, [["", "a mensagem não foi guardada"]]);
      });
    }

    teste("[0,50] Q18 incluir() lança duplicada", () => {
      let Entrega = carregar("entrega", "Entrega");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      let EntregaDuplicadaError = carregar("excecoes", "EntregaDuplicadaError");
      let c: any = new CentralEntregas();
      c.incluir(new Entrega(1, "Ana", 10, 2));
      lanca("entrega 1 cadastrada, incluir(outra entrega 1)", () => c.incluir(new Entrega(1, "Outra", 3, 3)), EntregaDuplicadaError, "EntregaDuplicadaError");
      igual("quantidade após incluir duplicada (deve continuar 1)", c._entregas.length, 1, [[2, "a entrega duplicada foi incluída"]]);
      if (naoLanca("entrega 1 cadastrada, incluir(entrega 2)", () => c.incluir(new Entrega(2, "Bruno", 4, 6)))) {
        igual("quantidade após incluir(entrega 2)", c._entregas.length, 2, [[1, "não incluiu uma entrega nova"]]);
      }
    });

    teste("[0,50] Q18 finalizarEntrega() lança não encontrada", () => {
      let Entrega = carregar("entrega", "Entrega");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      let EntregaNaoEncontradaError = carregar("excecoes", "EntregaNaoEncontradaError");
      lanca("central vazia, finalizarEntrega(1)", () => new CentralEntregas().finalizarEntrega(1), EntregaNaoEncontradaError, "EntregaNaoEncontradaError");
      let c: any = new CentralEntregas();
      let e = new Entrega(1, "Ana", 10, 2);
      marcarPendente(e); finalizarControlado(e);
      c._entregas.push(e);
      lanca("entregas [1], finalizarEntrega(99)", () => c.finalizarEntrega(99), EntregaNaoEncontradaError, "EntregaNaoEncontradaError");
      if (naoLanca("entregas [1], finalizarEntrega(1)", () => c.finalizarEntrega(1))) {
        igual("entregas [1], finalizarEntrega(1): entrega 1 entregue", e._entregue, true);
      }
    });

    // Central com a entrega 1 e um incluir() controlado: lança EntregaDuplicadaError para ID repetido.
    let centralControlada = () => {
      let Entrega = carregar("entrega", "Entrega");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      let EntregaDuplicadaError = carregar("excecoes", "EntregaDuplicadaError");
      let c: any = new CentralEntregas();
      c._entregas.push(new Entrega(1, "Ana", 10, 2));
      let chamadas: number[] = [];
      let recebidos: any[] = [];
      c.incluir = (e: any) => {
        chamadas.push(e.id);
        recebidos.push(e);
        if (c._entregas.some((x: any) => x.id === e.id)) throw new EntregaDuplicadaError("Duplicada");
        c._entregas.push(e);
      };
      let nova = (id: number) => new Entrega(id, "Nova", 5, 5);
      return { c, chamadas, recebidos, nova };
    };

    teste("[0,30] Q19 reutiliza incluir()", () => {
      let { c, chamadas, recebidos, nova } = centralControlada();
      let lote = [nova(2), nova(3)];
      tentar(() => c.incluirVarias(lote));
      if (igual("entregas [1], incluirVarias([2, 3]): chamadas a incluir()", chamadas.join(", "), "2, 3",
        [["", "não chamou incluir() para as entregas"]])) {
        exige("entregas [1], incluirVarias([2, 3])", recebidos[0] === lote[0] && recebidos[1] === lote[1],
          "incluir() não recebeu as próprias entregas do lote");
      }
    });

    teste("[0,40] Q19 trata a exceção de duplicada", () => {
      let { c, chamadas, nova } = centralControlada();
      let lancou = false;
      try { c.incluirVarias([nova(2), nova(1), nova(3)]); } catch (e) { lancou = true; }
      if (exige("entregas [1], incluirVarias([2, 1, 3])", chamadas.includes(1), "não chamou incluir() para a entrega repetida")) {
        exige("entregas [1], incluirVarias([2, 1, 3])", !lancou, "a exceção de duplicada escapou do método");
      }
    });

    teste("[0,40] Q19 continua após a duplicada", () => {
      let { c, chamadas, nova } = centralControlada();
      tentar(() => c.incluirVarias([nova(2), nova(1), nova(3)]));
      if (exige("entregas [1], incluirVarias([2, 1, 3])", chamadas.includes(1), "não chamou incluir() para a entrega repetida")) {
        exige("entregas [1], incluirVarias([2, 1, 3])", chamadas.includes(3), "parou na entrega repetida e não incluiu a entrega 3");
      }
    });

    teste("[0,40] Q19 retorna a quantidade", () => {
      // usa o incluir() controlado: a contagem não depende da Q18
      let casos: [string, number[], number[], number][] = [
        ["entregas [1], incluirVarias([2, 1, 3, 2])", [1], [2, 1, 3, 2], 2],
        ["central vazia, incluirVarias([1, 2, 3])", [], [1, 2, 3], 3],
        ["entregas [1, 2], incluirVarias([1, 2])", [1, 2], [1, 2], 0],
        ["central vazia, incluirVarias([])", [], [], 0],
      ];
      for (let [descricao, iniciais, novas, esperado] of casos) {
        let { c, nova } = centralControlada();
        c._entregas = [];
        for (let id of iniciais) c._entregas.push(nova(id));
        let qtd: any;
        if (naoLanca(descricao, () => { qtd = c.incluirVarias(novas.map(nova)); })) {
          igual(descricao, qtd, esperado, [[novas.length, "contou também as duplicadas"], [undefined, "não retornou um número"]]);
        }
      }
    });
  });
});
