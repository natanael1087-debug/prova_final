import {Entrega} from './entrega.ts'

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
        if(this.consultar(entrega.id) === null) {
            this._entregas.push(entrega);
        }
    }

    public calcularFaturamento(): number {
        const entregasEntregues = this._entregas.filter(entrega => entrega.entregue);
        return entregasEntregues.reduce((total, entrega) => total + entrega.calcularFrete(), 0);
    }

}