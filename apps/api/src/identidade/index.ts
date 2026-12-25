export { IdentidadeModule } from './identidade.module.js';
/** A exigência de sessão, que devolve a conta autenticada: quem importa `IdentidadeModule` a recebe. */
export { Sessoes } from './sessao.js';
/** Como `Sessoes`, para as operações que também exigem o aceite dos termos. */
export { SessoesComAceite } from './exigir-aceite.js';
