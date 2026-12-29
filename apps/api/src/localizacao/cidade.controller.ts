import { aproximar, cidadeSugeridaSchema, pontoSchema, type CidadeSugerida, type Ponto } from '@lost-pets/contracts';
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
import { Recusa } from '../erros/recusa.js';
import { ficaNoBrasil } from './brasil.js';
import { Ceps } from './cep.js';
import { ExigirConta } from './exigir-conta.js';

@Controller('localizacao/cidade')
@UseGuards(ExigirConta)
export class CidadeController {
  constructor(private readonly ceps: Ceps) {}

  /** Não chama o ViaCEP e, por isso, não conta no limite de consultas (CA-58). */
  @Post()
  @HttpCode(200)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: cidadeSugeridaSchema })
  async sugerir(
    @Body({ schema: pontoSchema, pipes: [new StandardSchemaValidationPipe()] }) recebido: Ponto,
  ): Promise<CidadeSugerida> {
    // Daqui em diante, só o aproximado (ADR-0002).
    const ponto = aproximar(recebido);
    if (!ficaNoBrasil(ponto)) throw new Recusa('requisicao_invalida');
    return this.ceps.maisProximo(ponto);
  }
}
