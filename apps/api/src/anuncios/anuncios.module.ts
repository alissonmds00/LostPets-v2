import { Module } from '@nestjs/common';
import { ListaConsulta } from './lista.consulta.js';
import { ListaController } from './lista.controller.js';

@Module({ controllers: [ListaController], providers: [ListaConsulta] })
export class AnunciosModule {}
