// Harness da publicação: o cenário de `identidade.ts` mais as operações de anúncio e a leitura do que ficou
// gravado.
// Os caminhos das operações, os nomes de campo e coluna e as variáveis de ambiente novas ficam só neste arquivo.
import { GetObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { FOTO_NOVA, PARTE_DAS_FOTOS, PARTE_DOS_DADOS, type Especie, type Porte, type Sexo, type Tipo } from '@lost-pets/contracts';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';
import sharp from 'sharp';
import { afterAll, expect, inject } from 'vitest';
import { criarClienteS3 } from '../../src/armazenamento/armazenamento.js';
import { diaEmSaoPaulo, novoAnuncio, type Contato, type Estado, type NovoAnuncio, type Resposta } from './ambiente.js';
import type { CorpoDeErro } from './contrato.js';
import { cenarioLimpo, DIA, esperarSucesso, type Aparelho, type Cenario } from './identidade.js';

// SUPOSTOS: a spec não fixa estes valores. O ticket que os definir ajusta aqui.

export const ACAO_DO_ANUNCIO = { publicado: 'anuncio_publicado', editado: 'anuncio_editado' } as const;

/** RNF-13: nomes das variáveis novas do limite, do período e do tamanho da foto. */
export const VARIAVEL = {
  limite: 'ANUNCIOS_LIMITE',
  periodo: 'ANUNCIOS_PERIODO_EM_DIAS',
  tamanhoDaFoto: 'FOTO_TAMANHO_MAXIMO_EM_BYTES',
} as const;

/** Os "3 MB" da spec: 3 × 1024 × 1024 bytes. */
export const MAXIMO_DA_FOTO = 3 * 1024 * 1024;

export interface Localizacao {
  /** Sem ela só nos pontos soltos, como `PONTO_EXATO`: o envio a leva (CA-60). */
  origem?: 'aparelho';
  latitude: number;
  longitude: number;
  margemEmMetros: number;
}

export interface DadosDoAnuncio {
  tipo: Tipo;
  especie: Especie;
  titulo: string;
  descricao: string;
  nome?: string;
  sexo?: Sexo;
  porte?: Porte;
  cor?: string;
  pontoDeReferencia?: string;
  /** Só o dia (AAAA-MM-DD). Ausente em Doação. */
  dataDoOcorrido?: string;
  bairro: string;
  cidade: string;
  uf: string;
  localizacao?: Localizacao;
  contato: Contato;
}

/** O corpo de uma recusa: o formato padrão, mais o que a spec pede para validação e limite. */
export interface CorpoDeRecusa extends CorpoDeErro {
  /** Campos errados, com ponto nos aninhados, como `contato.whatsapp`. */
  campos?: string[];
  /** Instante ISO em que o limite libera a próxima publicação. */
  proximaVaga?: string;
  /** O limite do `.env`, junto da próxima vaga (RNF-13). */
  limite?: { anuncios: number; dias: number };
}

export interface Permissao {
  podePublicar: boolean;
  proximaVaga?: string;
  limite?: { anuncios: number; dias: number };
}

/** "Ver o próprio anúncio": dados editáveis, com o contato e sem coordenada. */
export interface ProprioAnuncio extends Omit<DadosDoAnuncio, 'localizacao'> {
  id: string;
  fotos: { id: string; url: string }[];
  publicadoEm: string;
  estado: Estado;
  podeEditar: boolean;
  origemDoPonto: 'aparelho' | 'cep' | 'cidade';
}

// Fim dos supostos.

export interface Arquivo {
  nome: string;
  /** O `Content-Type` declarado, que o servidor não deve levar em conta. */
  tipoDeclarado: string;
  bytes: Uint8Array;
}

export interface Envio {
  /** A chave do envio (CA-41). `undefined` omite o campo. */
  chave?: string;
  /** Vai como está, para mandar campo a mais, ausente ou de outro tipo. */
  dados: Record<string, unknown>;
  fotos: Arquivo[];
}

export interface Edicao {
  dados: Record<string, unknown>;
  /** A ordem final: identificador de uma foto mantida ou arquivo novo. */
  fotos: (string | Arquivo)[];
}

export interface OperacoesDeAnuncio {
  consultarPermissao(): Promise<Resposta>;
  listarCidades(uf?: string): Promise<Resposta>;
  publicar(envio: Envio): Promise<Resposta>;
  verOProprioAnuncio(id: string): Promise<Resposta>;
  editar(id: string, edicao: Edicao): Promise<Resposta>;
}

/**
 * As operações do contrato da spec, com os cookies e a origem do aparelho. Os caminhos são definidos nos
 * tickets; os envios com fotos são `multipart/form-data`.
 */
export function anunciosDe(aparelho: Aparelho): OperacoesDeAnuncio {
  return {
    consultarPermissao: () => aparelho.get('/publicacao/permissao'),
    listarCidades: (uf) => aparelho.get(uf === undefined ? '/cidades' : `/cidades?uf=${uf}`),
    publicar: (envio) => aparelho.enviarFormulario('POST', '/anuncios', formularioDe(envio)),
    verOProprioAnuncio: (id) => aparelho.get(`/conta/anuncios/${id}`),
    editar: (id, edicao) => aparelho.enviarFormulario('PUT', `/conta/anuncios/${id}`, formularioDaEdicao(edicao)),
  };
}

/** A chave do envio vai junto dos dados. */
function formularioDe({ chave, dados, fotos }: Envio): FormData {
  const formulario = new FormData();
  formulario.append(PARTE_DOS_DADOS, JSON.stringify({ chave, ...dados }));
  for (const { nome, tipoDeclarado, bytes } of fotos) {
    formulario.append(PARTE_DAS_FOTOS, new Blob([Buffer.from(bytes)], { type: tipoDeclarado }), nome);
  }
  return formulario;
}

/** A lista vai junto dos dados, e os arquivos novos, à parte, na ordem em que aparecem nela. */
function formularioDaEdicao({ dados, fotos }: Edicao): FormData {
  const lista = fotos.map((foto) => (typeof foto === 'string' ? foto : FOTO_NOVA));
  return formularioDe({ dados: { ...dados, fotos: lista }, fotos: fotos.filter((foto) => typeof foto !== 'string') });
}

export interface AnuncioGravado {
  id: string;
  tipo: Tipo;
  estado: string;
  titulo: string;
  descricao: string;
  bairro: string;
  cidade: string;
  uf: string;
  data_do_ocorrido: string | null;
  publicado_em: string;
  /** Suposta: a coluna do vínculo com a conta. */
  conta_id: string | null;
}

export interface CenarioDePublicacao extends Cenario {
  lerAnuncios(): Promise<AnuncioGravado[]>;
  lerPonto(anuncioId: string): Promise<{ latitude: number; longitude: number }>;
  lerContato(anuncioId: string): Promise<Contato | undefined>;
  lerFotos(anuncioId: string): Promise<{ ordem: number; chave: string }[]>;
  /** As três tabelas do anúncio como texto, com o ponto também em WKT: para comparar e procurar vazamento. */
  despejarAnuncios(): Promise<string>;
  listarArquivos(): Promise<string[]>;
  baixarArquivo(chave: string): Promise<Uint8Array>;
  /** SQL direto. `inserirAnuncio` passa a aceitar a conta; sem ela, usa a conta fictícia dos exemplos. */
  inserirAnuncioDe(contaId: string, parcial?: Partial<NovoAnuncio>): Promise<string>;
  apagarConta(contaId: string): Promise<void>;
  /** SQL direto: muda o estado em uma transação aberta, que segura a linha até a função devolvida confirmar. */
  mudarEstadoSemConfirmar(anuncioId: string, estado: Estado): Promise<() => Promise<void>>;
  /** SQL direto, para quem aceitou só uma versão antiga (CA-51). */
  gravarAceite(contaId: string, versao: string): Promise<void>;
}

export interface OpcoesDaPublicacao {
  limiteDeAnuncios?: number;
  periodoEmDias?: number;
  tamanhoDaFoto?: number;
  limiteDeConsultas?: number;
  variaveis?: Record<string, string>;
}

let conexoes: pg.Pool | undefined;

afterAll(async () => {
  await conexoes?.end();
  conexoes = undefined;
});

/** Banco e bucket vazios. */
export async function cenarioDePublicacao(opcoes: OpcoesDaPublicacao = {}): Promise<CenarioDePublicacao> {
  const base = await cenarioLimpo(opcoes);
  const banco = (conexoes ??= new pg.Pool({ connectionString: inject('urlDoBanco') }));
  const armazenamento = inject('armazenamento');
  const s3 = criarClienteS3(armazenamento);
  const Bucket = armazenamento.bucket;

  async function listarArquivos() {
    // Uma página (até 1000 chaves) sobra para um teste.
    const { Contents = [] } = await s3.send(new ListObjectsV2Command({ Bucket }));
    return Contents.map(({ Key }) => Key!).sort();
  }

  return {
    ...base,
    listarArquivos,

    async baixarArquivo(Key) {
      const { Body } = await s3.send(new GetObjectCommand({ Bucket, Key }));
      return Body!.transformToByteArray();
    },

    async lerAnuncios() {
      const { rows } = await banco.query<{ linha: AnuncioGravado }>(
        'SELECT to_jsonb(anuncio) AS linha FROM anuncio ORDER BY id',
      );
      return rows.map(({ linha }) => linha);
    },

    async lerPonto(anuncioId) {
      const { rows } = await banco.query<{ latitude: number; longitude: number }>(
        `SELECT ST_Y(localizacao_aproximada) AS latitude, ST_X(localizacao_aproximada) AS longitude
           FROM anuncio WHERE id = $1`,
        [anuncioId],
      );
      return rows[0]!;
    },

    async lerContato(anuncioId) {
      const { rows } = await banco.query<Contato>(
        'SELECT nome, whatsapp FROM anuncio_contato WHERE anuncio_id = $1',
        [anuncioId],
      );
      return rows[0];
    },

    async lerFotos(anuncioId) {
      const { rows } = await banco.query<{ ordem: number; chave: string }>(
        'SELECT ordem, chave FROM anuncio_foto WHERE anuncio_id = $1 ORDER BY ordem',
        [anuncioId],
      );
      return rows;
    },

    async despejarAnuncios() {
      const { rows } = await banco.query<{ linha: string }>(
        `SELECT (to_jsonb(anuncio) || jsonb_build_object('ponto', ST_AsText(localizacao_aproximada)))::text AS linha
           FROM anuncio
         UNION ALL SELECT to_jsonb(anuncio_foto)::text FROM anuncio_foto
         UNION ALL SELECT to_jsonb(anuncio_contato)::text FROM anuncio_contato
         ORDER BY linha`,
      );
      return rows.map(({ linha }) => linha).join('\n');
    },

    async apagarConta(contaId) {
      await banco.query('DELETE FROM conta WHERE id = $1', [contaId]);
    },

    async mudarEstadoSemConfirmar(anuncioId, estado) {
      const conexao = await banco.connect();
      await conexao.query('BEGIN');
      await conexao.query('UPDATE anuncio SET estado = $2 WHERE id = $1', [anuncioId, estado]);
      return async () => {
        await conexao.query('COMMIT');
        conexao.release();
      };
    },

    async gravarAceite(contaId, versao) {
      await banco.query('INSERT INTO aceite (conta_id, versao, aceito_em) VALUES ($1, $2, now())', [contaId, versao]);
    },

    inserirAnuncioDe: (contaId, parcial) => base.inserirAnuncio(novoAnuncio(parcial), contaId),
  };
}

export interface OpcoesDaImagem {
  formato?: 'jpeg' | 'png' | 'webp' | 'gif';
  largura?: number;
  altura?: number;
  /** Metadados EXIF com coordenada. */
  comGps?: boolean;
  /** A orientação EXIF: 6 pede um giro de 90 graus. */
  orientacao?: number;
  /** Tamanho exato do arquivo, completado sem estragar a imagem. */
  tamanhoEmBytes?: number;
}

/** Uma cor só. Os metadados só existem nos formatos aceitos. */
export async function imagem({
  formato = 'jpeg',
  largura = 800,
  altura = 600,
  comGps = false,
  orientacao,
  tamanhoEmBytes,
}: OpcoesDaImagem = {}): Promise<Arquivo> {
  let desenho = sharp({ create: { width: largura, height: altura, channels: 3, background: '#b5651d' } });
  if (orientacao) desenho = desenho.withMetadata({ orientation: orientacao });
  // O IFD3 é o do GPS: 12° 58' 17" S, 38° 30' 39" O.
  if (comGps) {
    desenho = desenho.withExifMerge({
      IFD3: { GPSLatitudeRef: 'S', GPSLatitude: '12/1 58/1 17/1', GPSLongitudeRef: 'W', GPSLongitude: '38/1 30/1 39/1' },
    });
  }
  let bytes = await desenho.toFormat(formato).toBuffer();
  if (tamanhoEmBytes) {
    // Depois do fim da imagem, onde os leitores não olham.
    bytes = Buffer.concat([bytes, Buffer.alloc(tamanhoEmBytes - bytes.length)]);
  }
  return { nome: `foto.${formato}`, tipoDeclarado: `image/${formato}`, bytes };
}

/** Lê com `sharp` o que foi gravado. */
export async function inspecionarImagem(bytes: Uint8Array): Promise<{
  formato: string;
  largura: number;
  altura: number;
  /** EXIF, XMP ou IPTC. */
  temMetadados: boolean;
}> {
  const { format, width, height, exif, xmp, iptc } = await sharp(bytes).metadata();
  return { formato: format, largura: width, altura: height, temMetadados: Boolean(exif ?? xmp ?? iptc) };
}

/** A mesma imagem pequena dos testes de navegador. */
export async function fotoValida(): Promise<Arquivo> {
  const bytes = await readFile(resolve(import.meta.dirname, '../../../web/e2e/suporte/foto.jpg'));
  return { nome: 'foto.jpg', tipoDeclarado: 'image/jpeg', bytes };
}

/** Coordenada com muitas casas, para o CA-42 reconhecer o valor original. */
export const PONTO_EXATO: Localizacao = { latitude: -12.9714217, longitude: -38.5108391, margemEmMetros: 30 };

/** Número fictício: a faixa 90000-00xx não é atribuída. */
export const WHATSAPP = '+5571900000001';

export function novosDados(parcial: Partial<DadosDoAnuncio> = {}): DadosDoAnuncio {
  const tipo = parcial.tipo ?? 'perdido';
  return {
    especie: 'cachorro',
    titulo: 'Sumiu o Thor no Rio Vermelho',
    descricao: 'Porte médio, dócil, com coleira azul.',
    bairro: 'Rio Vermelho',
    cidade: 'Salvador',
    uf: 'BA',
    dataDoOcorrido: tipo === 'doacao' ? undefined : diaEmSaoPaulo(new Date()),
    localizacao: { origem: 'aparelho', ...PONTO_EXATO },
    contato: { nome: 'Joana Prado', whatsapp: WHATSAPP },
    ...parcial,
    tipo,
  };
}

/** Um envio válido, com chave nova. `dados` substitui campos do topo; `undefined` os omite. */
export async function novoEnvio(
  dados: Record<string, unknown> = {},
  resto: Partial<Omit<Envio, 'dados'>> = {},
): Promise<Envio> {
  return {
    chave: randomUUID(),
    fotos: [await fotoValida()],
    ...resto,
    dados: { ...novosDados({ tipo: dados.tipo as Tipo | undefined }), ...dados },
  };
}

/** Publica e devolve o identificador. */
export async function publicar(aparelho: Aparelho, envio?: Envio): Promise<string> {
  const resposta = await anunciosDe(aparelho).publicar(envio ?? (await novoEnvio()));
  esperarSucesso(resposta);
  return resposta.json<{ id: string }>().id;
}

/** Aprova as fotos e deixa o anúncio Ativo, por SQL: o caminho real é dos testes de moderação. */
export async function aprovar(id: string): Promise<void> {
  const banco = (conexoes ??= new pg.Pool({ connectionString: inject('urlDoBanco') }));
  await banco.query("UPDATE anuncio_foto SET verificacao = 'aprovada' WHERE anuncio_id = $1", [id]);
  await banco.query("UPDATE anuncio SET estado = 'ativo', em_analise_desde = NULL WHERE id = $1", [id]);
}

/** Para os testes que não tratam de moderação: publica e põe no ar. */
export async function publicarAtivo(_cenario: CenarioDePublicacao, aparelho: Aparelho, envio?: Envio): Promise<string> {
  const id = await publicar(aparelho, envio);
  await aprovar(id);
  return id;
}

export async function proprioAnuncio(aparelho: Aparelho, id: string): Promise<ProprioAnuncio> {
  const resposta = await anunciosDe(aparelho).verOProprioAnuncio(id);
  expect(resposta.status).toBe(200);
  return resposta.json<ProprioAnuncio>();
}

/** A edição que não muda nada: os dados atuais, as fotos atuais e nenhuma localização. */
export async function edicaoDe(
  aparelho: Aparelho,
  id: string,
  dados: Record<string, unknown> = {},
): Promise<Edicao> {
  const { id: _id, fotos, publicadoEm: _publicadoEm, estado: _estado, podeEditar: _podeEditar, origemDoPonto: _origemDoPonto, ...atuais } = await proprioAnuncio(aparelho, id);
  return { dados: { ...atuais, ...dados }, fotos: fotos.map((foto) => foto.id) };
}

/** 400 que diz quais campos estão errados (CA-39). */
export function esperarCamposRecusados(resposta: Resposta, ...campos: string[]): void {
  expect(resposta.status).toBe(400);
  expect(resposta.json<CorpoDeRecusa>().campos).toEqual(expect.arrayContaining(campos));
}

export async function esperarNadaGravado(cenario: CenarioDePublicacao): Promise<void> {
  expect(await cenario.contarGravados()).toEqual({ anuncios: 0, contatos: 0, fotos: 0, arquivos: 0 });
}

export function instanteHa(dias: number): string {
  return new Date(Date.now() - dias * DIA).toISOString();
}

/** Um anúncio publicado há `dias`, com a data do ocorrido nesse dia. */
export function publicadoHaDias(dias: number, parcial: Partial<NovoAnuncio> = {}): Partial<NovoAnuncio> {
  const publicadoEm = instanteHa(dias);
  return { publicadoEm, dataDoOcorrido: diaEmSaoPaulo(new Date(publicadoEm)), ...parcial };
}

export function somarDias(dia: string, dias: number): string {
  return new Date(Date.parse(dia) + dias * DIA).toISOString().slice(0, 10);
}

/** O mesmo dia um ano antes; 29 de fevereiro vira 28. */
export function umAnoAntes(dia: string): string {
  const resto = dia.slice(4) === '-02-29' ? '-02-28' : dia.slice(4);
  return `${Number(dia.slice(0, 4)) - 1}${resto}`;
}
