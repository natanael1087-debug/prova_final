// =====================================================================
// POO 2026.2 — Sistema de Entregas
// PARTE 1 — TAREFA DE CASA (vale 1,0) — NÃO ALTERE ESTE ARQUIVO
//
// npm test           → nota por questão, com cada caso que falhou
// npm run detalhes   → erros completos do Jest
// No dia da prova os testes abaixo continuam valendo o mesmo 1,0.
// =====================================================================
import { carregar, atributosNaoPrivados } from "./util/carregar";
import { teste, igual, lanca, naoLanca, tentar, todosPrivados, marcarEntregue, marcarPendente } from "./util/verificar";

// Formata número com vírgula.
function r(n: number): string {
  return String(Math.round(n * 100) / 100).replace(".", ",");
}

// Frete esperado e erros comuns no cálculo da Entrega.
function freteEntrega(km: number, kg: number): number {
  return 5 + km * 1.5 + kg * 0.5;
}
function dicasFrete(km: number, kg: number): [number, string][] {
  return [
    [5 + km * 1.5, "o peso não entrou no cálculo"],
    [km * 1.5 + kg * 0.5, "a taxa fixa não entrou no cálculo"],
    [5 + kg * 0.5, "a distância não entrou no cálculo"],
    [5 + km * 0.5 + kg * 1.5, "os valores por km e por kg estão trocados"],
  ];
}

