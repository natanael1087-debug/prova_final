import {Entrega} from "./entrega";

export class EntregaBicicleta extends Entrega {
    private _descontoPercentual: number;

    constructor(id: number, destinatario: string, distanciaKm: number, pesoKG: number, descontoPercentual: number) {
        super(id, destinatario, distanciaKm, pesoKG);
        this._descontoPercentual = descontoPercentual;
    }

    public get descontoPercentual(): number {
        return this._descontoPercentual;
    }

    set descontoPercentual(valor: number) {
        if(valor >= 0 && valor <= 100) {
            this._descontoPercentual = valor;
        }

        return;
    }

    public calcularFrete(): number {
        let freteBasico = super.calcularFrete();
        return freteBasico - (freteBasico * this._descontoPercentual / 100);
    }
}