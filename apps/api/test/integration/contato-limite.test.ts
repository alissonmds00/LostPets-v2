// O limite de pedidos por conta: CA-87.
// Para ativar um teste, confira os nomes em `suporte/contato.ts` e apague a linha `skip('pendente: CA-87')`.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { describe, expect, test } from 'vitest';
import { configDaApiSchema, ErroDeConfiguracao, lerConfig } from '../../src/config.js';
import { VARIAVEL_DO_CONTATO } from '../suporte/ambiente.js';
import {
  anuncioComContato,
  cenarioDeContato,
  esperarContato,
  esperarNoLimite,
  haDias,
  instanteAtras,
  lerPedidos,
  pedidosAnteriores,
  pedirContato,
  registrosDePedido,
} from '../suporte/contato.js';
import { DIA, HORA, MINUTO, usuarioComAceite } from '../suporte/identidade.js';

const VINTE_E_QUATRO_HORAS = DIA;
const TRINTA_DIAS = 30 * DIA;

const repetir = (quantos: number, instante: string) => Array.from({ length: quantos }, () => instante);
/** Um por dia, de 2 dias atrás para trás: nenhum nas últimas 24 horas. */
const umPorDia = (quantos: number) => Array.from({ length: quantos }, (_, i) => haDias(i + 2));

/** O dono, o interessado, um anúncio ainda não pedido e um pedido anterior em cada instante. */
async function comPedidos(instantes: string[], opcoes?: Parameters<typeof cenarioDeContato>[1]) {
  const base = await cenarioDeContato({}, opcoes);
  const anteriores = await pedidosAnteriores(base.cenario, base.interessado.conta.id, base.dono.conta.id, instantes);
  return { ...base, anteriores };
}

