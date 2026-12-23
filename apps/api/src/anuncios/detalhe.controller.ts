import { detalheDoAnuncioSchema } from '@lost-pets/contracts';
import {
  Controller,
  Get,
  NotFoundException,
  Param,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { DetalheConsulta } from './detalhe.consulta.js';

@Controller('anuncios')
export class DetalheController {
  constructor(private readonly consulta: DetalheConsulta) {}

  // O esquema também é a lista do que pode sair: campo não declarado é descartado.
  @Get(':id')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: detalheDoAnuncioSchema })
  async detalhar(@Param('id') id: string) {
    const anuncio = await this.consulta.buscar(id);
    if (!anuncio) throw new NotFoundException();
    return anuncio;
  }
}
