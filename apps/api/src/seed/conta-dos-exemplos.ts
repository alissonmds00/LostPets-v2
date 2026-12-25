// Sem importações: os testes de navegador e o teste de carga também leem este arquivo.
/**
 * A conta fictícia dona dos anúncios de exemplo (CA-50). Não tem credencial, então ninguém entra com ela. A
 * migration `0006_dono_do_anuncio` a cria com estes mesmos valores; o seed a recria se faltar.
 */
export const CONTA_DOS_EXEMPLOS = {
  id: '019b4d00-0000-7000-8000-00000000c0a0',
  nome: 'Anúncios de exemplo',
  /** `.invalid` é reservado: nenhum provedor entrega um endereço dele. */
  email: 'exemplos@lost-pets.invalid',
} as const;
