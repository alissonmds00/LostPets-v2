// `node scripts/cep/gerar.ts <pasta>`: gera a tabela de CEP de `apps/api/dados/` a partir do CNEFE 2022.
// Baixa para a pasta os ZIPs que faltarem nela (cerca de 3,7 GB) e não os apaga.
//
// Fonte: IBGE, Cadastro Nacional de Endereços para Fins Estatísticos (CNEFE), Censo Demográfico 2022.
// Condições de uso: as mesmas de `apps/api/src/localizacao/municipios.ts`. Citar "Fonte: IBGE".
import { createReadStream, createWriteStream, existsSync } from 'node:fs';
import { mkdir, open, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createInflateRaw, gzipSync } from 'node:zlib';
import { MUNICIPIOS } from '../../apps/api/src/localizacao/municipios.ts';
import { pontoDoCep, temNivelAceito, type Endereco } from './ponto.ts';

const CNEFE =
  'https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/Arquivos_CNEFE/CSV/UF';
const CIDADES = 'https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado';
const DESTINO = resolve(import.meta.dirname, '../../apps/api/dados');
const UFS = [
  '11_RO', '12_AC', '13_AM', '14_RR', '15_PA', '16_AP', '17_TO', '21_MA', '22_PI', '23_CE', '24_RN', '25_PB', '26_PE',
  '27_AL', '28_SE', '29_BA', '31_MG', '32_ES', '33_RJ', '35_SP', '41_PR', '42_SC', '43_RS', '50_MS', '51_MT', '52_GO',
  '53_DF',
];

interface CepDaUf {
  municipio: string;
  ponto: [number, number];
  enderecos: number;
}

async function baixar(url: string): Promise<Response> {
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error(`${url} respondeu ${resposta.status}`);
  return resposta;
}

/** Código do IBGE → `UF;nome`, com os nomes de `municipios.ts`. */
async function lerCidades(): Promise<Map<string, string>> {
  const lista = (await (await baixar(CIDADES)).json()) as Record<string, unknown>[];
  return new Map(
    lista.map((m) => {
      const [uf, nome] = [String(m['UF-sigla']), String(m['municipio-nome'])];
      if (!(MUNICIPIOS as Record<string, readonly string[]>)[uf]?.includes(nome)) {
        throw new Error(`Cidade fora de municipios.ts: ${nome}, ${uf}`);
      }
      return [String(m['municipio-id']), `${uf};${nome}`];
    }),
  );
}

/** As linhas do CSV, o único arquivo do ZIP. */
async function* lerLinhas(zip: string): AsyncGenerator<string> {
  const arquivo = await open(zip);
  const cabecalho = Buffer.alloc(30);
  await arquivo.read(cabecalho, 0, 30, 0);
  await arquivo.close();
  // Assinatura do ZIP e compactação "deflate".
  if (cabecalho.readUInt32LE(0) !== 0x04034b50 || cabecalho.readUInt16LE(8) !== 8) throw new Error(`ZIP inesperado: ${zip}`);
  const inicio = 30 + cabecalho.readUInt16LE(26) + cabecalho.readUInt16LE(28);
  const csv = createInflateRaw();
  const leitura = pipeline(createReadStream(zip, { start: inicio }), csv);
  // Quem trata a falha é o `await` do fim; sem isto, ela derrubaria o processo antes.
  leitura.catch(() => {});
  yield* createInterface({ input: csv, crlfDelay: Infinity });
  await leitura;
}

function agrupar<T>(grupos: Map<string, T[]>, chave: string, valor: T): void {
  const grupo = grupos.get(chave);
  if (grupo) grupo.push(valor);
  else grupos.set(chave, [valor]);
}

