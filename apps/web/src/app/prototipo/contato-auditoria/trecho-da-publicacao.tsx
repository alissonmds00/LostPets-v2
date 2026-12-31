'use client';

import { useState } from 'react';
import { Campo } from '@/identidade/componentes/campo';
import { FaixaDoPasso } from '@/publicacao/componentes/faixa-do-passo';

/** O fim do passo 5 da publicação. Só os dois parágrafos sob "Contato" mudam. */
export function TrechoDaPublicacao() {
  const [nome, setNome] = useState('Marina');
  const [whatsapp, setWhatsapp] = useState('(00) 90000-0101');
  return (
    <>
      <FaixaDoPasso passo="textos" tipo="perdido" />
      <div className="margem-pagina pt-7">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Escreva o anúncio e o contato</h1>
        <section aria-labelledby="contato" className="mt-8 max-w-formulario space-y-6 border-t-2 border-tinta pt-6">
          <div>
            <h2 id="contato" className="text-titulo-cartao font-bold">
              Contato
            </h2>
            <p className="mt-1 text-pretty">
              Não aparece no anúncio. Quem tem conta e pede vê na hora este nome e este número.
            </p>
            <p className="mt-2 text-pretty">
              Você verá o primeiro nome de quem pediu e a data, em Meus anúncios.
            </p>
          </div>
          <Campo
            id="nome-do-contato"
            rotulo="Nome de quem vai atender"
            ajuda="Pode ser o de outra pessoa, como um parente."
            autoComplete="off"
            value={nome}
            onChange={(evento) => setNome(evento.target.value)}
          />
          <Campo
            id="whatsapp"
            rotulo="WhatsApp"
            ajuda="Celular ou fixo, com DDD."
            type="tel"
            autoComplete="off"
            value={whatsapp}
            onChange={(evento) => setWhatsapp(evento.target.value)}
          />
        </section>
      </div>
    </>
  );
}
