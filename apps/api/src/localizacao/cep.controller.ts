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
import { ViaCep } from './viacep.js';

@Controller('localizacao/cep')
@UseGuards(ExigirConta)
export class CepController {
  constructor(
    private readonly ceps: Ceps,
    private readonly viaCep: ViaCep,
  ) {}

  @Post()
  @HttpCode(200)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: cepConsultadoSchema })
  async consultar(
    @Body({ schema: consultaDeCepSchema, pipes: [new StandardSchemaValidationPipe()] })
    { cep }: z.infer<typeof consultaDeCepSchema>,
  ): Promise<CepConsultado> {
    const daTabela = await this.ceps.buscar(cep);
    const doViaCep = await this.viaCep.buscar(cep);
    // A cidade da tabela vale mais: é dela que sai o ponto.
    const encontrado = daTabela ?? doViaCep;
    // Sem o centro da cidade, um CEP fora da tabela não teria como ser publicado.
    if (!encontrado || (!daTabela && !(await this.ceps.centro(encontrado.uf, encontrado.cidade)))) {
      throw new Recusa('cep_nao_encontrado');
    }
    return {
      uf: encontrado.uf,
      cidade: encontrado.cidade,
      origem: daTabela ? 'cep' : 'cidade',
      rua: doViaCep?.rua,
      bairro: doViaCep?.bairro,
    };
  }
}
