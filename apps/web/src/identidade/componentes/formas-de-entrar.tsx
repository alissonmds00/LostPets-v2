'use client';

import { useState } from 'react';
import { BotaoDoGoogle } from './botao-do-google';
import { FormularioDeSenha } from './formulario-de-senha';

interface Props {
  urlDoGoogle: string;
  tentarDeNovo?: boolean;
  origem?: string;
}

/** O Google e a senha. Enquanto um corre, o outro fica parado. */
export function FormasDeEntrar({ urlDoGoogle, tentarDeNovo, origem }: Props) {
  const [abrindoOGoogle, setAbrindoOGoogle] = useState(false);
  const [entrando, setEntrando] = useState(false);
  return (
    <>
      <BotaoDoGoogle
        href={urlDoGoogle}
        tentarDeNovo={tentarDeNovo}
        bloqueado={entrando}
        aoMudarAndamento={setAbrindoOGoogle}
      />
      <FormularioDeSenha origem={origem} entrando={entrando} setEntrando={setEntrando} bloqueado={abrindoOGoogle} />
    </>
  );
}
