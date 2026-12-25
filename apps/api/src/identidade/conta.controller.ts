import { propriaContaSchema, type PropriaConta } from '@lost-pets/contracts';
import type { IncomingHttpHeaders } from 'node:http';
import {
  Controller,
  Get,
  Headers,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ConferirOrigem } from './conferir-origem.js';
import { Sessoes } from './sessao.js';
import { Termos } from './termos.js';

const LOGIN_RECENTE_MS = 10 * 60_000;

@Controller('conta')
@UseGuards(ConferirOrigem)
export class ContaController {
  constructor(
    private readonly sessoes: Sessoes,
    private readonly termos: Termos,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: propriaContaSchema })
  async ver(@Headers() cabecalhos: IncomingHttpHeaders): Promise<PropriaConta> {
    const { conta, sessao } = await this.sessoes.exigir(cabecalhos);
    return {
      nome: conta.nome,
      email: conta.email,
      // Ainda não há como definir senha.
      temSenha: false,
      ...(await this.termos.situacao(conta.id)),
      loginRecenteComGoogle:
        sessao.meio === 'google' && Date.now() - sessao.entrouEm.getTime() <= LOGIN_RECENTE_MS,
    };
  }
}
