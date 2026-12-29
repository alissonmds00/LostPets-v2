import { Module } from '@nestjs/common';
import { CepController } from './cep.controller.js';
import { Ceps } from './cep.js';
import { CidadeController } from './cidade.controller.js';
import { CidadesController } from './cidades.controller.js';
import { LimiteDeConsultas } from './limite.js';
import { ViaCep } from './viacep.js';

@Module({
  controllers: [CidadesController, CepController, CidadeController],
  providers: [Ceps, LimiteDeConsultas, ViaCep],
  exports: [Ceps],
})
export class LocalizacaoModule {}
