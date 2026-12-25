import type { Metadata } from 'next';
import { MARINA } from '@/publicacao/mocks/dados';
import { ESTADOS_DE_PUBLICAR, lerEstado } from '@/publicacao/mocks/rotas';
import { Moldura } from '@/publicacao/mocks/telas/moldura';
import { TelaDoFormulario } from '@/publicacao/mocks/telas/tela-do-formulario';
import { TelaSemFormulario } from '@/publicacao/mocks/telas/tela-sem-formulario';

export const metadata: Metadata = { title: 'Publicar anúncio' };

export default async function Pagina({ searchParams }: PageProps<'/prototipo/publicar'>) {
  const estado = lerEstado(ESTADOS_DE_PUBLICAR, (await searchParams).estado);
  const agora = new Date();
  if (estado === 'limite' || estado === 'nao-abriu') return <TelaSemFormulario motivo={estado} agora={agora} />;
  return (
    <Moldura conta={MARINA} semPublicar>
      <TelaDoFormulario key={estado} modo="publicar" estado={estado} agora={agora} />
    </Moldura>
  );
}
