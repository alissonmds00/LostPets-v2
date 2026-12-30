'use client';

import { AnuncioPublicado } from '@/publicacao/componentes/anuncio-publicado';

export function RecemPublicado() {
  return (
    <div className="mb-6 lg:mb-10">
      <AnuncioPublicado link="https://exemplo.test/anuncios/a1" compartilhar={() => Promise.resolve('copiado')} />
    </div>
  );
}
