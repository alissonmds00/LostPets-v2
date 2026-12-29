import { Module } from '@nestjs/common';
import { CepController } from './cep.controller.js';
import { Ceps } from './cep.js';
import { CidadesController } from './cidades.controller.js';
import { ViaCep } from './viacep.js';

@Module({ controllers: [CidadesController, CepController], providers: [Ceps, ViaCep], exports: [Ceps] })
export class LocalizacaoModule {}
