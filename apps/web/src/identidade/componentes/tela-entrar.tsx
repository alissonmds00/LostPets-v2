import { Moldura } from '@/anuncios/componentes/moldura';
import { BotaoDoGoogle } from './botao-do-google';
import { PaginaEmDuasPartes } from './pagina-em-duas-partes';

export function TelaEntrar({ urlDoGoogle }: { urlDoGoogle: string }) {
  return (
    <Moldura>
      <PaginaEmDuasPartes
        titulo="Entrar"
        introducao={<p>A sua conta é criada no primeiro login com o Google. Não há cadastro para preencher.</p>}
      >
        <div className="max-w-formulario">
          <BotaoDoGoogle href={urlDoGoogle} />
        </div>
      </PaginaEmDuasPartes>
    </Moldura>
  );
}