describe('CA-87 até 5 pedidos em 24 horas e 20 em 30 dias', () => {
  test('CA-87 o 5º em 24 horas é aceito, e o 6º recebe 429 com o momento da próxima vaga', async ({ skip }) => {
    skip('pendente: CA-87');
    // Arrange: quatro anteriores; o mais antigo define a vaga.
    const maisAntigo = instanteAtras(3 * HORA);
    const { cenario, dono, interessado, id } = await comPedidos([maisAntigo, ...repetir(3, instanteAtras(HORA))]);
    const sexto = await anuncioComContato(cenario, dono.conta.id);
    // Act
    const quinta = await pedirContato(interessado.aparelho, id);
    const sexta = await pedirContato(interessado.aparelho, sexto);
    // Assert
    esperarContato(quinta);
    esperarNoLimite(sexta, Date.parse(maisAntigo) + VINTE_E_QUATRO_HORAS);
    expect(await lerPedidos()).toHaveLength(5);
  });

  test('CA-87 o 20º em 30 dias é aceito, e o 21º recebe 429 com o momento da próxima vaga', async ({ skip }) => {
    skip('pendente: CA-87');
    // Arrange: 19 anteriores, o mais antigo de 20 dias atrás.
    const instantes = umPorDia(19);
    const { cenario, dono, interessado, id } = await comPedidos(instantes);
    const vigesimoPrimeiro = await anuncioComContato(cenario, dono.conta.id);
    // Act
    const vigesima = await pedirContato(interessado.aparelho, id);
    const recusada = await pedirContato(interessado.aparelho, vigesimoPrimeiro);
    // Assert
    esperarContato(vigesima);
    esperarNoLimite(recusada, Date.parse(instantes.at(-1)!) + TRINTA_DIAS);
    expect(await lerPedidos()).toHaveLength(20);
  });

  test.for([
    // A vaga de 30 dias abre em 20 dias; a de 24 horas, em 22 horas: vale a primeira.
    { caso: 'o de 30 dias libera depois', maisAntigo: 10 * DIA, manda: 'trinta' },
    // A de 30 dias abre em 1 hora, e a de 24 horas, em 22: vale a segunda.
    { caso: 'o de 24 horas libera depois', maisAntigo: TRINTA_DIAS - HORA, manda: 'vinte-e-quatro' },
  ])('CA-87 com os dois limites atingidos, $caso, e é o momento dele que vem', async ({ maisAntigo, manda }, { skip }) => {
    skip('pendente: CA-87');
    // Arrange: 20 pedidos, 5 deles nas últimas 24 horas.
    const antigo = instanteAtras(maisAntigo);
    const recente = instanteAtras(2 * HORA);
    const instantes = [antigo, ...repetir(14, instanteAtras(5 * DIA)), ...repetir(5, recente)];
    const { interessado, id } = await comPedidos(instantes);
    // Act
    const resposta = await pedirContato(interessado.aparelho, id);
    // Assert
    const vaga =
      manda === 'trinta' ? Date.parse(antigo) + TRINTA_DIAS : Date.parse(recente) + VINTE_E_QUATRO_HORAS;
    esperarNoLimite(resposta, vaga);
  });

  const VINTE_E_QUATRO = { outros: () => repetir(4, instanteAtras(HORA)), tamanho: VINTE_E_QUATRO_HORAS };
  const TRINTA = { outros: () => umPorDia(19), tamanho: TRINTA_DIAS };

  test.for([
    { caso: 'o que saiu há 1 minuto da janela de 24 horas libera a vaga', janela: VINTE_E_QUATRO, folga: MINUTO, aceita: true },
    { caso: 'o que ainda tem 1 minuto na janela de 24 horas conta', janela: VINTE_E_QUATRO, folga: -MINUTO, aceita: false },
    { caso: 'o que saiu há 1 minuto da janela de 30 dias libera a vaga', janela: TRINTA, folga: MINUTO, aceita: true },
    { caso: 'o que ainda tem 1 minuto na janela de 30 dias conta', janela: TRINTA, folga: -MINUTO, aceita: false },
  ])('CA-87 $caso', async ({ janela, folga, aceita }, { skip }) => {
    skip('pendente: CA-87');
    // Arrange: com ele, o limite da janela está cheio.
    const { interessado, id } = await comPedidos([...janela.outros(), instanteAtras(janela.tamanho + folga)]);
    // Act
    const resposta = await pedirContato(interessado.aparelho, id);
    // Assert
    if (aceita) esperarContato(resposta);
    else esperarNoLimite(resposta);
  });

  test('CA-87 o limite vale para administradores', async ({ skip }) => {
    skip('pendente: CA-87');
    // Arrange
    const { cenario, interessado, id } = await comPedidos(repetir(5, instanteAtras(HORA)));
    await cenario.concederPapelDeAdministrador(interessado.conta.id);
    // Act
    const resposta = await pedirContato(interessado.aparelho, id);
    // Assert
    esperarNoLimite(resposta);
  });

  test('CA-87 pedidos simultâneos de anúncios distintos, com uma vaga: só um é aceito', async ({ skip }) => {
    skip('pendente: CA-87');
    // Arrange
    const { cenario, dono, interessado, id } = await comPedidos(repetir(4, instanteAtras(HORA)));
    const ids = [id];
    for (let i = 0; i < 5; i++) ids.push(await anuncioComContato(cenario, dono.conta.id));
    // Act
    const respostas = await Promise.all(ids.map((anuncio) => pedirContato(interessado.aparelho, anuncio)));
    // Assert
    expect(respostas.map(({ status }) => status).sort()).toEqual([200, 429, 429, 429, 429, 429]);
    expect(await lerPedidos()).toHaveLength(5);
    expect((await registrosDePedido(cenario)).filter(({ resultado }) => resultado === 'sucesso')).toHaveLength(1);
  });

  test('CA-87 o limite de uma conta não interfere no de outra', async ({ skip }) => {
    skip('pendente: CA-87');
    // Arrange
    const { cenario, id } = await comPedidos(repetir(5, instanteAtras(HORA)));
    const { aparelho } = await usuarioComAceite(cenario);
    // Act
    const resposta = await pedirContato(aparelho, id);
    // Assert
    esperarContato(resposta);
  });

  test.for([
    { variavel: VARIAVEL_DO_CONTATO.em24Horas, instante: () => instanteAtras(HORA) },
    { variavel: VARIAVEL_DO_CONTATO.em30Dias, instante: () => haDias(10) },
  ])('CA-87 o limite configurado em $variavel vale', async ({ variavel, instante }, { skip }) => {
    skip('pendente: CA-87');
    // Arrange: limite de 2.
    const { cenario, dono, interessado, id } = await comPedidos([instante()], { variaveis: { [variavel]: '2' } });
    const outro = await anuncioComContato(cenario, dono.conta.id);
    // Act
    const segunda = await pedirContato(interessado.aparelho, id);
    const terceira = await pedirContato(interessado.aparelho, outro);
    // Assert
    esperarContato(segunda);
    esperarNoLimite(terceira);
  });

  test.for(
    Object.values(VARIAVEL_DO_CONTATO).flatMap((nome) =>
      [
        { caso: 'ausente', valor: '' },
        { caso: 'zero', valor: '0' },
        { caso: 'que não é número', valor: 'muitos' },
      ].map((problema) => ({ nome, ...problema })),
    ),
  )('CA-87 com $nome $caso, a API não sobe e a mensagem cita o nome', async ({ nome, valor }, { skip }) => {
    skip('pendente: CA-87');
    // Arrange
    const caminho = resolve(import.meta.dirname, '../../../../.env.example');
    const exemplo = parseEnv(await readFile(caminho, 'utf8')) as Record<string, string>;
    expect(exemplo[nome]).toBeTruthy();
    // Act
    let erro: unknown;
    try {
      lerConfig(configDaApiSchema, { ...exemplo, [nome]: valor });
    } catch (lancado) {
      erro = lancado;
    }
    // Assert
    expect(erro).toBeInstanceOf(ErroDeConfiguracao);
    expect((erro as ErroDeConfiguracao).message).toContain(nome);
  });
});
