import {Entrega} from './entrega.js'
import {EntregaMoto} from './entrega-moto.js'
import {EntregaBicicleta} from './entrega-bicicleta.js'
import {EntregaDuplicadaError, EntregaNaoEncontradaError } from "./excecoes";

export class CentralEntregas{
    private _entregas: Entrega[];

    constructor() {
        this._entregas = [];
    }

    public consultar(id:number): Entrega | null {
        for(const entrega of this._entregas) {
            if(entrega.id === id) {
                return entrega;
            }
        }
        return null;
    }

    public incluir(entrega: Entrega): void {
    if (this.consultar(entrega.id) !== null) {
        throw new EntregaDuplicadaError("Entrega já cadastrada!");
    }

    this._entregas.push(entrega);

}

    public calcularFaturamento(): number {
        let total = 0;

        for(const entrega of this._entregas) {
            if(entrega.entregue) {
                total += entrega.calcularFrete();
            }
        }
        return total;
    }

    public totatizarFretesExpressos(): number {
        let total = 0;

        for(const entrega of this._entregas) {
            if(entrega instanceof EntregaMoto && entrega.expressa) {
                total += entrega.calcularFrete();
            }
        }
        return total;
    }

    public alterarDescontoBicicletas(novoPercentual: number): void {
        for(const entrega of this._entregas) {
            if(entrega instanceof EntregaBicicleta && !entrega.entregue) {
                entrega.descontoPercentual = novoPercentual;
            }
        }
    }

    public finalizarEntrega(id: number): void {
        const entrega = this.consultar(id);

        if (entrega === null) {
         throw new EntregaNaoEncontradaError("Entrega não encontrada!");
        }

        entrega.finalizar();
    }

    public incluirVarias(entregas: Entrega[]): number {
        let quantidade = 0;

         for (const entrega of entregas) {
             try {
                this.incluir(entrega);
                quantidade++;
            } catch (erro) {
                if (erro instanceof EntregaDuplicadaError) {
                    continue;
                }
                throw erro;
            }
        }

        return quantidade;
    }
}