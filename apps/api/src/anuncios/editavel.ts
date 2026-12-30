import { idDoAnuncioSchema, type Tipo } from '@lost-pets/contracts';
import { Inject, Injectable, NotFoundException, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { Recusa } from '../erros/recusa.js';
import type { PedidoComConta } from '../identidade/index.js';
import { anuncio, anuncioFoto, type Estado } from './esquema.js';

export const podeEditar = (estado: Estado): boolean => estado === 'ativo' || estado === 'em_analise';

/** Nos mesmos estados que a edição. */
export const podeEncerrar = podeEditar;

/** Existe e é do anunciante, sem exceção para administrador (CA-48). */
export function conferirDono<T extends { contaId: string | null }>(
  atual: T | undefined,
  contaId: string,
): asserts atual is T {
  if (!atual) throw new NotFoundException();
  if (atual.contaId !== contaId) throw new Recusa('anuncio_de_outra_conta');
}

/** Só o anunciante, e só enquanto o estado permite (CA-48). */
export function conferirEditavel(
  atual: { contaId: string | null; estado: Estado } | undefined,
  contaId: string,
): asserts atual {
  conferirDono(atual, contaId);
  if (!podeEditar(atual.estado)) throw new Recusa('anuncio_nao_editavel');
}

/** O que a edição precisa saber do anúncio antes de validar o que veio. */
export interface AnuncioEditavel {
  id: string;
  tipo: Tipo;
  publicadoEm: Date;
  /** Os identificadores, na ordem do anúncio. */
  fotos: string[];
}

/** O pedido que passou por `ExigirEditavel`. */
export type PedidoDeEdicao = PedidoComConta & {
  anuncio: AnuncioEditavel;
  /** Quanto a consulta tomou do prazo do banco. */
  gastoNoBancoMs: number;
};

/**
 * Depois de `ExigirAceite`. É uma guarda para recusar antes de a API ler o corpo: nem os erros dele são ditos a quem não
 * pode editar. O estado ainda pode mudar até a gravação, que o confere de novo.
 */
@Injectable()
export class ExigirEditavel implements CanActivate {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const pedido = contexto.switchToHttp().getRequest<PedidoDeEdicao & { params: { id: string } }>();
    const { id } = pedido.params;
    if (!idDoAnuncioSchema.safeParse(id).success) throw new NotFoundException();
    const inicio = performance.now();
    const linhas = await this.banco
      .select({
        tipo: anuncio.tipo,
        estado: anuncio.estado,
        contaId: anuncio.contaId,
        publicadoEm: anuncio.publicadoEm,
        fotoId: anuncioFoto.id,
      })
      .from(anuncio)
      .leftJoin(anuncioFoto, eq(anuncioFoto.anuncioId, anuncio.id))
      .where(eq(anuncio.id, id))
      .orderBy(asc(anuncioFoto.ordem));
    const [atual] = linhas;
    conferirEditavel(atual, pedido.conta.id);
    pedido.anuncio = {
      id,
      tipo: atual.tipo,
      publicadoEm: atual.publicadoEm,
      fotos: linhas.flatMap(({ fotoId }) => fotoId ?? []),
    };
    pedido.gastoNoBancoMs = performance.now() - inicio;
    return true;
  }
}
