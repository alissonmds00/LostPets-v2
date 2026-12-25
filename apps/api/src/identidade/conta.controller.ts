import { edicaoDoNomeSchema, propriaContaSchema, type PropriaConta } from '@lost-pets/contracts';
import type { IncomingHttpHeaders, IncomingMessage } from 'node:http';
import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Patch,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { ConferirOrigem } from './conferir-origem.js';
import { SessoesComAceite } from './exigir-aceite.js';
import { Nomes } from './nome.js';
import { Sessoes } from './sessao.js';
import { Termos } from './termos.js';

const LOGIN_RECENTE_MS = 10 * 60_000;

@Controller('conta')
@UseGuards(ConferirOrigem)
export class ContaController {
  constructor(
    private readonly sessoes: Sessoes,
    private readonly termos: Termos,
    private readonly comAceite: SessoesComAceite,
    private readonly nomes: Nomes,
  ) {}

  @Patch()
  @HttpCode(204)
  async editar(
    @Req() pedido: IncomingMessage & { id: string },
    @Body({ schema: edicaoDoNomeSchema, pipes: [new StandardSchemaValidationPipe()] })
    { nome }: z.infer<typeof edicaoDoNomeSchema>,
  ): Promise<void> {
    const { conta } = await this.comAceite.exigir(pedido.headers);
    await this.nomes.alterar(conta.id, nome, pedido.id);
  }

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
