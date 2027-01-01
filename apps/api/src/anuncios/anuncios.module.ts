import { Module } from '@nestjs/common';
import { FilaDaVerificacao } from '../fila/fila.js';
import { IdentidadeModule } from '../identidade/index.js';
import { LocalizacaoModule } from '../localizacao/index.js';
import { DetalheConsulta } from './detalhe.consulta.js';
import { DetalheController } from './detalhe.controller.js';
import { ExigirEditavel } from './editavel.js';
import { EditarController } from './editar.controller.js';
import { Edicao } from './editar.js';
import { EncerrarController } from './encerrar.controller.js';
import { Encerramentos } from './encerrar.js';
import { FilaDeModeracaoConsulta } from './fila-de-moderacao.consulta.js';
import { Fotos } from './fotos.js';
import { LimiteDeAnuncios } from './limite.js';
import { ListaConsulta } from './lista.consulta.js';
import { ListaController } from './lista.controller.js';
import { PermissaoController } from './permissao.controller.js';
import { PublicarController } from './publicar.controller.js';
import { ProprioAnuncioConsulta } from './proprio-anuncio.consulta.js';
import { ProprioAnuncioController } from './proprio-anuncio.controller.js';
import { PropriosAnunciosConsulta } from './proprios-anuncios.consulta.js';
import { PropriosAnunciosController } from './proprios-anuncios.controller.js';
import { Publicacao } from './publicar.js';

@Module({
  imports: [IdentidadeModule, LocalizacaoModule],
  controllers: [ListaController, DetalheController, PublicarController, PermissaoController, ProprioAnuncioController, PropriosAnunciosController, EditarController, EncerrarController],
  providers: [ListaConsulta, DetalheConsulta, Publicacao, LimiteDeAnuncios, Fotos, FilaDaVerificacao, ProprioAnuncioConsulta, PropriosAnunciosConsulta, ExigirEditavel, Edicao, Encerramentos, FilaDeModeracaoConsulta],
  exports: [FilaDeModeracaoConsulta],
})
export class AnunciosModule {}
