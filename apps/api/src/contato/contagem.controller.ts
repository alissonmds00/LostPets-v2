import { idDoAnuncioSchema, quantidadesSchema, type Quantidades } from '@lost-pets/contracts';
import {
  Controller,
  Get,
  Query,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { z } from 'zod';
import { ExigirAceite, type PedidoComConta } from '../identidade/index.js';
import { ContagemConsulta } from './contagem.consulta.js';

/** `anuncio` repetido na URL; um só chega como texto. O máximo é o de uma parte da lista. */
const pedidoSchema = z.object({
  anuncio: z.preprocess(
    (valor) => (typeof valor === 'string' ? [valor] : valor),
    z.array(idDoAnuncioSchema).min(1).max(50),
  ),
});

@Controller('conta/pedidos-de-contato')
@UseGuards(ExigirAceite)
export class ContagemController {
  constructor(private readonly consulta: ContagemConsulta) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: quantidadesSchema })
  async contar(
    @Req() { conta }: PedidoComConta,
    @Query({ schema: pedidoSchema, pipes: [new StandardSchemaValidationPipe()] })
    { anuncio }: z.infer<typeof pedidoSchema>,
  ): Promise<Quantidades> {
    return { quantidades: await this.consulta.contar(conta.id, anuncio) };
  }
}
