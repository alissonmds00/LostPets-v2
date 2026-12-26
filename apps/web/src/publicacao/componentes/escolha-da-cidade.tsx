'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { bordaDoCampo, CabecaDoCampo, descritoPor } from '@/identidade/componentes/partes-do-campo';

interface Props {
  uf: string;
  cidade: string;
  onEscolher: (cidade: string) => void;
  /** Rejeita quando a lista não vem. */
  listarCidades: (uf: string) => Promise<string[]>;
  erro?: string;
  /** A lista chegou, ou falhou. Precisa ser sempre a mesma função. */
  onCarregar: () => void;
  /** A pessoa pediu a lista outra vez: o botão sai da tela. */
  onTentarDeNovo: () => void;
}

type Lista = { em: 'carregando' } | { em: 'falha' } | { em: 'pronta'; cidades: string[] };

export function EscolhaDaCidade(props: Props) {
  const { uf, cidade, onEscolher, listarCidades, erro, onCarregar, onTentarDeNovo } = props;
  const [lista, setLista] = useState<Lista>({ em: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    // A resposta de um estado que já foi trocado não vale.
    let vale = true;
    setLista({ em: 'carregando' });
    const chegar = (nova: Lista) => {
      if (!vale) return;
      setLista(nova);
      onCarregar();
    };
    listarCidades(uf).then(
      (cidades) => chegar({ em: 'pronta', cidades }),
      () => chegar({ em: 'falha' }),
    );
    return () => {
      vale = false;
    };
  }, [uf, listarCidades, tentativa, onCarregar]);

  if (lista.em === 'pronta') {
    return <CampoDaCidade key={uf} cidades={lista.cidades} cidade={cidade} onEscolher={onEscolher} erro={erro} />;
  }
  if (lista.em === 'falha') {
    return (
      <div className="space-y-4">
        <Comunicado tipo="erro" titulo="As cidades não carregaram" id="cidades-falha">
          <p>Pode ser a sua conexão ou uma falha nossa. O que você já preencheu continua aqui.</p>
        </Comunicado>
        <BotaoDeAcao
          variante="secundario"
          onClick={() => {
            onTentarDeNovo();
            setTentativa(tentativa + 1);
          }}
        >
          Tentar de novo
        </BotaoDeAcao>
      </div>
    );
  }
  return (
    // Com a cidade recusada, o foco do erro espera por este campo.
    <div data-aguardando={erro ? '' : undefined}>
      <p className="font-bold">Cidade</p>
      <p
        role="status"
        className="relative mt-2 flex h-12 items-center overflow-hidden rounded-controle bg-superficie px-3 font-bold text-tinta-suave"
      >
        Carregando as cidades…
        <span aria-hidden className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />
      </p>
    </div>
  );
}

const semAcento = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

/** Quem começa com o texto vem antes de quem só o contém. */
function filtrar(cidades: string[], texto: string): string[] {
  const busca = semAcento(texto);
  if (!busca) return cidades;
  const comecam = cidades.filter((nome) => semAcento(nome).startsWith(busca));
  return [...comecam, ...cidades.filter((nome) => !comecam.includes(nome) && semAcento(nome).includes(busca))];
}

/**
 * Lista com busca: um estado chega a ter mais de 800 cidades, demais para rolar com uma mão. Só vale o que está na
 * lista; o texto que não é de nenhuma cidade fica no campo e vira erro ao continuar.
 */
function CampoDaCidade({ cidades, cidade, onEscolher, erro }: { cidades: string[] } & Pick<Props, 'cidade' | 'onEscolher' | 'erro'>) {
  const [texto, setTexto] = useState(cidade);
  const [aberta, setAberta] = useState(false);
  const [ativa, setAtiva] = useState(-1);
  const campo = useRef<HTMLDivElement>(null);
  const itens = useRef<HTMLUListElement>(null);
  // Com a cidade já escolhida, abrir mostra todas, e não só ela.
  const encontradas = filtrar(cidades, texto === cidade ? '' : texto);
  const ajuda = 'Escreva o começo do nome e escolha na lista.';

  // O teclado do celular cobre metade da tela: sem espaço para a lista, o campo sobe até o alto.
  useEffect(() => {
    if (!aberta || !campo.current || !itens.current) return;
    const altura = window.visualViewport?.height ?? window.innerHeight;
    if (itens.current.getBoundingClientRect().bottom > altura) campo.current.scrollIntoView({ block: 'start' });
  }, [aberta]);

  useEffect(() => {
    itens.current?.children[ativa]?.scrollIntoView({ block: 'nearest' });
  }, [ativa]);

  function escolher(nome: string) {
    setTexto(nome);
    setAberta(false);
    setAtiva(-1);
    onEscolher(nome);
  }

  function escrever(novo: string) {
    setTexto(novo);
    setAberta(true);
    setAtiva(-1);
    // Escrita inteira, a cidade vale sem o toque na lista.
    onEscolher(cidades.find((nome) => semAcento(nome) === semAcento(novo)) ?? '');
  }

  function teclar(evento: KeyboardEvent) {
    if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      evento.preventDefault();
      setAberta(true);
      const passo = evento.key === 'ArrowDown' ? 1 : -1;
      setAtiva(Math.min(Math.max(ativa + passo, 0), encontradas.length - 1));
    } else if (evento.key === 'Enter' && aberta) {
      // Não envia o formulário enquanto a lista está aberta.
      evento.preventDefault();
      const nome = encontradas[ativa] ?? (encontradas.length === 1 ? encontradas[0] : undefined);
      if (nome) escolher(nome);
    } else if (evento.key === 'Escape') {
      setAberta(false);
    }
  }

  return (
    <div ref={campo} className="scroll-mt-4">
      <CabecaDoCampo id="cidade" rotulo="Cidade" ajuda={ajuda} erro={erro} />
      <div className="relative mt-2">
        <input
          id="cidade"
          role="combobox"
          aria-expanded={aberta}
          aria-controls="cidades"
          aria-autocomplete="list"
          aria-activedescendant={aberta && ativa >= 0 ? `cidade-${ativa}` : undefined}
          aria-invalid={Boolean(erro) || undefined}
          aria-describedby={descritoPor('cidade', { ajuda, erro })}
          autoComplete="off"
          value={texto}
          onChange={(evento) => escrever(evento.target.value)}
          onClick={() => setAberta(true)}
          onKeyDown={teclar}
          onBlur={() => {
            setAberta(false);
            if (cidade) setTexto(cidade);
          }}
          className={`${bordaDoCampo(Boolean(erro))} h-12`}
        />
        <ul
          ref={itens}
          id="cidades"
          role="listbox"
          aria-label="Cidades"
          hidden={!aberta}
          className="absolute inset-x-0 top-full z-10 mt-1 max-h-60 overflow-y-auto rounded-controle border-2 border-tinta bg-fundo"
        >
          {encontradas.map((nome, i) => (
            <li
              key={nome}
              id={`cidade-${i}`}
              role="option"
              aria-selected={nome === cidade}
              // O campo não pode perder o foco antes do clique.
              onPointerDown={(evento) => evento.preventDefault()}
              onClick={() => escolher(nome)}
              className={`flex min-h-11 cursor-pointer items-center px-3 hover:bg-superficie aria-selected:font-bold ${
                i === ativa ? 'bg-tinta text-fundo hover:bg-tinta' : ''
              }`}
            >
              {nome}
            </li>
          ))}
          {encontradas.length === 0 && (
            <li role="option" aria-selected={false} aria-disabled className="px-3 py-2.5 text-tinta-suave">
              Nenhuma cidade deste estado tem esse nome.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
