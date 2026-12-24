'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { Moldura } from '../componentes/moldura';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { SeloDeRascunho } from '../componentes/selo-de-rascunho';
import { MARINA_SEM_ACEITE, TERMOS, TERMOS_NOVOS } from '../dados';
import { dataPorExtenso } from '../regras';
import { urlDeEntrar, urlDoAnuncio, urlDoTextoAntesDoAceite, type EstadoDosTermos } from '../rotas';
import { simularEspera } from '../simulacao';

type Resposta = 'aceite' | 'recusa';

export function TelaTermos({ estado }: { estado: EstadoDosTermos }) {
  const router = useRouter();
  const jaAceitouOutra = estado === 'versao-nova';
  const mudouNaLeitura = estado === 'versao-mudou';
  const termos = jaAceitouOutra || mudouNaLeitura ? TERMOS_NOVOS : TERMOS;

  const [andamento, setAndamento] = useState<Resposta | null>(
    estado === 'aceitando' ? 'aceite' : estado === 'recusando' ? 'recusa' : null,
  );
  const [falha, setFalha] = useState<Resposta | null>(
    estado === 'aceite-falhou' ? 'aceite' : estado === 'recusa-falhou' ? 'recusa' : null,
  );

  async function responder(resposta: Resposta) {
    setFalha(null);
    setAndamento(resposta);
    await simularEspera();
    if (resposta === 'aceite') router.push(urlDoAnuncio('usuario'));
    else router.push(urlDeEntrar(jaAceitouOutra ? 'recusou-versao-nova' : 'conta-apagada'));
  }

  return (
    <Moldura conta={MARINA_SEM_ACEITE}>
      <PaginaEmDuasPartes
        titulo={jaAceitouOutra ? 'Os termos mudaram' : 'Leia os termos para usar a conta'}
        introducao={
          <>
            <p>
              {jaAceitouOutra
                ? 'Você aceitou uma versão anterior. Para continuar usando a conta, leia e aceite a atual.'
                : 'Este é o resumo. Ver os anúncios não depende do aceite.'}
            </p>
            <p className="text-legenda text-tinta-suave">Versão de {dataPorExtenso(termos.data)}</p>
            <SeloDeRascunho />
          </>
        }
      >
        <div className="max-w-texto">
          {mudouNaLeitura && (
            <div className="mb-7">
              <Comunicado tipo="erro" titulo="Os termos mudaram enquanto você lia" focar>
                <p>O seu aceite não foi gravado. Abaixo está o texto novo: leia e responda outra vez.</p>
              </Comunicado>
            </div>
          )}

          {termos.mudancas && (
            <section aria-labelledby="mudancas" className="mb-7 bg-superficie p-5">
              <h2 id="mudancas" className="text-titulo-cartao font-bold">
                O que mudou
              </h2>
              {termos.mudancas.map((mudanca) => (
                <p key={mudanca} className="mt-2">
                  {mudanca}
                </p>
              ))}
            </section>
          )}

          <h2 className="sr-only">Resumo dos termos</h2>
          <ul className="border-t-2 border-tinta">
            {termos.resumo.map((item) => (
              <li key={item.titulo} className="border-b border-linha py-3.5">
                <h3 className="font-bold">{item.titulo}</h3>
                <p className="mt-0.5 text-pretty text-tinta-suave">{item.texto}</p>
              </li>
            ))}
          </ul>
          <Link
            href={urlDoTextoAntesDoAceite(termos.data, jaAceitouOutra ? 'versao-nova' : 'primeiro-acesso')}
            className="mt-3 inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:decoration-2"
          >
            Ler o texto completo
          </Link>

          <div className="mt-6 space-y-4">
            {falha === 'aceite' && <NaoGravou titulo="O seu aceite não foi gravado" />}
            {falha === 'aceite' && <p id="aceite">Ao tentar de novo, você aceita os termos e declara ter 18 anos ou mais.</p>}
            <BotaoDeAcao
              onClick={() => responder('aceite')}
              andamento={andamento === 'aceite' && 'Gravando o aceite…'}
              bloqueado={andamento === 'recusa'}
              aria-describedby={falha === 'aceite' ? 'aceite' : undefined}
            >
              {falha === 'aceite' ? 'Tentar de novo' : 'Aceito e tenho 18 anos ou mais'}
            </BotaoDeAcao>
          </div>

          <section aria-labelledby="nao-aceito" className="mt-9 border-t border-linha pt-6">
            <h2 id="nao-aceito" className="font-bold">
              Se você não aceitar
            </h2>
            <p id="consequencia" className="mt-1 mb-4 text-pretty">
              {jaAceitouOutra
                ? 'Você sai da conta neste aparelho, e ela continua existindo. Dá para entrar e decidir depois.'
                : 'A sua conta é apagada na hora, com o seu nome e o seu e-mail. Não dá para desfazer, mas você pode criar outra depois.'}
            </p>
            {falha === 'recusa' && (
              <div className="mb-4">
                <NaoGravou titulo="A sua recusa não foi gravada" />
              </div>
            )}
            <BotaoDeAcao
              variante="secundario"
              onClick={() => responder('recusa')}
              andamento={andamento === 'recusa' && (jaAceitouOutra ? 'Saindo…' : 'Apagando a conta…')}
              bloqueado={andamento === 'aceite'}
              aria-describedby="consequencia"
            >
              {falha === 'recusa' ? 'Tentar de novo' : 'Não aceito'}
            </BotaoDeAcao>
          </section>
        </div>
      </PaginaEmDuasPartes>
    </Moldura>
  );
}

function NaoGravou({ titulo }: { titulo: string }) {
  return (
    <Comunicado tipo="erro" titulo={titulo}>
      <p>A falha é nossa ou da conexão, e nada mudou na sua conta. Espere alguns segundos e tente de novo.</p>
    </Comunicado>
  );
}
