import { paginaDosPropriosSchema } from '@lost-pets/contracts';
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
import { PropriosAnunciosConsulta } from './proprios-anuncios.consulta.js';

@Controller('conta/anuncios')
@UseGuards(ExigirAceite)
export class PropriosAnunciosController {
  constructor(private readonly consulta: PropriosAnunciosConsulta) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: paginaDosPropriosSchema })
  listar(@Req() { conta }: PedidoComConta) {
    return this.consulta.listar(conta.id);
  }
}
