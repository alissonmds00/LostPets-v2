import { edicaoDoNomeSchema, propriaContaSchema, type PropriaConta } from '@lost-pets/contracts';
import type { IncomingHttpHeaders, IncomingMessage } from 'node:http';
import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Inject,
  Patch,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { ConferirOrigem } from './conferir-origem.js';
import { SessoesComAceite } from './exigir-aceite.js';
import { ehAdministrador } from './exigir-administrador.js';
import { Nomes } from './nome.js';
import { Senhas } from './senha.js';
import { loginRecenteComGoogle, Sessoes } from './sessao.js';
import { Termos } from './termos.js';

@Controller('conta')
@UseGuards(ConferirOrigem)
export class ContaController {
  constructor(
    private readonly sessoes: Sessoes,
    private readonly termos: Termos,
    private readonly comAceite: SessoesComAceite,
    private readonly nomes: Nomes,
    private readonly senhas: Senhas,
    @Inject(BANCO) private readonly banco: Banco,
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
      temSenha: await this.senhas.existe(conta.id),
      ...(await this.termos.situacao(conta.id)),
      loginRecenteComGoogle: loginRecenteComGoogle(sessao),
      administrador: await ehAdministrador(this.banco, conta.id),
    };
  }
}
