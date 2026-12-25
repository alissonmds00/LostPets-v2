import { Comunicado } from '@/identidade/componentes/comunicado';

/** Confirmação no alto do detalhe, logo depois de salvar uma edição. */
export function AlteracoesSalvas() {
  return (
    <div className="max-w-texto">
      <Comunicado tipo="confirmacao" titulo="Alterações salvas" focar>
        <p>É assim que o anúncio aparece agora.</p>
      </Comunicado>
    </div>
  );
}
