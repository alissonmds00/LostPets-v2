import { permissaoDePublicarSchema, type PermissaoDePublicar } from '@lost-pets/contracts';
import {
  Controller,
  Get,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ExigirAceite, type PedidoComConta } from '../identidade/index.js';
import { LimiteDeAnuncios } from './limite.js';

@Controller('publicacao/permissao')
@UseGuards(ExigirAceite)
export class PermissaoController {
  constructor(private readonly limite: LimiteDeAnuncios) {}

  /** Para avisar antes do preenchimento: quem decide é o envio, que confere de novo (CA-40). */
  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: permissaoDePublicarSchema })
  async consultar(@Req() { conta }: PedidoComConta): Promise<PermissaoDePublicar> {
    const vaga = await this.limite.proximaVaga(conta.id);
    if (!vaga) return { podePublicar: true };
    return { podePublicar: false, proximaVaga: vaga.toISOString(), limite: this.limite.emVigor };
  }
}
