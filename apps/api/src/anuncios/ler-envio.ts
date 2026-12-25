import {
  MAXIMO_DE_FOTOS,
  MAXIMO_DOS_DADOS_EM_BYTES,
  maximoDoEnvio,
  PARTE_DAS_FOTOS,
  PARTE_DOS_DADOS,
} from '@lost-pets/contracts';
import { Inject, Injectable, type CallHandler, type ExecutionContext, type NestInterceptor } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import type { IncomingMessage } from 'node:http';
import type { Readable } from 'node:stream';
import { z } from 'zod';
import { CONFIG, type Config } from '../config.js';
import { Recusa } from '../erros/recusa.js';

/** A parte dos dados chega como texto. */
const jsonSchema = z.string().transform((texto, contexto): unknown => {
  try {
    return JSON.parse(texto);
  } catch {
    contexto.addIssue({ code: 'custom', message: 'JSON inválido' });
    return z.NEVER;
  }
});

/** Aqui só se abre o envio: os campos são validados juntos com as fotos, em `validar.ts`. */
export const envioSchema = z.object({ [PARTE_DOS_DADOS]: jsonSchema });

/** Um arquivo da parte das fotos. Sem `buffer`, passou do tamanho máximo e foi descartado durante a leitura. */
export interface FotoRecebida {
  buffer?: Buffer;
}

interface Leitura {
  bytes: number;
  fotos: number;
}

/**
 * Lê o envio com fotos sem guardar mais do que cabe nos limites. O que passa deles é descartado conforme chega, mas lido
 * até o fim: responder com o envio pela metade derrubaria a conexão, e quem envia não receberia a recusa.
 */
@Injectable()
export class LerEnvio implements NestInterceptor {
  private readonly leituras = new WeakMap<IncomingMessage, Leitura>();
  private readonly maximoDoEnvio: number;
  private readonly multer: NestInterceptor;

  constructor(@Inject(CONFIG) config: Config) {
    const maximoDaFoto = config.FOTO_TAMANHO_MAXIMO_EM_BYTES;
    this.maximoDoEnvio = maximoDoEnvio(maximoDaFoto);
    const Multer = AnyFilesInterceptor({
      // Arquivo de outra parte é descartado, como os campos fora do contrato.
      fileFilter: (_pedido, { fieldname }, aceitar) => aceitar(null, fieldname === PARTE_DAS_FOTOS),
      // O limite de tamanho do multer não serve: ele não diz qual foto passou.
      limits: { fields: 1, fieldSize: MAXIMO_DOS_DADOS_EM_BYTES },
      storage: {
        _handleFile: (pedido: IncomingMessage, { stream }: { stream: Readable }, pronto: (erro: unknown, foto?: FotoRecebida) => void) => {
          const leitura = this.leituras.get(pedido)!;
          // A foto a mais só é contada.
          let cabe = ++leitura.fotos <= MAXIMO_DE_FOTOS;
          let tamanho = 0;
          let pedacos: Buffer[] = [];
          stream.on('data', (pedaco: Buffer) => {
            tamanho += pedaco.length;
            cabe &&= tamanho <= maximoDaFoto && leitura.bytes <= this.maximoDoEnvio;
            if (cabe) pedacos.push(pedaco);
            else pedacos = [];
          });
          stream.on('error', pronto);
          stream.on('end', () => pronto(null, cabe ? { buffer: Buffer.concat(pedacos) } : {}));
        },
        _removeFile: (_pedido: IncomingMessage, _foto: FotoRecebida, pronto: (erro: null) => void) => pronto(null),
      },
    });
    this.multer = new Multer();
  }

  async intercept(contexto: ExecutionContext, seguinte: CallHandler) {
    const pedido = contexto.switchToHttp().getRequest<IncomingMessage>();
    const leitura: Leitura = { bytes: 0, fotos: 0 };
    this.leituras.set(pedido, leitura);
    pedido.on('data', (pedaco: Buffer) => (leitura.bytes += pedaco.length));
    const conferir = () => {
      if (leitura.bytes > this.maximoDoEnvio) throw new Recusa('envio_grande_demais');
    };
    try {
      // Na mesma volta do `on('data')`, que já põe o corpo para correr.
      return await this.multer.intercept(contexto, {
        handle: () => {
          conferir();
          return seguinte.handle();
        },
      });
    } catch (erro) {
      // O que passou do limite pode ter estragado a leitura, e o web corta o envio ali: vale o motivo do envio inteiro.
      conferir();
      throw erro;
    }
  }
}
