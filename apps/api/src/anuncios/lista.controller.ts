import { paginaDeAnunciosSchema } from '@lost-pets/contracts';
import {
  Controller,
  Get,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { ListaConsulta } from './lista.consulta.js';

@Controller('anuncios')
export class ListaController {
  constructor(private readonly consulta: ListaConsulta) {}

  // O esquema também é a lista do que pode sair: campo não declarado é descartado.
  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: paginaDeAnunciosSchema })
  listar() {
    return this.consulta.listar();
  }
}
