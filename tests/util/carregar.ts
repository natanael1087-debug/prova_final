// Utilitário dos testes — NÃO ALTERE.
// Carrega uma classe de src/ sem derrubar os outros testes caso o arquivo
// ainda não exista ou tenha erro. Cada teste que depender dela falha sozinho.
import * as fs from "fs";
import * as path from "path";
import * as ts from "typescript";

let RAIZ = path.join(__dirname, "..", "..", "src");

export function carregar(arquivo: string, nome: string): any {
  let caminho = path.join(RAIZ, arquivo);
  let modulo: any;
  try {
    modulo = require(caminho);
  } catch (erro: any) {
    throw new Error(
      `Não consegui carregar ${arquivo}.ts (${String(erro?.message ?? erro).split("\n")[0]})`
    );
  }
  if (modulo[nome] === undefined) {
    let outros = Object.keys(modulo).join(", ");
    throw new Error(`${arquivo}.ts não exporta "${nome}"` + (outros ? ` (encontrei ${outros})` : ` (nenhuma classe exportada)`));
  }
  return modulo[nome];
}

// Verifica no código-fonte se a classe declara os atributos como private.
export function atributosNaoPrivados(arquivo: string, classe: string, atributos: string[]): string[] {
  let caminho = path.join(RAIZ, arquivo + ".ts");
  if (!fs.existsSync(caminho)) {
    throw new Error(`Arquivo ${arquivo}.ts não encontrado`);
  }
  let fonte = ts.createSourceFile(caminho, fs.readFileSync(caminho, "utf8"), ts.ScriptTarget.ES2020, true);
  let privados = new Set<string>();
  let achouClasse = false;
  let visitar = (no: ts.Node): void => {
    if (ts.isClassDeclaration(no) && no.name?.text === classe) {
      achouClasse = true;
      for (let membro of no.members) {
        let mods = ts.canHaveModifiers(membro) ? ts.getModifiers(membro) ?? [] : [];
        let ehPrivado = mods.some((m) => m.kind === ts.SyntaxKind.PrivateKeyword);
        if (ts.isPropertyDeclaration(membro) && ehPrivado && ts.isIdentifier(membro.name)) {
          privados.add(membro.name.text);
        }
        // atributos declarados no construtor: constructor(private _x: number)
        if (ts.isConstructorDeclaration(membro)) {
          for (let p of membro.parameters) {
            let pm = ts.getModifiers(p) ?? [];
            if (pm.some((m) => m.kind === ts.SyntaxKind.PrivateKeyword) && ts.isIdentifier(p.name)) {
              privados.add(p.name.text);
            }
          }
        }
      }
    }
    ts.forEachChild(no, visitar);
  };
  visitar(fonte);
  if (!achouClasse) throw new Error(`Classe ${classe} não encontrada em ${arquivo}.ts`);
  return atributos.filter((a) => !privados.has(a));
}

// Devolve o código-fonte do corpo de um método da classe (para verificar,
// por exemplo, se usa instanceof ou super.calcularFrete()).
export function corpoMetodo(arquivo: string, classe: string, metodo: string): string {
  let caminho = path.join(RAIZ, arquivo + ".ts");
  if (!fs.existsSync(caminho)) {
    throw new Error(`Arquivo ${arquivo}.ts não encontrado`);
  }
  let fonte = ts.createSourceFile(caminho, fs.readFileSync(caminho, "utf8"), ts.ScriptTarget.ES2020, true);
  let corpo: string | null = null;
  let visitar = (no: ts.Node): void => {
    if (ts.isClassDeclaration(no) && no.name?.text === classe) {
      for (let membro of no.members) {
        if (ts.isMethodDeclaration(membro) && membro.name.getText(fonte) === metodo && membro.body) {
          corpo = membro.body.getText(fonte);
        }
      }
    }
    ts.forEachChild(no, visitar);
  };
  visitar(fonte);
  if (corpo === null) throw new Error(`Método ${metodo}() não encontrado na classe ${classe}`);
  return corpo;
}

// Percorre o corpo de um método procurando um nó que satisfaça o critério
// (análise sintática: comentários e textos não contam).
function procurarNoMetodo(arquivo: string, classe: string, metodo: string, criterio: (no: ts.Node) => boolean): boolean {
  let caminho = path.join(RAIZ, arquivo + ".ts");
  if (!fs.existsSync(caminho)) throw new Error(`Arquivo ${arquivo}.ts não encontrado`);
  let fonte = ts.createSourceFile(caminho, fs.readFileSync(caminho, "utf8"), ts.ScriptTarget.ES2020, true);
  let corpo: ts.Node | null = null;
  let visitarClasse = (no: ts.Node): void => {
    if (ts.isClassDeclaration(no) && no.name?.text === classe) {
      for (let membro of no.members) {
        if (ts.isMethodDeclaration(membro) && membro.name.getText(fonte) === metodo && membro.body) corpo = membro.body;
      }
    }
    ts.forEachChild(no, visitarClasse);
  };
  visitarClasse(fonte);
  if (corpo === null) throw new Error(`Método ${metodo}() não encontrado na classe ${classe}`);
  let achou = false;
  let visitar = (no: ts.Node): void => {
    if (achou) return;
    if (criterio(no)) achou = true;
    else ts.forEachChild(no, visitar);
  };
  visitar(corpo);
  return achou;
}

// O método chama super.<alvo>(...)?
export function chamaSuper(arquivo: string, classe: string, metodo: string, alvo: string): boolean {
  return procurarNoMetodo(arquivo, classe, metodo, (no) =>
    ts.isCallExpression(no) &&
    ts.isPropertyAccessExpression(no.expression) &&
    no.expression.expression.kind === ts.SyntaxKind.SuperKeyword &&
    no.expression.name.text === alvo);
}

// Nome da classe à direita do instanceof, ignorando parênteses: x instanceof (EntregaMoto).
function semParenteses(no: ts.Node): string {
  while (ts.isParenthesizedExpression(no)) no = no.expression;
  return ts.isIdentifier(no) ? no.text : "";
}

// O método usa "x instanceof <uma das classes>"?
export function usaInstanceof(arquivo: string, classe: string, metodo: string, classes: string[]): boolean {
  return procurarNoMetodo(arquivo, classe, metodo, (no) =>
    ts.isBinaryExpression(no) &&
    no.operatorToken.kind === ts.SyntaxKind.InstanceOfKeyword &&
    classes.includes(semParenteses(no.right)));
}
