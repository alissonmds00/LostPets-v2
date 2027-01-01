# Lost Pets

Espaço onde pessoas divulgam pets perdidos, encontrados ou para doação, e onde quem pode ajudar consegue falar com quem divulgou.

## Language

### Pessoas

**Visitante**:
Pessoa não autenticada, que pode consultar anúncios.
_Avoid_: anônimo, convidado

**Usuário**:
Pessoa com conta, que pode publicar anúncios, obter contato, criar alertas e denunciar.
_Avoid_: membro, cliente

**Administrador**:
Usuário que analisa denúncias e fotos retidas, decide se um anúncio fica no ar e pode entrar durante o acesso restrito.
_Avoid_: moderador, dono do sistema

**Anunciante**:
Usuário que publicou um anúncio. Não é necessariamente o dono do pet: em um anúncio de Encontrado, quase nunca é.
_Avoid_: dono, tutor, autor

**Interessado**:
Usuário que pede o contato do anunciante de um anúncio.
_Avoid_: solicitante, comprador

**Acesso restrito**:
Período em que só administradores conseguem entrar. Quem tenta tem a conta registrada, mas espera a abertura.
_Avoid_: beta, manutenção, lista de espera

**Conta**:
O que identifica um usuário no sistema. Nasce sempre pelo login com o Google.
_Avoid_: cadastro, perfil, login

**Credencial**:
Meio de entrar em uma conta: o vínculo com o Google ou a senha. Toda conta tem a do Google; a senha é opcional.
_Avoid_: conta, conta vinculada

**Termos**:
Texto com as regras de uso e de privacidade, em versões identificadas pela data.
_Avoid_: contrato, política, regulamento

**Aceite**:
Concordância de um usuário com uma versão dos termos, junto da declaração de ter 18 anos ou mais. Sem o aceite da versão atual, a conta só permite o que um visitante já pode fazer.
_Avoid_: consentimento, opt-in, confirmação

### Anúncio

**Anúncio**:
Publicação de um anunciante sobre um pet ou uma ninhada.
_Avoid_: post, postagem, cadastro, publicação

**Tipo**:
A situação que o anúncio divulga: Perdido, Encontrado ou Doação.
_Avoid_: categoria, status

**Título**:
Frase curta escrita pelo anunciante que identifica o anúncio na lista, no detalhe e no link compartilhado.
_Avoid_: nome do anúncio, chamada, assunto

**Espécie**:
O animal do anúncio: Cachorro, Gato ou Outro.
_Avoid_: raça, tipo de animal

**Porte**:
Tamanho do pet, quando informado: Pequeno, Médio ou Grande.
_Avoid_: tamanho, peso

**Data do ocorrido**:
Dia em que o pet sumiu ou foi encontrado, sem hora. Não existe em anúncio de Doação.
_Avoid_: data do anúncio, data de publicação

**Desfecho**:
Resultado informado pelo anunciante ao encerrar o anúncio: Reencontrado, Adotado ou Outro. Perdido não aceita Adotado, e Doação não aceita Reencontrado.
_Avoid_: motivo, resultado

**Taxa de reencontro**:
Percentual de anúncios de Perdido ou Encontrado encerrados com desfecho de reencontro em até 30 dias da publicação.
_Avoid_: taxa de sucesso, conversão

### Ciclo de vida do anúncio

**Em análise**:
Estado de um anúncio oculto à espera de verificação das fotos ou de decisão do administrador.
_Avoid_: pendente, rascunho, denunciado

**Ativo**:
Estado de um anúncio visível a todos e com contato disponível a interessados.
_Avoid_: publicado, aberto

**Encerrado**:
Estado de um anúncio que o anunciante finalizou, sempre com um desfecho. É definitivo.
_Avoid_: resolvido, fechado, concluído

**Expirado**:
Estado de um anúncio que passou do prazo sem renovação.
_Avoid_: vencido, inativo

**Suspenso**:
Estado de um anúncio retirado do ar por decisão do administrador.
_Avoid_: banido, bloqueado, removido

### Localização

**Localização aproximada**:
O ponto do anúncio com precisão de cerca de 1 km. É a única localização que existe no sistema.
_Avoid_: endereço, localização exata, coordenada do pet

**Cidade**:
Município do anúncio, com a UF, escolhido na lista do IBGE e nunca digitado livremente.
_Avoid_: município, localidade

**CEP**:
Código postal de 8 dígitos usado para achar a cidade e o ponto do anúncio, ou o ponto de partida de uma busca. Nunca é gravado no anúncio nem na busca, nem exibido.
_Avoid_: código postal, endereço

**Origem do ponto**:
De onde veio a localização aproximada do anúncio: do aparelho, do CEP ou do centro da cidade.
_Avoid_: fonte da localização, tipo de localização

**Ponto de referência**:
Texto público e opcional em que o anunciante descreve o lugar, como "perto da praça da matriz".
_Avoid_: endereço, complemento

**Ponto de partida**:
Local, com precisão de cerca de 1 km, de onde a busca mede a distância até os anúncios. Vem do aparelho ou de um CEP.
_Avoid_: origem, minha localização, ponto de referência

**Raio**:
Distância máxima entre o ponto de partida e um anúncio para ele aparecer na busca: 2, 5, 10, 25 ou 50 km.
_Avoid_: alcance, proximidade

### Contato

**Contato**:
Nome e número de WhatsApp que o anunciante escolheu para um anúncio.
_Avoid_: telefone, dados do dono

**Pedido de contato**:
Ato de um interessado que libera o contato de um anúncio ativo e fica registrado. Há no máximo um por interessado e anúncio: rever o contato já liberado não é outro pedido.
_Avoid_: solicitação, clique, lead

### Confiança e avisos

**Verificação**:
Conferência automática de uma foto antes de ela aparecer ao público. Aprova, cobre ou retém a foto.
_Avoid_: moderação automática, validação, filtro

**Foto coberta**:
Foto com violência, como a de um pet ferido, que só aparece a quem escolhe vê-la. Não impede o anúncio de ficar Ativo.
_Avoid_: foto borrada, censurada, sensível

**Foto retida**:
Foto que a verificação barrou e que mantém o anúncio Em análise até o administrador decidir ou o anunciante removê-la.
_Avoid_: reprovada, bloqueada, suspensa

**Denúncia**:
Relato de um usuário sobre abuso em um anúncio ou de outro usuário, avaliado pelo administrador. Não é um estado do anúncio: um anúncio denunciado pode continuar ativo.
_Avoid_: report, reclamação

**Registro de auditoria**:
Fato relevante para segurança ou privacidade, com a conta envolvida, quando conhecida, e o momento, que nunca é alterado.
_Avoid_: log, histórico

**Alerta**:
Pedido de um usuário para ser avisado de novos anúncios dentro de um raio a partir de um local.
_Avoid_: notificação, inscrição, assinatura

**Aviso**:
Mensagem do sistema para um usuário, sempre visível no app e, se ele permitir, também enviada por push.
_Avoid_: notificação, mensagem
