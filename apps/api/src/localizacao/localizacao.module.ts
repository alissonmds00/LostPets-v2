import { Module } from '@nestjs/common';
import { CidadesController } from './cidades.controller.js';

@Module({ controllers: [CidadesController] })
export class LocalizacaoModule {}
