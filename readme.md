# Minha Watchlist — Catálogo de Filmes e Séries

Aplicação web de página única para cadastrar, organizar, filtrar e avaliar filmes e séries. Todas as informações ficam salvas diretamente no navegador usando `localStorage`, mantendo os dados preservados mesmo após atualizar ou fechar a página.

## Funcionalidades (CRUD Completo)
* **Criar (Create):** Clique no botão **"Adicionar Filme ou Série"** para abrir o formulário, escolha entre Filme ou Série, informe o título, a data de lançamento, uma ou mais categorias (separadas por vírgula), uma ou mais plataformas de streaming (separadas por vírgula) e uma nota de 1 a 5.
* **Listar, Filtrar e Ordenar (Read):**
  * Exibe os itens em cartões organizados com etiquetas visuais.
  * Atualiza automaticamente as opções dos filtros de **Categoria** e **Plataforma** conforme novos itens são cadastrados.
  * Permite ordenar por **Data de cadastro**, **Data de lançamento** ou **Nome (A–Z)**, com botão para alternar entre ordem **Crescente** e **Decrescente**.
  * Calcula automaticamente o total de títulos exibidos e a média das notas.
* **Editar (Update):** Ao clicar em **"Editar"** em qualquer cartão, o formulário é aberto com os dados preenchidos para alteração.
* **Remover (Delete):** Remove o item do catálogo e atualiza os filtros e médias instantaneamente.

## Acessibilidade
* Projetado e estruturado para uso completo com leitores de tela (**NVDA** no Windows e **TalkBack** no Android) e navegação por teclado.
* Controles de seleção (Filme/Série) estilizados visualmente sem ocultar a semântica nativa para leitores de tela.
* Seções internas dos cartões identificadas com rótulos dinâmicos no singular e no plural (*Tipo*, *Onde assistir / Plataformas*, *Categoria / Categorias*, *Avaliação* e *Datas*).
* Avisos sonoros dinâmicos (`aria-live`) para confirmar cadastros, edições, remoções e mudanças nos filtros.

## Tecnologias Utilizadas
* **HTML5 Semântico:** `<header>`, `<main>`, `<section>`, `<fieldset>`, `<datalist>` e `<footer>`.
* **CSS3:** Tema escuro em preto, azul cobalto e azul gelo, layout responsivo com Flexbox e indicadores de foco de alto contraste.
* **JavaScript (ES6+):** Manipulação dinâmica do DOM, métodos de array (`.forEach()`, `.map()`, `.filter()`, `.reduce()`, `.sort()`), `Set` para listas únicas e persistência via `localStorage` e `JSON`.

## Estrutura de Pastas
```text
├── index.html
├── README.md
├── CSS/
│   └── style.css
└── JS/
    └── script.js