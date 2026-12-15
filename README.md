# POO 2026.2 — Sistema de Entregas (Delivery)

Projeto da **tarefa de casa** (vale 1,0 da avaliação final). No dia da prova você
continuará **este mesmo projeto**, então guarde-o bem (GitHub, pendrive, e-mail).

## Como rodar

```bash
npm install      # só na primeira vez
npm test          # mostra a NOTA, uma linha por questão
npm run detalhes  # mostra os erros completos de cada teste
```

A cada questão ou método implementado, rode `npm test` para conferir a
pontuação atual e ver o que ainda falta.

## Onde escrever o código

Crie os arquivos dentro de `src/`, exatamente com estes nomes:

| Arquivo                     | O que exporta                     |
|-----------------------------|-----------------------------------|
| `src/entrega.ts`            | `export class Entrega`            |
| `src/central-entregas.ts`   | `export class CentralEntregas`    |
| `src/excecoes.ts`           | `export class ValorInvalidoError` |

## Regras

- **Faça a tarefa sem IA.** No dia da prova não será permitida nenhuma forma de
  assistência (IA, internet ou colegas), e você vai continuar este código sozinho(a).

- Não altere nada na pasta `tests/`.
- Cada teste indica a questão e quanto vale, por exemplo `[0,05] Q1 ...`.
