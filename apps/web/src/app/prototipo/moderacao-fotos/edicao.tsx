'use client';

import type { ProprioAnuncio } from '@lost-pets/contracts';
import { useRouter } from 'next/navigation';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { FormularioDePublicacao } from '@/publicacao/componentes/formulario-de-publicacao';
import { rascunhoDoAnuncio } from '@/publicacao/regras';
import { AGORA } from './dados';
import { irPara } from './rotas';

const AVISO = {
  em_analise: {
    titulo: 'Este anúncio está Em análise',
    texto: 'Estamos conferindo as fotos, e ele ainda não aparece para ninguém. Enquanto isso, você pode corrigir os textos e trocar ou remover fotos.',
  },
  ativo: {
    titulo: 'Foto nova tira o anúncio do ar por um tempo',
    texto: 'Ele volta quando a conferência das fotos terminar. Mudar textos ou local e remover ou reordenar fotos não o tira do ar.',
  },
};

/** O formulário real, com um aviso acima. O envio é simulado: com foto nova, cai na tela de espera. */
export function Edicao({ anuncio }: { anuncio: ProprioAnuncio & { estado: keyof typeof AVISO } }) {
  const router = useRouter();
  const { titulo, texto } = AVISO[anuncio.estado];
  const saida = irPara(anuncio.estado === 'ativo' ? 'seu-aberta' : 'meus-anuncios');
  return (
    <>
      <div className="margem-pagina pt-3 pb-2">
        <div className="max-w-texto">
          <Comunicado tipo="informacao" titulo={titulo}>
            <p>{texto}</p>
          </Comunicado>
        </div>
      </div>
      <FormularioDePublicacao
        inicial={{ rascunho: rascunhoDoAnuncio(anuncio) }}
        passoInicial="conferir"
        edicao={{ publicadoEm: new Date(anuncio.publicadoEm) }}
        agora={AGORA}
        // No protótipo, o identificador devolvido é o endereço da próxima tela.
        enviar={async ({ fotos }) => ({ em: 'gravado', id: fotos.some(({ arquivo }) => arquivo) ? irPara('espera-edicao') : saida })}
        tamanhoMaximoDaFoto={3 * 1024 * 1024}
        enderecos={{ lista: irPara('lista'), entrar: irPara('fora'), termos: irPara('termos'), anuncio: saida }}
        aoGravar={(destino) => router.push(destino)}
      />
    </>
  );
}
