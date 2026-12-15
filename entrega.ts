import { ValorInvalidoError } from './excecoes';

export class Entrega {
    private _id: number;
    private _destinatario: string;
    private _distanciaKm: number;
    private _pesoKG: number;
    private _entregue: boolean;

    constructor(id: number, destinatario: string, distanciaKm: number, pesoKG: number) {
        if(distanciaKm <= 0 || pesoKG <= 0) {
            throw new ValorInvalidoError("Distância e peso devem ser valores positivos.");
        }

        this._id = id;
        this._destinatario = destinatario;
        this._distanciaKm = distanciaKm;
        this._pesoKG = pesoKG;
        this._entregue = false;
    }

    get id():number{
        return this._id;
    }

    get destinatario():string{
        return this._destinatario;
    }

    get distanciaKm():number{
        return this._distanciaKm;
    }

    get pesoKG():number{
        return this._pesoKG;
    }

    get entregue():boolean{
        return this._entregue;
    }

    set destinatario(valor: string) {
        if(valor !== "") {
        this._destinatario = valor;
        }
    }


    public calcularFrete():number {
        return 5 + (1.50 * this._distanciaKm) + (0.50 * this._pesoKG);
    }

    public finalizar():void{
        this._entregue = true;
    }

    public alterardistanciaKm(novaDistanciaKm: number):void{
        if(this._entregue){
            return;
        }

        if(novaDistanciaKm <=0) { 
            throw new ValorInvalidoError("Distância inválida");
        }
        
        this._distanciaKm = novaDistanciaKm;
    }
    
}