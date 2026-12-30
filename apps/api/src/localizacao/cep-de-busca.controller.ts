import { aproximar, cepDeBuscaSchema, consultaDeCepSchema, type CepDeBusca } from '@lost-pets/contracts';
import {
  Body,
  Controller,
  HttpCode,
  Post,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { Recusa } from '../erros/recusa.js';
import { Ceps } from './cep.js';

/** Aberta a quem não tem conta: só a tabela própria, sem o ViaCEP e sem limite (CA-69). */
@Controller('localizacao/cep-de-busca')
export class CepDeBuscaController {
  constructor(private readonly ceps: Ceps) {}

  @Post()
  @HttpCode(200)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: cepDeBuscaSchema })
  async consultar(
    @Body({ schema: consultaDeCepSchema, pipes: [new StandardSchemaValidationPipe()] })
    { cep }: z.infer<typeof consultaDeCepSchema>,
  ): Promise<CepDeBusca> {
    const encontrado = await this.ceps.buscar(cep);
    if (!encontrado) throw new Recusa('cep_nao_encontrado');
    const { uf, cidade, ponto } = encontrado;
    return { uf, cidade, ...aproximar({ latitude: ponto.y, longitude: ponto.x }) };
  }
}
