'use client';

import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';

type Qual = 'nome' | 'senha';
/** O que pode estar em curso na tela: a gravação de uma seção, a saída ou a ida ao Google. */
type Acao = Qual | 'sair' | 'google';

interface Edicao {
  atual: Qual | null;
  mudar: (qual: Qual | null) => void;
  emCurso: Acao | null;
  setEmCurso: (acao: Acao | null) => void;
}

const Contexto = createContext<Edicao | null>(null);

/** Uma edição por vez: abrir uma fecha a outra. E uma ação por vez: enquanto uma corre, as outras ficam paradas. */
export function EdicaoDoPerfil({ inicial, children }: { inicial: Qual | null; children: ReactNode }) {
  const [atual, mudar] = useState(inicial);
  const [emCurso, setEmCurso] = useState<Acao | null>(null);
  return <Contexto value={{ atual, mudar, emCurso, setEmCurso }}>{children}</Contexto>;
}

/** Para o que ocupa a tela sem ser uma edição: a saída e a ida ao Google. */
export function useAcaoDaTela() {
  const { emCurso, setEmCurso } = use(Contexto)!;
  return { ocupado: emCurso !== null, setEmCurso };
}

export function useEdicao(qual: Qual) {
  const { atual, mudar, emCurso, setEmCurso } = use(Contexto)!;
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
    /** Esta seção está gravando. */
    gravando: emCurso === qual,
    setGravando: (gravando: boolean) => setEmCurso(gravando ? qual : null),
    /** Alguma ação da tela corre, desta seção ou de outra. */
    ocupado: emCurso !== null,
    botaoDeAbrir,
    abrir: () => mudar(qual),
    fechar: () => mudar(null),
    cancelar: () => {
      cancelou.current = true;
      mudar(null);
    },
  };
}