/** Os endereços de nível aceito da UF, por CEP e por cidade. */
async function lerUf(zip: string) {
  const porCep = new Map<string, { municipio: string; endereco: Endereco }[]>();
  const porCidade = new Map<string, Endereco[]>();
  let colunas: number[] | undefined;
  for await (const linha of lerLinhas(zip)) {
    const campos = linha.split(';');
    if (!colunas) {
      colunas = ['CEP', 'COD_MUNICIPIO', 'LATITUDE', 'LONGITUDE', 'NV_GEO_COORD'].map((nome) => campos.indexOf(nome));
      if (colunas.includes(-1)) throw new Error(`Cabeçalho inesperado em ${zip}: ${linha}`);
      continue;
    }
    const [cep, municipio, latitude, longitude, nivel] = colunas.map((i) => campos[i] ?? '') as [string, string, string, string, string];
    const endereco: Endereco = [Number.parseFloat(latitude), Number.parseFloat(longitude), Number(nivel)];
    if (!temNivelAceito(endereco)) continue;
    if (!/^\d{8}$/.test(cep) || !Number.isFinite(endereco[0]) || !Number.isFinite(endereco[1])) {
      throw new Error(`Linha inesperada em ${zip}: ${linha}`);
    }
    agrupar(porCep, cep, { municipio, endereco });
    agrupar(porCidade, municipio, endereco);
  }
  return { porCep, porCidade };
}

/** Poucos CEPs aparecem em mais de uma cidade: vale a que tem mais endereços dele. */
function cidadeDoCep(enderecos: { municipio: string }[]): string {
  const contagem = new Map<string, number>();
  for (const { municipio } of enderecos) contagem.set(municipio, (contagem.get(municipio) ?? 0) + 1);
  return [...contagem].reduce((maior, atual) => (atual[1] > maior[1] ? atual : maior))[0];
}

async function gravar(nome: string, cabecalho: string, linhas: string[]): Promise<void> {
  const conteudo = gzipSync([cabecalho, ...linhas.sort(), ''].join('\n'), { level: 9 });
  await writeFile(resolve(DESTINO, nome), conteudo);
  console.log(`${nome}: ${linhas.length} linhas, ${conteudo.length} bytes`);
}

const pasta = process.argv[2];
if (!pasta) {
  console.error('Uso: node scripts/cep/gerar.ts <pasta dos ZIPs>');
  process.exit(1);
}
await mkdir(pasta, { recursive: true });

const cidades = await lerCidades();
const ceps = new Map<string, CepDaUf>();
const centros: string[] = [];
for (const uf of UFS) {
  const zip = resolve(pasta, `${uf}.zip`);
  if (!existsSync(zip)) {
    console.log(`Baixando ${uf}...`);
    // Só ganha o nome final depois de inteiro: um download interrompido não passa por pronto.
    await pipeline(Readable.fromWeb((await baixar(`${CNEFE}/${uf}.zip`)).body!), createWriteStream(`${zip}.parcial`));
    await rename(`${zip}.parcial`, zip);
  }
  const { porCep, porCidade } = await lerUf(zip);
  for (const [cep, lidos] of porCep) {
    // O mesmo CEP em duas UFs é erro de digitação na coleta: vale a que tem mais endereços.
    if (lidos.length <= (ceps.get(cep)?.enderecos ?? 0)) continue;
    const ponto = pontoDoCep(lidos.map(({ endereco }) => endereco))!;
    ceps.set(cep, { municipio: cidadeDoCep(lidos), ponto, enderecos: lidos.length });
  }
  for (const [municipio, enderecos] of porCidade) {
    const cidade = cidades.get(municipio);
    if (!cidade) throw new Error(`Cidade ${municipio} fora da lista do IBGE`);
    centros.push([municipio, cidade, ...pontoDoCep(enderecos)!].join(';'));
  }
  console.log(`${uf}: ${porCep.size} CEPs, ${porCidade.size} cidades`);
}

await mkdir(DESTINO, { recursive: true });
await gravar('ceps.csv.gz', 'cep;municipio;latitude;longitude', [...ceps].map(([cep, { municipio, ponto }]) => [cep, municipio, ...ponto].join(';')));
await gravar('cidades.csv.gz', 'municipio;uf;cidade;latitude;longitude', centros);
