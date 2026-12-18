import { Entrega } from "./entrega";

export class EntregaMoto extends Entrega {
    private _expressa: boolean;

    constructor(id: number, destinatario: string, distanciaKm: number, pesoKG: number, expressa: boolean) {
        super(id, destinatario, distanciaKm, pesoKG);
        this._expressa = expressa;
    }

    public get expressa(): boolean {
        return this._expressa;
    }

    public calcularFrete(): number {
        let freteBasico = super.calcularFrete();

        freteBasico += 3;

        if(this._expressa) {
            return freteBasico += 7;
        }
        
        return freteBasico;
    }
}