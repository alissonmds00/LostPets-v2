import { proprioAnuncioSchema } from '@lost-pets/contracts';
import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ExigirAceite, type PedidoComConta } from '../identidade/index.js';
import { ProprioAnuncioConsulta } from './proprio-anuncio.consulta.js';

@Controller('conta/anuncios')
@UseGuards(ExigirAceite)
export class ProprioAnuncioController {
  constructor(private readonly consulta: ProprioAnuncioConsulta) {}

  @Get(':id')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: proprioAnuncioSchema })
  async ver(@Req() { conta }: PedidoComConta, @Param('id') id: string) {
    const anuncio = await this.consulta.buscar(id, conta.id);
    if (!anuncio) throw new NotFoundException();
    return anuncio;
  }
}
