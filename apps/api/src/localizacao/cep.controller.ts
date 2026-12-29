import { cepConsultadoSchema, consultaDeCepSchema, type CepConsultado } from '@lost-pets/contracts';
import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { IncomingMessage } from 'node:http';
import type { z } from 'zod';
import { LimiteDeConsultasAtingido, Recusa } from '../erros/recusa.js';
import { Ceps } from './cep.js';
import { ExigirConta } from './exigir-conta.js';
import { LimiteDeConsultas } from './limite.js';
import { ViaCep } from './viacep.js';

@Controller('localizacao/cep')
@UseGuards(ExigirConta)
export class CepController {
  constructor(
    private readonly ceps: Ceps,
    private readonly viaCep: ViaCep,
    private readonly limite: LimiteDeConsultas,
  ) {}

  @Post()
  @HttpCode(200)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: cepConsultadoSchema })
  async consultar(
    @Body({ schema: consultaDeCepSchema, pipes: [new StandardSchemaValidationPipe()] })
    { cep }: z.infer<typeof consultaDeCepSchema>,
    /** A guarda da conta, de `identidade`, a deixa no pedido. */
    @Req() pedido: IncomingMessage & { conta: { id: string } },
  ): Promise<CepConsultado> {
    // Só chega aqui o CEP com formato válido: o inválido não conta (CA-58).
    const semVagaAte = await this.limite.reservar(pedido.conta.id);
    if (semVagaAte) throw new LimiteDeConsultasAtingido(semVagaAte);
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
