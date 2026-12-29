# Site da Nexus Intelligence, versão 2.0

Site estático em português: uma página e a de agradecimento. HTML, CSS e JavaScript puros, sem instalar nada, sem cookies, sem rastreador e sem chamadas externas, exceto o envio do formulário ao Web3Forms (as fontes são locais).

## Como abrir
Servir esta pasta por HTTP, por exemplo `python -m http.server 8766`, e abrir http://localhost:8766/.

## Arquivos
- `index.html`: topo, tecnologias, sinais, método, trabalhos, como contratar, sobre e o bloco final com o pedido de proposta, WhatsApp e LinkedIn.
- `obrigado.html`: destino do formulário (não indexada).
- `css/`: `fontes`, `base` (cores, cabeçalho, botões, rodapé), `menu`, `topo`, `tecnologias`, `secoes`, `formulario` e `obrigado`.
- `js/base.js`: preferências da tela e escolha de item. `menu.js`: menu Serviços. `servicos.js`: cenas em 3D do menu. `topo.js`: animação da primeira tela. `tecnologias.js` e `icones.js`: rede de ferramentas. `pausa.js`: estado único de pausa. `cabecalho.js`: cabeçalho fixo depois da primeira tela. `pedido.js`: do menu para o formulário. `mascara-telefone.js`: campo de WhatsApp.
- `assets/`: marca, favicon, imagem de compartilhamento e imagens de exemplo dos trabalhos.
- `build/`: fontes dos PNGs (`og-image.html`, `icone.html`, `apple.html`), gerados com o Edge em modo headless.

## Comportamento
- Pausar (no topo ou no cabeçalho fixo) para tudo o que se mexe sozinho. Com movimento reduzido, tudo fica parado.
- As animações param fora da tela e com a aba escondida.
- Sem JavaScript, o conteúdo, os serviços e o formulário continuam disponíveis.
- No menu Serviços, clique ou Enter leva ao formulário com o serviço escolhido. No toque, o campo é preenchido sem rolar a página.

## Pendências
- E-mail do domínio e foto no Sobre.
- Depois do endereço final: `og:url`, `og:image`, `canonical`, `sitemap.xml`, JSON-LD e o `redirect` do formulário.
- Manual de marca 1.2 para cobrir brilho, cenas em 3D e ícones animados.
