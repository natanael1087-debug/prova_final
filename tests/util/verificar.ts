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
    typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 0.005 : Object.is(a, b);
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
