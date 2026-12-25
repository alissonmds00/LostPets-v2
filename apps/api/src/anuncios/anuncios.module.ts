import { Module } from '@nestjs/common';
import { IdentidadeModule } from '../identidade/index.js';
import { DetalheConsulta } from './detalhe.consulta.js';
import { DetalheController } from './detalhe.controller.js';
import { Fotos } from './fotos.js';
import { ListaConsulta } from './lista.consulta.js';
import { ListaController } from './lista.controller.js';
import { PublicarController } from './publicar.controller.js';
import { Publicacao } from './publicar.js';

@Module({
  imports: [IdentidadeModule],
  controllers: [ListaController, DetalheController, PublicarController],
  providers: [ListaConsulta, DetalheConsulta, Publicacao, Fotos],
})
export class AnunciosModule {}
