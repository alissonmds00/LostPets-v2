import { CABECALHO_DO_CODIGO, COOKIE_DE_SESSAO, DURACAO_DA_SESSAO_EM_SEGUNDOS } from '@lost-pets/contracts';
import { Logger } from '@nestjs/common';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { registrarAuditoria } from '../auditoria/index.js';
import type { Banco } from '../banco/banco.module.js';
import type { Config } from '../config.js';
import { causaDe } from '../erros/causa.js';
import { conta, credencial, sessao, type MeioDoLogin } from './esquema.js';
import { nomeDaContaNova } from './nome.js';
import { prazoDoGoogle } from './prazo-do-google.js';
import { atualizarEmail, EMAIL_DE_OUTRA_CONTA, emailDeOutraPessoa } from './reconhecer-conta.js';
import { acompanharTransacao } from './transacao.js';

export const AUTENTICADOR = Symbol('AUTENTICADOR');
export type Autenticador = ReturnType<typeof criarAutenticador>;

export const CAMINHO_DO_GOOGLE = 'entrar/google';

/** O erro que a biblioteca leva a Entrar quando o Google não confirmou o e-mail da pessoa. */
export const EMAIL_NAO_VERIFICADO = 'email_nao_verificado';

const CAMINHO_DO_RETORNO = '/callback/:id';

/** Toma o lugar do e-mail não verificado. `.invalid` nunca é o de uma conta. */
const EMAIL_SEM_CONFIRMACAO = 'nao-verificado@conta.invalid';

/**
 * O Better Auth com as tabelas do projeto. O tratador de rotas dele nunca é exposto: os controllers chamam só as
 * operações do contrato. Rotas prontas, como o cadastro por e-mail, contornariam as regras daqui.
 */
