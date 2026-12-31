'use client';

import { useEffect, useRef, useState } from 'react';
import { ROTULO_DO_DESFECHO } from '@/anuncios/rotulos';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { esquecerRecemEncerrado, recemEncerrado } from '../recem-gravado';

/** Na falha da lista, a confirmação espera o "Tentar de novo". Saindo sem ele, não aparece em outra visita (CA-84). */
export function EsquecerEncerramentoAoSair() {
  const naTela = useRef(false);
  useEffect(() => {
    naTela.current = true;
    return () => {
      naTela.current = false;
      // Em desenvolvimento, o React desfaz e refaz o efeito na montagem: só quem não voltou saiu.
      queueMicrotask(() => {
        if (!naTela.current) esquecerRecemEncerrado();
      });
    };
  }, []);
  return null;
}

/** No alto de "Meus anúncios", só na chegada logo depois de encerrar (CA-84). */
export function AnuncioEncerrado() {
  const [encerrado] = useState(recemEncerrado);
  useEffect(esquecerRecemEncerrado, []);
  if (!encerrado) return null;
  return (
    <div className="mt-5 max-w-texto lg:mt-8">
      <Comunicado tipo="confirmacao" titulo="Anúncio encerrado" focar>
        <p className="wrap-anywhere">
          “{encerrado.titulo}” está fora do ar. O desfecho gravado é {ROTULO_DO_DESFECHO[encerrado.desfecho]}.
        </p>
      </Comunicado>
    </div>
  );
}
