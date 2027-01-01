export { IdentidadeModule } from './identidade.module.js';
/** A exigência de sessão, que devolve a conta autenticada: quem importa `IdentidadeModule` a recebe. */
export { Sessoes } from './sessao.js';
/** Como `Sessoes`, para as operações que também exigem o aceite dos termos. */
export { ExigirAceite, SessoesComAceite, type PedidoComConta } from './exigir-aceite.js';
/** A guarda do que é só do administrador: para os outros, o endereço não existe. */
export { ExigirAdministrador } from './exigir-administrador.js';
/** A guarda do que altera dados: só vale o pedido vindo do nosso site. */
export { ConferirOrigem } from './conferir-origem.js';
export { primeirosNomes } from './primeiros-nomes.js';
