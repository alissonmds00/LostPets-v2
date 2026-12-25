'use client';

import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';

type Qual = 'nome' | 'senha';

interface Edicao {
  atual: Qual | null;
  mudar: (qual: Qual | null) => void;
  gravando: boolean;
  setGravando: (gravando: boolean) => void;
}

const Contexto = createContext<Edicao | null>(null);

/** Uma edição por vez: abrir uma fecha a outra. */
export function EdicaoDoPerfil({ inicial, children }: { inicial: Qual | null; children: ReactNode }) {
  const [atual, mudar] = useState(inicial);
  const [gravando, setGravando] = useState(false);
  return <Contexto value={{ atual, mudar, gravando, setGravando }}>{children}</Contexto>;
}

export function useEdicao(qual: Qual) {
  const { atual, mudar, gravando, setGravando } = use(Contexto)!;
  const aberta = atual === qual;
  const botaoDeAbrir = useRef<HTMLButtonElement>(null);
  const cancelou = useRef(false);

  // Cancelada a edição, o foco volta ao botão que a abriu.
  useEffect(() => {
    if (aberta || !cancelou.current) return;
    cancelou.current = false;
    botaoDeAbrir.current?.focus();
  }, [aberta]);

  return {
    aberta,
    /** Desta seção ou da outra, que então não abre. */
    gravando,
    setGravando,
    botaoDeAbrir,
    abrir: () => mudar(qual),
    fechar: () => mudar(null),
    cancelar: () => {
      cancelou.current = true;
      mudar(null);
    },
  };
}
