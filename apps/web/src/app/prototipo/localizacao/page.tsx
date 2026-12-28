import type { Metadata } from 'next';
import Link from 'next/link';
import { ESTADOS, type Estado } from './dados';
import { MolduraDoPrototipo, Prototipo } from './prototipo';

export const metadata: Metadata = { title: 'Protótipo: endereço por CEP' };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado } = await searchParams;
  if (estado && estado in ESTADOS) {
    return (
      <MolduraDoPrototipo>
        {/* `key`: trocar de estado pelo endereço recomeça a tela. */}
        <Prototipo key={estado} estado={estado as Estado} />
      </MolduraDoPrototipo>
    );
  }
  return (
    <div className="margem-pagina max-w-texto py-10">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Protótipo: endereço por CEP</h1>
      <p className="mt-3 text-pretty">
        O ramo novo de Onde e quando, mais o que muda em Conferir e na Edição. Cada estado também é navegável: no campo do
        CEP, 13015-100 é encontrado, 28890-000 tem nomes longos, 53020-140 vem sem rua, 69985-000 só existe no ViaCEP,
        11111-111 bate no limite, 22222-222 falha a rede e qualquer outro não é encontrado.
      </p>
      <ul className="mt-6 space-y-1">
        {Object.entries(ESTADOS).map(([nome, rotulo]) => (
          <li key={nome}>
            <Link href={`?estado=${nome}`} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
              {rotulo}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
