export class EntregaError extends Error {
    constructor(mensagem: string) {
        super(mensagem);
        this.name = 'EntregaError';
    }
}

export class ValorInvalidoError extends EntregaError {
    constructor(mensagem: string) {
        super(mensagem);
        this.name = 'ValorInvalidoError';
    }
}

export class EntregaDuplicadaError extends EntregaError {
    constructor(mensagem: string) {
        super(mensagem);
        this.name = 'EntregaDuplicadaError';
    }
}

export class EntregaNaoEncontradaError extends EntregaError {
    constructor(mensagem: string) {
        super(mensagem);
        this.name = 'EntregaNaoEncontradaError';
    }
}
