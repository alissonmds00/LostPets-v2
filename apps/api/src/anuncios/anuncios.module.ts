import { Module } from '@nestjs/common';
import { DetalheConsulta } from './detalhe.consulta.js';
import { DetalheController } from './detalhe.controller.js';
import { ListaConsulta } from './lista.consulta.js';
import { ListaController } from './lista.controller.js';

@Module({ controllers: [ListaController, DetalheController], providers: [ListaConsulta, DetalheConsulta] })
export class AnunciosModule {}
