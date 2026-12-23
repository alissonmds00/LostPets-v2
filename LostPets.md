Estou construindo um projeto para o meu portifólio chamado "lost Pets".
A ideia da plataforma é ter uma aplicação PWA que contará com o backend em NestJs e Frontend em NextJs e Tailwind. A plataforma se trata de um espaço onde pessoas irão divulgar que encontraram, perderam ou têm pet para doação.
- Os usuários para cadastrar o post sobre os pets deverão estar conectados
- Os usuários deverão se autenticar para conseguir o contato
- Poderão existir filtros por raio, para que a pessoa consiga visualizar pets que foram encontrados em seu raio e ser notificadas
- O sistema deverá auditar as interações e solicitações de contato
- a página de visualização dos pets é aberta inclusive para pessoas não autenticadas
- o cadastro do post poderá ser feito enviando a localização atual ou digitado utilizando a api do viacep (opção manual), que quando indisponível, deverá permitir o cadastro manual
- A aplicação será um monolito modular
- O sistema usará PostgreSQL
- Apenas os usuários autenticados devem 