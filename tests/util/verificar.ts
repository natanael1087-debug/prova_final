// Utilitário dos testes — NÃO ALTERE.
// Verificações que, ao falhar, mostram a entrada usada, o valor esperado e o recebido.
// Cada teste confere TODOS os seus casos e informa todos os que falharam.

let falhas: string[] = [];

function mostrar(valor: any): string {
  if (typeof valor === "string") return `"${valor}"`;
  if (typeof valor === "number") return String(Math.round(valor * 100) / 100).replace(".", ",");
  if (Array.isArray(valor)) return `[${valor.map(mostrar).join(", ")}]`;
  return String(valor);
}

function nomeDoErro(erro: any): string {
  return erro?.constructor?.name ?? String(erro);
}

function falhar(descricao: string, detalhe: string): void {
  falhas.push(`[caso] ${descricao} → ${detalhe}`);
}

// Substitui o test() do Jest: roda o teste inteiro e, no fim, informa todas as falhas.
export function teste(nome: string, corpo: () => void): void {
  test(nome, () => {
    falhas = [];
    try {
      corpo();
    } catch (erro: any) {
      // erro inesperado no código do aluno (arquivo ausente, método inexistente...)
      let msg = String(erro?.message ?? erro).split("\n")[0];
      falhas.push(`[erro] ${nomeDoErro(erro)}: ${msg}`);
    }
    if (falhas.length > 0) {
      let lista = falhas.filter((f, i) => falhas.indexOf(f) === i);
      throw new Error(lista.join("\n"));
    }
  });
}

// Compara valores (números com tolerância de centavos).
// dicas: pares [valor recebido, explicação] para erros comuns.
export function igual(descricao: string, recebido: any, esperado: any, dicas: [any, string][] = []): boolean {
  let mesmo = (a: any, b: any) =>
    typeof a === "number" && typeof b === "number"
      ? (Number.isNaN(a) && Number.isNaN(b)) || Math.abs(a - b) < 0.005   // NaN = NaN: o esperado vem do SEU frete
      : Object.is(a, b);
  if (mesmo(recebido, esperado)) return true;
  let detalhe = `esperado ${mostrar(esperado)}, recebido ${mostrar(recebido)}`;
  for (let [valor, dica] of dicas) {
    if (mesmo(recebido, valor)) {
      detalhe += ` (${dica})`;
      break;
    }
  }
  falhar(descricao, detalhe);
  return false;
}

// Confere que um objeto é instância de uma classe.
export function instancia(descricao: string, objeto: any, Classe: any, mensagem: string): boolean {
  if (objeto instanceof Classe) return true;
  falhar(descricao, mensagem);
  return false;
}

// Confere que a ação lança uma exceção da classe informada.
export function lanca(descricao: string, acao: () => void, Classe: any, nome: string): void {
  try {
    acao();
  } catch (erro) {
    if (!(erro instanceof Classe)) falhar(descricao, `esperado lançar ${nome}, lançou ${nomeDoErro(erro)}`);
    return;
  }
  falhar(descricao, `esperado lançar ${nome}, não lançou`);
}

// Confere que a ação NÃO lança exceção.
export function naoLanca(descricao: string, acao: () => void): boolean {
  try {
    acao();
    return true;
  } catch (erro) {
    falhar(descricao, `não deveria lançar exceção, lançou ${nomeDoErro(erro)}`);
    return false;
  }
}

// Confere que um trecho aparece no código do método.
export function contem(descricao: string, codigo: string, trecho: string): void {
  if (!codigo.includes(trecho)) falhar(descricao, `não usa ${trecho.endsWith("(") ? trecho + ")" : trecho}, exigido no enunciado`);
}

// Confere que nenhum atributo ficou sem private.
export function todosPrivados(faltando: string[]): void {
  if (faltando.length > 0) falhar("atributos sem private", faltando.join(", "));
}

// Executa uma ação que pode lançar exceção ou simplesmente ser ignorada.
export function tentar(acao: () => void): void {
  try {
    acao();
  } catch (e) {
    // ignorado de propósito
  }
}

// Registra uma falha quando a condição não for satisfeita.
export function exige(descricao: string, ok: boolean, sintoma: string): boolean {
  if (!ok) falhar(descricao, sintoma);
  return ok;
}

// Envolve um método de um objeto para contar as chamadas, sem mudar o comportamento.
export function espiar(objeto: any, metodo: string): { chamadas: any[][] } {
  let registro = { chamadas: [] as any[][] };
  let original = objeto[metodo];
  if (typeof original !== "function") return registro;
  objeto[metodo] = function (...args: any[]) {
    registro.chamadas.push(args);
    return original.apply(this, args);
  };
  return registro;
}

// Estado da entrega fixado diretamente, sem depender de finalizar() nem do construtor:
// assim um erro da Parte 1 (Q1/Q4) não é cobrado de novo em outras questões.
export function marcarEntregue(e: any): void {
  e._entregue = true;
}
export function marcarPendente(e: any): void {
  e._entregue = false;
}
// Substitui finalizar() da entrega por uma versão correta (isola erros da Q4).
export function finalizarControlado(e: any): void {
  e.finalizar = function () { this._entregue = true; };
}
