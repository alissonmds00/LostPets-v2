import { ufSchema } from '@lost-pets/contracts';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { z } from 'zod';
import { CONFIG, type Config } from '../config.js';
import { cidadeExiste } from './cidades.js';

const PRAZO_MS = 2_000;

/** Conferido no ViaCEP real: CEP inexistente é 200 com `{"erro": "true"}`; formato inválido é 400 com HTML. */
const inexistenteSchema = z.object({ erro: z.literal(['true', true]) });

/** Vêm vazios nos CEPs que valem para a cidade inteira. */
const textoOpcional = z.string().transform((texto) => texto.trim() || undefined);

const enderecoSchema = z
  .object({ uf: ufSchema, localidade: z.string(), logradouro: textoOpcional, bairro: textoOpcional })
  .transform(({ uf, localidade, logradouro, bairro }) => ({ uf, cidade: localidade, rua: logradouro, bairro }));

type Falha = 'prazo' | 'http' | 'resposta-invalida' | 'cidade-fora-da-lista';

@Injectable()
export class ViaCep {
  private readonly logger = new Logger('ViaCEP');

  constructor(@Inject(CONFIG) private readonly config: Config) {}

  /**
   * `undefined` se o ViaCEP não conhece o CEP ou falha: quem chama segue sem ele (CA-57).
   * @param cep só os dígitos
   */
  async buscar(cep: string): Promise<z.output<typeof enderecoSchema> | undefined> {
    let corpo: unknown;
    try {
      const resposta = await fetch(`${this.config.VIACEP_URL}/ws/${cep}/json/`, { signal: AbortSignal.timeout(PRAZO_MS) });
      if (!resposta.ok) return this.falhar('http');
      corpo = await resposta.json();
    } catch (erro) {
      const { name } = erro as Error;
      return this.falhar(name === 'TimeoutError' ? 'prazo' : name === 'SyntaxError' ? 'resposta-invalida' : 'http');
    }
    if (inexistenteSchema.safeParse(corpo).success) return undefined;
    const { data: endereco } = enderecoSchema.safeParse(corpo);
    if (!endereco) return this.falhar('resposta-invalida');
    if (!cidadeExiste(endereco.cidade, endereco.uf)) return this.falhar('cidade-fora-da-lista');
    return endereco;
  }

  /** Só o tipo: o erro do `fetch` pode trazer a URL, que tem o CEP (CA-57). */
  private falhar(tipo: Falha): undefined {
    this.logger.warn(`Consulta ao ViaCEP falhou: ${tipo}`);
  }
}