describe("Parte 1 — Tarefa de casa (1,0)", () => {
  // ------------------------------------------------------------ Entrega
  describe("Classe Entrega", () => {
    teste("[0,05] Q1 atributos private", () => {
      todosPrivados(atributosNaoPrivados("entrega", "Entrega",
        ["_id", "_destinatario", "_distanciaKm", "_pesoKg", "_entregue"]));
    });

    teste("[0,05] Q1 construtor", () => {
      let Entrega = carregar("entrega", "Entrega");
      for (let [id, nome, km, kg] of [[1, "Ana", 10, 2], [7, "Bruno", 3.5, 8]] as [number, string, number, number][]) {
        let e: any = new Entrega(id, nome, km, kg);
        let ent = `new Entrega(${id}, "${nome}", ${km}, ${kg})`;
        igual(`${ent}._id`, e._id, id);
        igual(`${ent}._destinatario`, e._destinatario, nome);
        igual(`${ent}._distanciaKm`, e._distanciaKm, km);
        igual(`${ent}._pesoKg`, e._pesoKg, kg);
        igual(`${ent}._entregue`, e._entregue, false, [[true, "a entrega começou como entregue"], [undefined, "_entregue não foi inicializado no local adequado"]]);
      }
    });

    teste("[0,05] Q2 getters", () => {
      let Entrega = carregar("entrega", "Entrega");
      let e: any = new Entrega(1, "Ana", 10, 2);
      // estado interno fixado aqui: um erro no construtor (Q1) não derruba os getters
      e._id = 7; e._destinatario = "Bia"; e._distanciaKm = 12; e._pesoKg = 3; e._entregue = false;
      let ent = 'entrega com _id 7, _destinatario "Bia", _distanciaKm 12, _pesoKg 3';
      igual(`${ent}: id`, e.id, 7);
      igual(`${ent}: destinatario`, e.destinatario, "Bia");
      igual(`${ent}: distanciaKm`, e.distanciaKm, 12, [[3, "o getter retorna o peso"]]);
      igual(`${ent}: pesoKg`, e.pesoKg, 3, [[12, "o getter retorna a distância"]]);
      igual(`${ent} e _entregue false: entregue`, e.entregue, false);
      e._entregue = true;
      igual(`${ent} e _entregue true: entregue`, e.entregue, true);
    });

    teste("[0,05] Q2 set destinatario", () => {
      let Entrega = carregar("entrega", "Entrega");
      let e1 = new Entrega(1, "Ana", 10, 2);
      e1.destinatario = "Bruno";
      igual('destinatário "Ana", destinatario = "Bruno"', e1.destinatario, "Bruno", [["Ana", "o setter não alterou um valor válido"]]);
      let e2 = new Entrega(2, "Ana", 10, 2);
      e2.destinatario = "";
      igual('destinatário "Ana", destinatario = "" (deve manter "Ana")', e2.destinatario, "Ana", [["", "o setter aceitou string vazia"]]);
    });

    teste("[0,10] Q3 calcularFrete()", () => {
      let Entrega = carregar("entrega", "Entrega");
      for (let [km, kg] of [[10, 2], [4, 6], [1, 1]]) {
        igual(`new Entrega(1, "Ana", ${km}, ${kg}).calcularFrete()`, new Entrega(1, "Ana", km, kg).calcularFrete(), freteEntrega(km, kg), dicasFrete(km, kg));
      }
    });

    teste("[0,05] Q4 finalizar()", () => {
      let Entrega = carregar("entrega", "Entrega");
      let e = new Entrega(1, "Ana", 10, 2);
      e.finalizar();
      if (igual("entrega pendente, finalizar(): entregue", e.entregue, true, [[false, "finalizar() não marcou a entrega como entregue"]])) {
        e.finalizar();
        igual("entrega já finalizada, finalizar() de novo: entregue", e.entregue, true, [[false, "chamar finalizar() de novo desfez a finalização"]]);
      }
    });

    teste("[0,05] Q4 alterarDistancia()", () => {
      let Entrega = carregar("entrega", "Entrega");
      let e1 = new Entrega(1, "Ana", 10, 2); marcarPendente(e1);
      e1.alterarDistancia(15);
      igual("entrega pendente com 10 km, alterarDistancia(15)", e1.distanciaKm, 15, [[10, "não alterou uma distância válida de uma entrega pendente"]]);
      let e2 = new Entrega(2, "Bruno", 10, 2); marcarPendente(e2);
      tentar(() => e2.alterarDistancia(0));   // pode ignorar ou lançar exceção (Q9)
      igual("entrega pendente com 10 km, alterarDistancia(0) (deve manter 10)", e2.distanciaKm, 10, [[0, "aceitou distância zero"]]);
      let e3 = new Entrega(3, "Carla", 10, 2); marcarPendente(e3);
      tentar(() => e3.alterarDistancia(-4));
      igual("entrega pendente com 10 km, alterarDistancia(-4) (deve manter 10)", e3.distanciaKm, 10, [[-4, "aceitou distância negativa"]]);
      let e4 = new Entrega(4, "Davi", 10, 2);
      marcarEntregue(e4);
      tentar(() => e4.alterarDistancia(30));
      igual("entrega finalizada com 10 km, alterarDistancia(30) (deve manter 10)", e4.distanciaKm, 10, [[30, "alterou uma entrega já entregue"]]);
    });
  });

  // ------------------------------------------------------------ CentralEntregas
  describe("Classe CentralEntregas", () => {
    teste("[0,05] Q5 _entregas private e vazio", () => {
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      todosPrivados(atributosNaoPrivados("central-entregas", "CentralEntregas", ["_entregas"]));
      let c: any = new CentralEntregas();
      if (igual("new CentralEntregas()._entregas é um array", Array.isArray(c._entregas), true, [[false, "_entregas não foi inicializado corretamente"]])) {
        igual("new CentralEntregas()._entregas.length", c._entregas.length, 0);
      }
    });

    teste("[0,05] Q5 consultar()", () => {
      let Entrega = carregar("entrega", "Entrega");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      let vazia: any = new CentralEntregas();
      igual("central vazia, consultar(1)", vazia.consultar(1), null, [[undefined, "não retornou null"]]);
      let c: any = new CentralEntregas();
      c._entregas.push(new Entrega(1, "Ana", 10, 2), new Entrega(2, "Bruno", 4, 6), new Entrega(3, "Carla", 2, 2));
      igual("entregas [1, 2, 3], consultar(1).destinatario (primeira)", c.consultar(1)?.destinatario, "Ana");
      igual("entregas [1, 2, 3], consultar(3).destinatario (última)", c.consultar(3)?.destinatario, "Carla", [[undefined, "a busca parou antes do fim do array"]]);
      igual("entregas [1, 2, 3], consultar(99)", c.consultar(99), null, [[undefined, "não retornou null"]]);
    });

    teste("[0,10] Q6 incluir() sem ID repetido", () => {
      let Entrega = carregar("entrega", "Entrega");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      let c1: any = new CentralEntregas();
      c1.incluir(new Entrega(1, "Ana", 10, 2));
      c1.incluir(new Entrega(2, "Bruno", 4, 6));
      igual("central vazia, incluir(1) e incluir(2): quantidade", c1._entregas.length, 2, [[0, "incluir() não adicionou ao array"]]);
      let c2: any = new CentralEntregas();
      c2.incluir(new Entrega(1, "Ana", 10, 2));
      tentar(() => c2.incluir(new Entrega(1, "Outra", 3, 3)));   // pode ignorar ou lançar exceção (Q18)
      igual("entrega 1 cadastrada, incluir(outra entrega 1): quantidade (deve continuar 1)", c2._entregas.length, 1, [[2, "incluiu uma entrega com ID repetido"]]);
      igual("entrega 1 cadastrada, incluir(outra entrega 1): consultar(1).destinatario", c2.consultar(1)?.destinatario, "Ana", [["Outra", "a entrega repetida substituiu a original"]]);
    });

    teste("[0,15] Q7 calcularFaturamento()", () => {
      let Entrega = carregar("entrega", "Entrega");
      let CentralEntregas = carregar("central-entregas", "CentralEntregas");
      // Os valores esperados usam o seu calcularFrete(): aqui só a soma é avaliada.
      let nova = () => {
        let c: any = new CentralEntregas();
        let e = [new Entrega(1, "Ana", 10, 2), new Entrega(2, "Bruno", 4, 6), new Entrega(3, "Carla", 2, 2)];
        e.forEach(marcarPendente);
        c._entregas.push(...e);
        return { c, e, f: e.map((x: any) => x.calcularFrete()) };
      };
      igual("central vazia, calcularFaturamento()", new CentralEntregas().calcularFaturamento(), 0);
      let a = nova();
      let todos = a.f[0] + a.f[1] + a.f[2];
      igual(`fretes ${r(a.f[0])}, ${r(a.f[1])} e ${r(a.f[2])}, nenhuma entregue`, a.c.calcularFaturamento(), 0,
        [[todos, "somou também as entregas não entregues"]]);
      let b = nova();
      marcarEntregue(b.e[0]);
      marcarEntregue(b.e[2]);
      igual(`fretes ${r(b.f[0])} (entregue), ${r(b.f[1])} e ${r(b.f[2])} (entregue)`, b.c.calcularFaturamento(), b.f[0] + b.f[2],
        [[todos, "somou também as entregas não entregues"], [b.f[1], "somou as não entregues em vez das entregues"], [b.f[0], "parou na primeira entrega entregue"]]);
      let d = nova();
      d.e.forEach(marcarEntregue);
      igual(`fretes ${r(d.f[0])}, ${r(d.f[1])} e ${r(d.f[2])}, todas entregues`, d.c.calcularFaturamento(), todos);
    });
  });

  // ------------------------------------------------------------ Exceções
  describe("Exceções", () => {
    teste("[0,10] Q8 ValorInvalidoError", () => {
      let ValorInvalidoError = carregar("excecoes", "ValorInvalidoError");
      let erro = new ValorInvalidoError("Distância inválida");
      igual('new ValorInvalidoError("Distância inválida") é um Error', erro instanceof Error, true, [[false, "a classe não herda de Error"]]);
      igual('new ValorInvalidoError("Distância inválida").message', erro.message, "Distância inválida", [["", "a mensagem não foi guardada"]]);
    });

    teste("[0,05] Q9 exceção no construtor", () => {
      let Entrega = carregar("entrega", "Entrega");
      let ValorInvalidoError = carregar("excecoes", "ValorInvalidoError");
      lanca('new Entrega(1, "Ana", 0, 2) (distância zero)', () => new Entrega(1, "Ana", 0, 2), ValorInvalidoError, "ValorInvalidoError");
      lanca('new Entrega(1, "Ana", -5, 2) (distância negativa)', () => new Entrega(1, "Ana", -5, 2), ValorInvalidoError, "ValorInvalidoError");
      lanca('new Entrega(1, "Ana", 10, 0) (peso zero)', () => new Entrega(1, "Ana", 10, 0), ValorInvalidoError, "ValorInvalidoError");
      lanca('new Entrega(1, "Ana", 10, -1) (peso negativo)', () => new Entrega(1, "Ana", 10, -1), ValorInvalidoError, "ValorInvalidoError");
      naoLanca('new Entrega(1, "Ana", 10, 2) (valores válidos)', () => new Entrega(1, "Ana", 10, 2));
      naoLanca('new Entrega(1, "Ana", 0.5, 0.1) (valores pequenos, mas positivos)', () => new Entrega(1, "Ana", 0.5, 0.1));
    });

    teste("[0,10] Q9 exceção em alterarDistancia()", () => {
      let Entrega = carregar("entrega", "Entrega");
      let ValorInvalidoError = carregar("excecoes", "ValorInvalidoError");
      let e1 = new Entrega(1, "Ana", 10, 2); marcarPendente(e1);
      lanca("entrega pendente com 10 km, alterarDistancia(0)", () => e1.alterarDistancia(0), ValorInvalidoError, "ValorInvalidoError");
      igual("distância após alterarDistancia(0) (deve manter 10)", e1.distanciaKm, 10, [[0, "alterou a distância antes de lançar a exceção"]]);
      let e2 = new Entrega(2, "Bruno", 10, 2); marcarPendente(e2);
      lanca("entrega pendente com 10 km, alterarDistancia(-3)", () => e2.alterarDistancia(-3), ValorInvalidoError, "ValorInvalidoError");
      let e3 = new Entrega(3, "Carla", 10, 2); marcarPendente(e3);
      if (naoLanca("entrega pendente com 10 km, alterarDistancia(20)", () => e3.alterarDistancia(20))) {
        igual("distância após alterarDistancia(20)", e3.distanciaKm, 20);
      }
      let e4 = new Entrega(4, "Davi", 10, 2);
      marcarEntregue(e4);
      if (naoLanca("entrega finalizada, alterarDistancia(20) (não deve lançar)", () => e4.alterarDistancia(20))) {
        igual("entrega finalizada, distância após alterarDistancia(20) (deve manter 10)", e4.distanciaKm, 10, [[20, "alterou uma entrega já entregue"]]);
      }
    });
  });
});
