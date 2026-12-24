import { COOKIE_DE_SESSAO } from '@lost-pets/contracts';
import { Logger } from '@nestjs/common';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import type { Banco } from '../banco/banco.module.js';
import type { Config } from '../config.js';
import { conta, credencial, sessao, type MeioDoLogin } from './esquema.js';

export const AUTENTICADOR = Symbol('AUTENTICADOR');
export type Autenticador = ReturnType<typeof criarAutenticador>;

export const CAMINHO_DO_GOOGLE = 'entrar/google';

const DIA_EM_SEGUNDOS = 24 * 60 * 60;

/**
 * O Better Auth com as tabelas do projeto. O tratador de rotas dele nunca é exposto: os controllers chamam só as
 * operações do contrato. Rotas prontas, como o cadastro por e-mail, contornariam as regras daqui.
 */
export function criarAutenticador(banco: Banco, config: Config) {
  const logger = new Logger('Autenticador');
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
        // A foto do perfil não é guardada.
        mapProfileToUser: () => ({ image: undefined }),
      },
    },
    user: {
      modelName: 'conta',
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
      expiresIn: 30 * DIA_EM_SEGUNDOS,
    },
    // O campo indefinido fica fora da gravação.
    databaseHooks: {
      account: {
        create: {
          before: async () => ({
            data: {
              accessToken: undefined,
              refreshToken: undefined,
              idToken: undefined,
              accessTokenExpiresAt: undefined,
              refreshTokenExpiresAt: undefined,
              scope: undefined,
            },
          }),
        },
      },
      session: {
        create: {
          before: async (_nova, contexto) => {
            const meio: MeioDoLogin = contexto?.path === '/callback/:id' ? 'google' : 'senha';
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
    // Só o texto fixo: os detalhes trazem dados da pessoa e do Google (CA-35).
    logger: { log: (nivel, texto) => logger[nivel === 'error' ? 'error' : 'warn'](texto.trim()) },
  });
}
