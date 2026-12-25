import { parametrosDasCidadesSchema } from '@lost-pets/contracts';
import { Controller, Get, Query, StandardSchemaValidationPipe } from '@nestjs/common';
import type { z } from 'zod';
import { MUNICIPIOS } from './municipios.js';

@Controller('cidades')
export class CidadesController {
  @Get()
  listar(
    @Query({ schema: parametrosDasCidadesSchema, pipes: [new StandardSchemaValidationPipe()] })
    { uf }: z.infer<typeof parametrosDasCidadesSchema>,
  ) {
    return MUNICIPIOS[uf];
  }
}
