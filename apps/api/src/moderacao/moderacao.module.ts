import { Module } from '@nestjs/common';
import { AnunciosModule } from '../anuncios/index.js';
import { IdentidadeModule } from '../identidade/index.js';
import { DecidirController } from './decidir.controller.js';
import { Decisoes } from './decidir.js';
import { FilaController } from './fila.controller.js';

@Module({
  imports: [AnunciosModule, IdentidadeModule],
  controllers: [FilaController, DecidirController],
  providers: [Decisoes],
})
export class ModeracaoModule {}
