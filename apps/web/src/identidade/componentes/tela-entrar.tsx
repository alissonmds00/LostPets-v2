import { Moldura } from '@/anuncios/componentes/moldura';
import type { Aviso } from '../avisos';
import { BotaoDoGoogle } from './botao-do-google';
import { Comunicado } from './comunicado';
import { PaginaEmDuasPartes } from './pagina-em-duas-partes';

export function TelaEntrar({ urlDoGoogle, aviso }: { urlDoGoogle: string; aviso?: Aviso }) {
  return (
    <Moldura>
      <PaginaEmDuasPartes
        titulo="Entrar"
        introducao={<p>A sua conta é criada no primeiro login com o Google. Não há cadastro para preencher.</p>}
      >
        <div className="max-w-formulario">
          {aviso && (
            <div className="mb-6">
              {/* Já está na página quando ela abre: é o foco que faz o leitor de tela lê-lo. */}
              <Comunicado tipo={aviso.tipo} titulo={aviso.titulo} focar>
                <p>{aviso.texto}</p>
              </Comunicado>
            </div>
          )}
          <BotaoDoGoogle href={urlDoGoogle} tentarDeNovo={aviso?.tentarDeNovo} />
        </div>
      </PaginaEmDuasPartes>
    </Moldura>
  );
}
