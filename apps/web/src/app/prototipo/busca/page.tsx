import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { AcaoDePublicar } from '@/publicacao/componentes/acao-de-publicar';
import { DETALHES, LISTAS, detalhar } from './dados';
import { Detalhe } from './detalhe';
import { Lista } from './lista';

export const metadata: Metadata = { title: 'Protótipo: busca por raio' };

const RAIZ = '/prototipo/busca';

type Consulta = Promise<Record<'estado' | 'anuncio' | 'sem-ponto', string | undefined>>;

export default async function Pagina({ searchParams }: { searchParams: Consulta }) {
  const { estado = '', anuncio, 'sem-ponto': semPonto } = await searchParams;
  // As fotos dos exemplos, no armazenamento de desenvolvimento. Fora do ar, a tela mostra "A foto não carregou".
  const fotos = process.env.FOTOS_URL_BASE ?? 'http://localhost:4566/lost-pets-fotos';

  if (estado in LISTAS) {
    return (
      <Moldura>
        {/* `key`: trocar de estado pelo endereço recomeça a tela. */}
        <Lista key={estado} inicio={LISTAS[estado as keyof typeof LISTAS][1]} fotos={fotos} />
      </Moldura>
    );
  }
  if (estado in DETALHES) {
    const [, id, ponto] = DETALHES[estado as keyof typeof DETALHES];
    return (
      <Moldura>
        <Detalhe anuncio={detalhar(fotos, anuncio ?? id, semPonto === undefined ? ponto : undefined)} />
      </Moldura>
    );
  }
  return (
    <main className="margem-pagina py-10">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Protótipo: busca por raio</h1>
      <div className="mt-3 max-w-texto space-y-3 text-pretty">
        <p>Os estados também são navegáveis. “Perto de mim” sempre dá certo e põe você no centro do Recife.</p>
        <p>
          No CEP, 50030-230 é do Recife, 25780-000 tem nome de cidade longo, 56800-000 não tem anúncio por perto, 22222-222
          falha a rede e qualquer outro não é encontrado.
        </p>
      </div>
      <Estados titulo="Lista" estados={LISTAS} />
      <Estados titulo="Anúncio" estados={DETALHES} />
    </main>
  );
}

function Estados({ titulo, estados }: { titulo: string; estados: Record<string, readonly [string, ...unknown[]]> }) {
  return (
    <section className="mt-10 border-t-2 border-tinta pt-4">
      <h2 className="text-titulo-cartao font-bold">{titulo}</h2>
      <ul className="mt-2 gap-x-8 sm:columns-2 lg:columns-3">
        {Object.entries(estados).map(([nome, [rotulo]]) => (
          <li key={nome} className="break-inside-avoid">
            <Link href={`?estado=${nome}`} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
              {rotulo}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A `moldura` real pergunta pela conta à API; esta mostra sempre a de um visitante. */
function Moldura({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <p className="bg-superficie text-legenda font-semibold">
        <span className="margem-pagina block py-2">Demonstração: os anúncios são exemplos.</span>
      </p>
      <header className="margem-pagina flex min-h-14 items-center justify-between gap-3 sm:gap-6">
        <span className="letra-cartaz inline-flex min-h-14 shrink-0 items-center text-titulo-cartao">Lost Pets</span>
        <div className="flex min-w-0 items-center gap-3 sm:gap-6">
          <AcaoDePublicar href="/publicar" />
          <a
            href="/entrar"
            className="inline-flex min-h-11 shrink-0 items-center rounded-controle border-2 border-tinta px-3 text-legenda font-bold transition-colors duration-150 ease-saida hover:bg-superficie active:bg-linha sm:px-4 sm:text-corpo"
          >
            Entrar
          </a>
        </div>
      </header>
      <main id="conteudo" className="flex-1 pb-20">
        {children}
      </main>
      <footer className="border-t border-linha text-legenda">
        <div className="margem-pagina flex flex-wrap items-center justify-between gap-x-6 py-4">
          <p className="text-tinta-suave">Protótipo: anúncios e distâncias inventados.</p>
          <Link href={RAIZ} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
            Ver todos os estados
          </Link>
        </div>
      </footer>
    </div>
  );
}
