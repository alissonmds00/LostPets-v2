import { propriaContaSchema, type PropriaConta } from '@lost-pets/contracts';
import type { IncomingHttpHeaders } from 'node:http';
import {
  Controller,
  Get,
  Headers,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { Sessoes } from './sessao.js';

const LOGIN_RECENTE_MS = 10 * 60_000;

@Controller('conta')
export class ContaController {
  constructor(private readonly sessoes: Sessoes) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: propriaContaSchema })
  async ver(@Headers() cabecalhos: IncomingHttpHeaders): Promise<PropriaConta> {
    const { conta, sessao } = await this.sessoes.exigir(cabecalhos);
    return {
      nome: conta.nome,
      email: conta.email,
      // Ainda não há como definir senha nem aceitar os termos.
      temSenha: false,
      faltaAceite: true,
      loginRecenteComGoogle:
        sessao.meio === 'google' && Date.now() - sessao.entrouEm.getTime() <= LOGIN_RECENTE_MS,
    };
  }
}
