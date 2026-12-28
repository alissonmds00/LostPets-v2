import { Inject, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';

/**
 * As guardas da conta, dadas por `AppModule`: quem as implementa é `identidade`, de nível acima, que este módulo não pode
 * importar (ADR-0005). Sem elas, a API não sobe.
 */
export const GUARDAS_DA_CONTA = Symbol('GUARDAS_DA_CONTA');

/** Exige o que publicar exige: pedido do nosso site, sessão e aceite atual dos termos. */
@Injectable()
export class ExigirConta implements CanActivate {
  constructor(@Inject(GUARDAS_DA_CONTA) private readonly guardas: CanActivate[]) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    for (const guarda of this.guardas) if (!(await guarda.canActivate(contexto))) return false;
    return true;
  }
}
