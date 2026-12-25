import { Module } from '@nestjs/common';
import { IdentidadeModule } from '../identidade/index.js';
import { DetalheConsulta } from './detalhe.consulta.js';
import { DetalheController } from './detalhe.controller.js';
import { Fotos } from './fotos.js';
import { LimiteDeAnuncios } from './limite.js';
import { ListaConsulta } from './lista.consulta.js';
import { ListaController } from './lista.controller.js';
import { PermissaoController } from './permissao.controller.js';
import { PublicarController } from './publicar.controller.js';
import { ProprioAnuncioConsulta } from './proprio-anuncio.consulta.js';
import { ProprioAnuncioController } from './proprio-anuncio.controller.js';
import { Publicacao } from './publicar.js';

@Module({
  imports: [IdentidadeModule],
  controllers: [ListaController, DetalheController, PublicarController, PermissaoController, ProprioAnuncioController],
  providers: [ListaConsulta, DetalheConsulta, Publicacao, LimiteDeAnuncios, Fotos, ProprioAnuncioConsulta],
})
export class AnunciosModule {}
