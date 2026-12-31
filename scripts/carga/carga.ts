// `pnpm run carga`: mede, com 10 mil anúncios, o p95 de `GET /anuncios`, sem raio (RNF-01) e por raio (RNF-23), e o de
// `GET /conta/anuncios` (RNF-27). Fora da CI.
// Sobe um PostGIS próprio e descartável: não lê o `.env` nem toca no banco de desenvolvimento.
import { execFileSync, spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { createServer, type AddressInfo } from 'node:net';
import { cpus, release, totalmem, type as sistema } from 'node:os';
import { resolve } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';
// Compilado junto com a API, como o que o script executa dela.
import { CONTA_DOS_EXEMPLOS } from '../../apps/api/dist/seed/conta-dos-exemplos.js';
import { COOKIE_DE_SESSAO, VERSAO_ATUAL_DOS_TERMOS } from '../../packages/contracts/dist/index.js';

const ANUNCIOS = 10_000;
/** Dos 10 mil, os de quem mede "Meus anúncios": várias partes, metade fora do ar. */
const DA_CONTA = 200;
const FORA_DO_AR = DA_CONTA / 2;
const CONTA_DA_CARGA = '019b4d00-0000-7000-8000-00000000ca26';
const SEGREDO_DA_SESSAO = 'valor-ficticio-so-para-o-teste-de-carga';
const CONEXOES = 10;
const DURACAO_MS = 30_000;
const AQUECIMENTO_MS = 3_000;
const LIMITE_P95_MS = 300;
/** A mesma imagem do compose.yaml. */
const IMAGEM = 'postgis/postgis:18-3.6-alpine';
const CONTEINER = `lostpets-carga-${process.pid}`;
const API = resolve(import.meta.dirname, '../../apps/api/dist');
const TIPOS = [undefined, 'perdido', 'encontrado', 'doacao'] as const;
const RAIOS = [2, 50] as const;
/** O meio da área dos sintéticos e de onde as buscas por raio partem. */
const PARTIDA = { latitude: -12.5, longitude: -38 };

interface Cenario {
  nome: string;
  /** Vazio no raio, em que o índice é escolha do planejador: o uso do espacial é provado pelo CA-74. */
  indice?: string;
  seguinte: boolean;
  /** Só nos de "Meus anúncios", que pedem sessão. */
  cookie?: string;
  /** Um só na primeira parte; nas seguintes, um por parte da lista inteira. */
  caminhos: string[];
}

let api: ChildProcess | undefined;

function docker(args: string[], entrada?: string): string {
  return execFileSync('docker', args, { input: entrada, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
}

function sql(comandos: string): void {
  docker(['exec', '-i', CONTEINER, 'psql', '-q', '-U', 'lostpets', '-d', 'lostpets', '-v', 'ON_ERROR_STOP=1'], comandos);
}

/** O PostgreSQL registra no stderr do contêiner. */
function logDoBanco(): string {
  return spawnSync('docker', ['logs', CONTEINER], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stderr;
}

function encerrar(): void {
  api?.kill();
  try {
    docker(['rm', '--force', '--volumes', CONTEINER]);
  } catch {
    // Não chegou a subir.
  }
}

/** Tenta até passar ou estourar o prazo. */
async function aguardar(o_que: string, tentativa: () => unknown): Promise<void> {
  const prazo = Date.now() + 60_000;
  for (;;) {
    try {
      await tentativa();
      return;
    } catch (erro) {
      if (Date.now() > prazo) throw new Error(`${o_que} não respondeu em 60 s`, { cause: erro });
      await esperar(500);
    }
  }
}

async function subirBanco(): Promise<string> {
  docker([
    'run', '--detach', '--name', CONTEINER, '--publish', '127.0.0.1::5432',
    '--env', 'POSTGRES_USER=lostpets', '--env', 'POSTGRES_PASSWORD=lostpets', '--env', 'POSTGRES_DB=lostpets',
    IMAGEM,
  ]);
  // Por TCP: o servidor provisório da carga inicial só atende por socket.
  await aguardar('o banco', () =>
    docker(['exec', CONTEINER, 'pg_isready', '-h', '127.0.0.1', '-U', 'lostpets', '-d', 'lostpets']),
  );
  const porta = docker(['port', CONTEINER, '5432/tcp']).trim().split(':').at(-1);
  return `postgresql://lostpets:lostpets@127.0.0.1:${porta}/lostpets`;
}

/**
 * Um terço de cada tipo, três fotos cada, gravados em ordem embaralhada. Um em cada dez fica na partida, para o raio
 * de 2 km também ter partes seguintes. Um em cada 50 é da conta da carga, em Ativo, Encerrado e Expirado; o resto é
 * Ativo.
 */
function criarAnuncios(): void {
  sql(`
    INSERT INTO conta (id, nome, email, email_verificado, criada_em, atualizada_em)
    VALUES ('${CONTA_DA_CARGA}', 'Carga', 'carga@lost-pets.invalid', false, now(), now());
    INSERT INTO aceite (conta_id, versao, aceito_em)
    VALUES ('${CONTA_DA_CARGA}', '${VERSAO_ATUAL_DOS_TERMOS}', now());

    INSERT INTO anuncio (tipo, estado, titulo, descricao, especie, bairro, cidade, uf,
                         localizacao_aproximada, publicado_em, data_do_ocorrido, conta_id,
                         origem_do_ponto, desfecho, encerrado_em)
    SELECT tipo, estado, 'Anúncio sintético ' || n, repeat('Texto sintético. ', 30),
           (ARRAY['cachorro', 'gato', 'outro'])[1 + n / 3 % 3], 'Bairro ' || n % 200, 'Salvador', 'BA',
           ST_SetSRID(CASE WHEN n % 10 = 0 THEN ST_MakePoint(${PARTIDA.longitude}, ${PARTIDA.latitude})
                          ELSE ST_MakePoint(-38.5 + n % 100 / 100.0, -13 + n / 100 % 100 / 100.0) END, 4326),
           publicado_em,
           CASE WHEN tipo <> 'doacao' THEN (publicado_em AT TIME ZONE 'America/Sao_Paulo')::date END,
           CASE WHEN da_conta THEN '${CONTA_DA_CARGA}'::uuid ELSE '${CONTA_DOS_EXEMPLOS.id}'::uuid END,
           'aparelho',
           CASE WHEN estado = 'encerrado' THEN 'outro' END,
           CASE WHEN estado = 'encerrado' THEN now() END
      FROM (SELECT n, (ARRAY['perdido', 'encontrado', 'doacao'])[1 + n % 3] AS tipo,
                   now() - n * interval '7 minutes' AS publicado_em,
                   -- Resto 1: nenhum é dos que ficam na partida.
                   n % (${ANUNCIOS} / ${DA_CONTA}) = 1 AS da_conta
              FROM generate_series(1, ${ANUNCIOS}) AS n) AS numerados
     CROSS JOIN LATERAL (SELECT CASE WHEN da_conta
                                     THEN (ARRAY['ativo', 'ativo', 'encerrado', 'expirado'])
                                          [1 + n / (${ANUNCIOS} / ${DA_CONTA}) % 4]
                                     ELSE 'ativo' END AS estado) AS situacao
     ORDER BY random();

    INSERT INTO anuncio_foto (anuncio_id, ordem, chave)
    SELECT id, ordem, 'carga/' || id || '-' || ordem || '.jpg' FROM anuncio, generate_series(1, 3) AS ordem;

    VACUUM ANALYZE;
  `);
}

/** A sessão da conta da carga, gravada só no banco descartável, e o cookie que a API reconhece como dela. */
function abrirSessao(): string {
  const chave = randomUUID();
  sql(`
    INSERT INTO sessao (conta_id, chave, meio, entrou_em, valida_ate, atualizada_em)
    VALUES ('${CONTA_DA_CARGA}', '${chave}', 'senha', now(), now() + interval '30 days', now());
  `);
  const assinatura = createHmac('sha256', SEGREDO_DA_SESSAO).update(chave).digest('base64');
  return `${COOKIE_DE_SESSAO}=${encodeURIComponent(`${chave}.${assinatura}`)}`;
}

async function portaLivre(): Promise<number> {
  const servidor = createServer().listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  const { port } = servidor.address() as AddressInfo;
  servidor.close();
  return port;
}

/** A API compilada, em um processo à parte, como em produção. */
async function subirApi(urlDoBanco: string): Promise<string> {
  const porta = await portaLivre();
  api = spawn(process.execPath, [resolve(API, 'main.js')], {
    env: {
      ...process.env,
      NODE_ENV: 'production',
      DATABASE_URL: urlDoBanco,
      API_PORT: String(porta),
      FOTOS_URL_BASE: 'http://fotos.test/lost-pets-fotos',
      // Só para a API subir: a lista não acessa o armazenamento.
      S3_ENDPOINT: 'http://armazenamento.test',
      S3_BUCKET: 'lost-pets-fotos',
      S3_ACCESS_KEY_ID: 'ficticio',
      S3_SECRET_ACCESS_KEY: 'ficticio',
      WEB_URL: 'http://web.test',
      API_URL_PUBLICA: 'http://api.test',
      GOOGLE_CLIENT_ID: 'ficticio',
      GOOGLE_CLIENT_SECRET: 'ficticio',
      SEGREDO_DA_SESSAO,
      SENHA_LIMITE_DE_ERROS: '5',
      SENHA_BLOQUEIO_EM_MINUTOS: '15',
      VIACEP_URL: 'http://viacep.test',
      CEP_LIMITE: '30',
      CEP_PERIODO_EM_MINUTOS: '10',
      FOTO_TAMANHO_MAXIMO_EM_BYTES: '3145728',
      ANUNCIOS_LIMITE: '5',
      ANUNCIOS_PERIODO_EM_DIAS: '30',
      CONTATO_LIMITE_EM_24_HORAS: '5',
      CONTATO_LIMITE_EM_30_DIAS: '20',
    },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const base = `http://127.0.0.1:${porta}`;
  await aguardar('a API', () => pedir(`${base}/health`));
  return base;
}

async function pedir(url: string, cookie?: string): Promise<{ itens: unknown[]; proximoCursor?: string }> {
  const resposta = await fetch(url, { headers: cookie ? { cookie } : {} });
  const corpo = await resposta.text();
  if (!resposta.ok) throw new Error(`${url} respondeu ${resposta.status}: ${corpo}`);
  return JSON.parse(corpo);
}

/** Percorre a lista inteira de cada filtro e guarda o caminho de cada parte. */
async function montarCenarios(base: string, cookie: string): Promise<Cenario[]> {
  const semRaio = TIPOS.map((tipo) => ({
    filtro: tipo ? `tipo=${tipo}` : 'sem filtro',
    inicio: tipo ? `/anuncios?tipo=${tipo}` : '/anuncios',
    // Sem isto, uma lista vazia ou cortada passaria por rápida.
    minimo: (tipo ? Math.floor(ANUNCIOS / 3) : ANUNCIOS) - FORA_DO_AR,
    indice: tipo ? 'anuncio_lista_por_tipo_idx' : 'anuncio_lista_idx',
  }));
  const porRaio = RAIOS.map((raio) => ({
    filtro: `raio de ${raio} km`,
    inicio: `/anuncios?latitude=${PARTIDA.latitude}&longitude=${PARTIDA.longitude}&raio=${raio}`,
    minimo: ANUNCIOS / 10,
    indice: undefined,
  }));

  const daConta = {
    filtro: 'meus anúncios',
    inicio: '/conta/anuncios',
    minimo: DA_CONTA,
    indice: 'anuncio_conta_idx',
    cookie,
  };

  const cenarios: Cenario[] = [];
  for (const { filtro, inicio, minimo, indice, cookie } of [
    ...[...semRaio, ...porRaio].map((lista) => ({ ...lista, cookie: undefined })),
    daConta,
  ]) {
    const seguintes: string[] = [];
    let total = 0;
    let caminho: string | undefined = inicio;
    while (caminho) {
      const { itens, proximoCursor }: Awaited<ReturnType<typeof pedir>> = await pedir(base + caminho, cookie);
      total += itens.length;
      caminho = proximoCursor && `${inicio}${inicio.includes('?') ? '&' : '?'}cursor=${proximoCursor}`;
      if (caminho) seguintes.push(caminho);
    }
    if (total < minimo) throw new Error(`${inicio} trouxe ${total} anúncios, e não ${minimo}`);

    cenarios.push({ nome: `${filtro}, primeira parte`, indice, cookie, seguinte: false, caminhos: [inicio] });
    cenarios.push({ nome: `${filtro}, partes seguintes`, indice, cookie, seguinte: true, caminhos: seguintes });
  }
  return cenarios;
}

/** Pede ao PostgreSQL o plano da consulta que a API de fato envia (`auto_explain`) e devolve o que faltar. */
async function conferirPlanos(urlDoBanco: string, cenarios: Cenario[]): Promise<string[]> {
  sql(`
    ALTER SYSTEM SET session_preload_libraries = 'auto_explain';
    ALTER SYSTEM SET auto_explain.log_min_duration = 0;
    SELECT pg_reload_conf();
  `);
  // Conexões novas, para a biblioteca ser carregada.
  api?.kill();
  const base = await subirApi(urlDoBanco);

  const faltas: string[] = [];
  console.log('\nPlanos das consultas:');
  for (const { nome, indice, cookie, seguinte, caminhos } of cenarios) {
    const antes = logDoBanco().length;
    // Uma parte do meio. Na cauda sobram tão poucas linhas que ordená-las sai mais barato, e o plano muda.
    await pedir(base + caminhos[Math.floor(caminhos.length / 2)]!, cookie);
    let plano = '';
    await aguardar(`o plano de "${nome}"`, () => {
      const novos = logDoBanco().slice(antes).split(/LOG: +duration:/);
      plano = novos.find((trecho) => trecho.includes('from "anuncio"')) ?? '';
      if (!plano) throw new Error('plano ainda não registrado');
    });

    // No raio, ordenar o que o índice espacial trouxe é esperado: só não pode ler a tabela inteira.
    // Em "Meus anúncios", que o índice da conta só ordena em parte, basta não ler além dos anúncios dela.
    const daLista = cookie
      ? [!plano.includes(indice!) && `não usa ${indice}`]
      : indice
      ? [
          !plano.includes(indice) && `não usa ${indice}`,
          !plano.includes('anuncio_foto_ordem_unica') && 'não usa anuncio_foto_ordem_unica',
          /\bSort\b/.test(plano) && 'ordena fora do índice (Sort)',
          seguinte && !/Index Cond: .*ROW\(/.test(plano) && 'o cursor não posiciona a leitura do índice',
        ]
      : [];
    const problemas = [/Seq Scan/.test(plano) && 'lê uma tabela inteira (Seq Scan)', ...daLista].filter(
      (problema) => problema !== false,
    );
    console.log(`  ${problemas.length ? 'FALTA' : 'ok   '} ${nome}: ${problemas.join('; ') || (indice ?? 'sem Seq Scan')}`);
    if (problemas.length) faltas.push(`${nome}: ${problemas.join('; ')}\n${plano}`);
  }

  sql(`
    ALTER SYSTEM RESET ALL;
    SELECT pg_reload_conf();
  `);
  return faltas;
}

/** `CONEXOES` pedidos sempre em andamento, em cenários sorteados; devolve a duração de cada um, por cenário. */
async function disparar(base: string, cenarios: Cenario[], duracaoMs: number): Promise<number[][]> {
  const duracoes: number[][] = cenarios.map(() => []);
  const fim = performance.now() + duracaoMs;
  const sortear = (tamanho: number) => Math.floor(Math.random() * tamanho);
  await Promise.all(
    Array.from({ length: CONEXOES }, async () => {
      while (performance.now() < fim) {
        const i = sortear(cenarios.length);
        const { caminhos, cookie } = cenarios[i]!;
        const inicio = performance.now();
        await pedir(base + caminhos[sortear(caminhos.length)]!, cookie);
        duracoes[i]!.push(performance.now() - inicio);
      }
    }),
  );
  return duracoes;
}

function p95(duracoes: number[]): number {
  const ordenadas = duracoes.toSorted((a, b) => a - b);
  return ordenadas[Math.ceil(ordenadas.length * 0.95) - 1]!;
}

async function medir(): Promise<boolean> {
  console.log(`Subindo um banco à parte (${CONTEINER})...`);
  const urlDoBanco = await subirBanco();
  execFileSync(process.execPath, [resolve(API, 'banco/migrar.js')], {
    env: { ...process.env, DATABASE_URL: urlDoBanco },
    stdio: 'inherit',
  });
  console.log(`Criando ${ANUNCIOS} anúncios...`);
  criarAnuncios();
  const cookie = abrirSessao();

  let base = await subirApi(urlDoBanco);
  const cenarios = await montarCenarios(base, cookie);
  const faltas = await conferirPlanos(urlDoBanco, cenarios);
  if (faltas.length) {
    console.error(`\nFALHOU: a consulta não usa os índices como esperado.\n\n${faltas.join('\n')}`);
    return false;
  }

  // Outra vez um processo novo, sem o `auto_explain` carregado.
  api?.kill();
  base = await subirApi(urlDoBanco);
  console.log(`\nCarga: ${CONEXOES} conexões por ${DURACAO_MS / 1000} s...`);
  await disparar(base, cenarios, AQUECIMENTO_MS);
  const duracoes = await disparar(base, cenarios, DURACAO_MS);

  for (const [i, { nome }] of cenarios.entries()) {
    console.log(`  ${nome}: ${duracoes[i]!.length} pedidos, p95 ${p95(duracoes[i]!).toFixed(1)} ms`);
  }
  // O geral é o da lista pública (RNF-01): "Meus anúncios" não o dilui.
  const todas = duracoes.filter((_, i) => !cenarios[i]!.cookie).flat();
  const total = p95(todas);
  console.log(`\nMáquina: ${cpus()[0]?.model.trim()}, ${cpus().length} CPUs lógicas, ` +
    `${Math.round(totalmem() / 2 ** 30)} GB, ${sistema()} ${release()}, Node ${process.versions.node}`);
  console.log(`p95 geral: ${total.toFixed(1)} ms em ${todas.length} pedidos (limite: ${LIMITE_P95_MS} ms)`);
  // O RNF-23 e o RNF-27 valem para cada cenário de raio e de "Meus anúncios", e não só para um conjunto.
  const passou = total <= LIMITE_P95_MS &&
    cenarios.every(({ indice, cookie }, i) => (indice && !cookie) || p95(duracoes[i]!) <= LIMITE_P95_MS);
  if (!passou) console.error('FALHOU: o p95 passou do limite.');
  return passou;
}

for (const sinal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sinal, () => {
    encerrar();
    process.exit(130);
  });
}

try {
  if (!(await medir())) process.exitCode = 1;
} finally {
  encerrar();
}
