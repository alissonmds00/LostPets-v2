import { Module } from '@nestjs/common';
import { AnunciosModule } from '../anuncios/index.js';
import { IdentidadeModule } from '../identidade/index.js';
import { FilaController } from './fila.controller.js';

@Module({
  imports: [AnunciosModule, IdentidadeModule],
  controllers: [FilaController],
})
export class ModeracaoModule {}
