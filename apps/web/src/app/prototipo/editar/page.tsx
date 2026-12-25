import type { Metadata } from 'next';
import { MARINA } from '@/publicacao/mocks/dados';
import { ESTADOS_DE_EDITAR, lerEstado } from '@/publicacao/mocks/rotas';
import { Moldura } from '@/publicacao/mocks/telas/moldura';
import { TelaDoFormulario } from '@/publicacao/mocks/telas/tela-do-formulario';
import { TelaSemFormulario } from '@/publicacao/mocks/telas/tela-sem-formulario';

export const metadata: Metadata = { title: 'Editar anúncio' };

export default async function Pagina({ searchParams }: PageProps<'/prototipo/editar'>) {
  const estado = lerEstado(ESTADOS_DE_EDITAR, (await searchParams).estado);
  const agora = new Date();
  if (estado === 'nao-abriu') return <TelaSemFormulario motivo="edicao-nao-abriu" agora={agora} />;
  if (estado === 'encerrado' || estado === 'outra-conta') return <TelaSemFormulario motivo={estado} agora={agora} />;
  return (
    <Moldura conta={MARINA} semPublicar>
      <TelaDoFormulario key={estado} modo="editar" estado={estado} agora={agora} />
    </Moldura>
  );
}
