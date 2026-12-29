import { cepConsultadoSchema, consultaDeCepSchema, type CepConsultado } from '@lost-pets/contracts';
import {
  Body,
  Controller,
  HttpCode,
  Post,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { Recusa } from '../erros/recusa.js';
import { Ceps } from './cep.js';
import { ExigirConta } from './exigir-conta.js';

@Controller('localizacao/cep')
@UseGuards(ExigirConta)
export class CepController {
  constructor(private readonly ceps: Ceps) {}

  @Post()
  @HttpCode(200)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: cepConsultadoSchema })
  async consultar(
    @Body({ schema: consultaDeCepSchema, pipes: [new StandardSchemaValidationPipe()] })
    { cep }: z.infer<typeof consultaDeCepSchema>,
  ): Promise<CepConsultado> {
    const encontrado = await this.ceps.buscar(cep);
    if (!encontrado) throw new Recusa('cep_nao_encontrado');
    return { uf: encontrado.uf, cidade: encontrado.cidade, origem: 'cep' };
  }
}