export function criarAutenticador(original: Banco, config: Config) {
  const logger = new Logger('Autenticador');
  const { banco, atual } = acompanharTransacao(original);

  // Pedidos cujo login já foi registrado, junto com a conta nova.
  const registrados = new WeakSet<object>();
  // O e-mail que o Google informa no login de uma conta existente, pelos cabeçalhos do pedido.
  const emailsDoGoogle = new WeakMap<Headers, string>();
  /** Todo login passa por aqui antes de a sessão existir: se o registro falha, não há sessão nem conta nova (CA-33). */
  async function registrarLogin(contaId: string, contexto: { headers?: Headers } | null) {
    const codigoDaRequisicao = contexto?.headers?.get(CABECALHO_DO_CODIGO);
    if (!contexto || !codigoDaRequisicao) throw new Error('Login sem o código da requisição');
    if (registrados.has(contexto)) return;
    const email = contexto.headers && emailsDoGoogle.get(contexto.headers);
    // Juntos: sem o registro o e-mail não muda, e com o e-mail recusado não há registro de login.
    await atual().transaction(async (transacao) => {
      if (email) await atualizarEmail(transacao, contaId, email);
      await registrarAuditoria(transacao, { contaId, acao: 'login', resultado: 'sucesso', codigoDaRequisicao });
    });
    registrados.add(contexto);
  }

  return betterAuth({
    baseURL: config.API_URL_PUBLICA,
    secret: config.SEGREDO_DA_SESSAO,
    trustedOrigins: [config.WEB_URL],
    database: drizzleAdapter(banco, { provider: 'pg', schema: { conta, credencial, sessao }, transaction: true }),
    socialProviders: {
      google: {
        clientId: config.GOOGLE_CLIENT_ID,
        clientSecret: config.GOOGLE_CLIENT_SECRET,
        redirectURI: `${config.API_URL_PUBLICA}/${CAMINHO_DO_GOOGLE}/retorno`,
        // A foto do perfil não é guardada. O nome só é levado à conta nova: o login seguinte não desfaz o editado.
        // A biblioteca procura o e-mail antes de `validateUserInfo` e recusaria o já usado como de outra conta, o que
        // revela que há conta. O não verificado não chega a ela (CA-21).
        mapProfileToUser: (perfil) => ({
          image: undefined,
          name: nomeDaContaNova(perfil.name),
          ...(perfil.email && String(perfil.email_verified) !== 'true' && { email: EMAIL_SEM_CONFIRMACAO }),
        }),
      },
    },
    // Quem confere o tamanho é a definição da senha: ao entrar, a comprida demais é só uma senha errada (CA-27).
    emailAndPassword: { enabled: true, disableSignUp: true, maxPasswordLength: Infinity },
    plugins: [prazoDoGoogle],
    user: {
      modelName: 'conta',
      // Vale para a conta nova e para a existente, antes de qualquer gravação e da sessão (CA-21). A descrição leva ao
      // retorno a conta, se o identificador do Google for conhecido: quem audita é ele, fora da transação da conta
      // nova, que esta recusa desfaz. Ela nunca chega ao navegador.
      validateUserInfo: async ({ user, source }, contexto) => {
        if (source.method !== 'oauth') return;
        if (user.emailVerified) {
          const identificador = String(source.oauth?.profile?.sub);
          if (source.action === 'create-user' && (await emailDeOutraPessoa(atual(), user.email!, identificador))) {
            return { error: EMAIL_DE_OUTRA_CONTA };
          }
          // Só guarda: a troca acontece junto com o registro do login.
          if (source.action === 'sign-in' && contexto.headers && user.email) {
            emailsDoGoogle.set(contexto.headers, user.email);
          }
          return;
        }
        return { error: EMAIL_NAO_VERIFICADO, errorDescription: source.action === 'sign-in' ? user.id : undefined };
      },
      fields: {
        name: 'nome',
        email: 'email',
        emailVerified: 'emailVerificado',
        createdAt: 'criadaEm',
        updatedAt: 'atualizadaEm',
      },
    },
    account: {
      modelName: 'credencial',
      fields: {
        userId: 'contaId',
        providerId: 'provedor',
        accountId: 'identificador',
        password: 'hashDaSenha',
        createdAt: 'criadaEm',
        updatedAt: 'atualizadaEm',
      },
      // Um e-mail igual nunca liga duas contas (CA-22).
      accountLinking: { enabled: false },
      // Entrar de novo não traz de volta as chaves do Google.
      updateAccountOnSignIn: false,
      // O vai e volta fica em um cookie cifrado de 10 minutos: dispensa uma tabela e a limpeza dela.
      storeStateStrategy: 'cookie',
    },
    session: {
      modelName: 'sessao',
      fields: {
        userId: 'contaId',
        token: 'chave',
        createdAt: 'entrouEm',
        updatedAt: 'atualizadaEm',
        expiresAt: 'validaAte',
      },
      additionalFields: { meio: { type: 'string', required: true, input: false } },
      expiresIn: DURACAO_DA_SESSAO_EM_SEGUNDOS,
    },
    // O campo indefinido fica fora da gravação.
    databaseHooks: {
      account: {
        create: {
          before: async (nova, contexto) => {
            // No primeiro login, na mesma transação que cria a conta.
            if (contexto?.path === CAMINHO_DO_RETORNO) await registrarLogin(nova.userId, contexto);
            return {
              data: {
                accessToken: undefined,
                refreshToken: undefined,
                idToken: undefined,
                accessTokenExpiresAt: undefined,
                refreshTokenExpiresAt: undefined,
                scope: undefined,
              },
            };
          },
        },
      },
      session: {
        create: {
          before: async (nova, contexto) => {
            await registrarLogin(nova.userId, contexto);
            const meio: MeioDoLogin = contexto?.path === CAMINHO_DO_RETORNO ? 'google' : 'senha';
            return { data: { meio, ipAddress: undefined, userAgent: undefined } };
          },
        },
      },
    },
    advanced: {
      cookiePrefix: 'lost-pets',
      cookies: { session_token: { name: COOKIE_DE_SESSAO } },
      // O id é o UUID v7 dado pelo banco. A conferência acusaria as colunas que faltam de propósito.
      database: { generateId: false, validateSchema: false },
    },
    // Para a volta sem um início reconhecido, que não diz de onde a pessoa veio.
    onAPIError: { errorURL: `${config.WEB_URL}/entrar` },
    telemetry: { enabled: false },
    // Só o texto fixo e a causa do erro: os detalhes trazem dados da pessoa, do Google e da consulta (CA-35).
    logger: {
      log: (nivel, texto, ...detalhes) => {
        const erro = detalhes.find((detalhe) => detalhe instanceof Error);
        logger[nivel === 'error' ? 'error' : 'warn'](erro ? `${texto.trim()} (${causaDe(erro)})` : texto.trim());
      },
    },
  });
}
