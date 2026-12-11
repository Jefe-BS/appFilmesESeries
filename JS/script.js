// 1. Elementos do HTML
const btnToggleForm = document.querySelector('#btn-toggle-form');
const btnCancelar = document.querySelector('#btn-cancelar');
const secaoFormulario = document.querySelector('#secao-formulario');

const form = document.querySelector('#form-catalogo');
const inputId = document.querySelector('#item-id');
const radioFilme = document.querySelector('#tipo-filme');
const radioSerie = document.querySelector('#tipo-serie');
const inputTitulo = document.querySelector('#titulo');
const inputDataLancamento = document.querySelector('#data-lancamento');
const inputGenero = document.querySelector('#genero');
const inputPlataforma = document.querySelector('#plataforma');
const inputNota = document.querySelector('#nota');

const selectFiltroCategoria = document.querySelector('#filtro-categoria');
const selectFiltroPlataforma = document.querySelector('#filtro-plataforma');
const selectOrdenarPor = document.querySelector('#ordenar-por');
const btnDirecao = document.querySelector('#btn-direcao');

const listaUl = document.querySelector('#lista-catalogo');
const totalItensSpan = document.querySelector('#total-itens');
const mediaNotasSpan = document.querySelector('#media-notas');
const tituloForm = document.querySelector('#titulo-form');
const avisoAcessibilidade = document.querySelector('#aviso-acessibilidade');

// 2. Estado da aplicação
let catalogo = JSON.parse(localStorage.getItem('meu_catalogo')) || [];
let ordemCrescente = false;

function salvarNoNavegador() {
  localStorage.setItem('meu_catalogo', JSON.stringify(catalogo));
}

function anunciarParaLeitor(mensagem) {
  avisoAcessibilidade.textContent = '';
  setTimeout(() => {
    avisoAcessibilidade.textContent = mensagem;
  }, 50);
}

function formatarDataBR(dataISO) {
  if (!dataISO) return 'Não informada';
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}/${ano}`;
}

function normalizarListaTexto(valor) {
  if (Array.isArray(valor)) return valor;
  if (!valor) return [];
  return valor
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
}

function atualizarVisualBotaoDirecao() {
  const criterio = selectOrdenarPor.value;

  if (ordemCrescente) {
    btnDirecao.textContent = '↑ Crescente';
    btnDirecao.setAttribute('aria-pressed', 'false');
    const detalhe = criterio === 'nome' ? 'A até Z' : 'Mais antigos primeiro';
    btnDirecao.setAttribute('aria-label', `Ordem crescente: ${detalhe}. Clique para alternar.`);
  } else {
    btnDirecao.textContent = '↓ Decrescente';
    btnDirecao.setAttribute('aria-pressed', 'true');
    const detalhe = criterio === 'nome' ? 'Z até A' : 'Mais recentes primeiro';
    btnDirecao.setAttribute('aria-label', `Ordem decrescente: ${detalhe}. Clique para alternar.`);
  }
}

// Preenche automaticamente os selects de Categoria e Plataforma
function atualizarOpcoesFiltros() {
  const categoriaAtual = selectFiltroCategoria.value;
  const plataformaAtual = selectFiltroPlataforma.value;

  const conjuntoCategorias = new Set();
  const conjuntoPlataformas = new Set();

  catalogo.forEach((item) => {
    const listaGeneros = normalizarListaTexto(item.generos || item.genero);
    listaGeneros.forEach((g) => conjuntoCategorias.add(g));

    const listaPlataformas = normalizarListaTexto(item.plataformas || item.plataforma);
    listaPlataformas.forEach((p) => conjuntoPlataformas.add(p));
  });

  const categoriasOrdenadas = Array.from(conjuntoCategorias).sort((a, b) =>
    a.localeCompare(b, 'pt-BR')
  );
  const plataformasOrdenadas = Array.from(conjuntoPlataformas).sort((a, b) =>
    a.localeCompare(b, 'pt-BR')
  );

  selectFiltroCategoria.innerHTML = '<option value="Todas">Todas as categorias</option>';
  categoriasOrdenadas.forEach((cat) => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    selectFiltroCategoria.appendChild(option);
  });

  selectFiltroPlataforma.innerHTML = '<option value="Todas">Todas as plataformas</option>';
  plataformasOrdenadas.forEach((plat) => {
    const option = document.createElement('option');
    option.value = plat;
    option.textContent = plat;
    selectFiltroPlataforma.appendChild(option);
  });

  if (categoriasOrdenadas.includes(categoriaAtual)) {
    selectFiltroCategoria.value = categoriaAtual;
  }
  if (plataformasOrdenadas.includes(plataformaAtual)) {
    selectFiltroPlataforma.value = plataformaAtual;
  }
}

function abrirFormulario(modoEdicao = false) {
  secaoFormulario.classList.remove('oculto');
  btnToggleForm.setAttribute('aria-expanded', 'true');

  if (!modoEdicao) {
    form.reset();
    inputId.value = '';
    radioFilme.checked = true;
    tituloForm.textContent = 'Novo Cadastro';
    anunciarParaLeitor('Formulário de cadastro aberto.');
  }

  radioFilme.focus();
}

function fecharFormulario() {
  secaoFormulario.classList.add('oculto');
  btnToggleForm.setAttribute('aria-expanded', 'false');
  form.reset();
  inputId.value = '';
  tituloForm.textContent = 'Novo Cadastro';
  btnToggleForm.focus();
  anunciarParaLeitor('Formulário fechado.');
}

btnToggleForm.addEventListener('click', () => {
  const estaOculto = secaoFormulario.classList.contains('oculto');
  if (estaOculto) {
    abrirFormulario(false);
  } else {
    fecharFormulario();
  }
});

btnCancelar.addEventListener('click', fecharFormulario);

// 3. READ: Filtra, ordena e renderiza a lista com seções acessíveis no card
function renderizarTela() {
  listaUl.innerHTML = '';

  const categoriaSelecionada = selectFiltroCategoria.value;
  const plataformaSelecionada = selectFiltroPlataforma.value;
  const criterioOrdenacao = selectOrdenarPor.value;

  const itensFiltrados = catalogo.filter((item) => {
    const listaGeneros = normalizarListaTexto(item.generos || item.genero);
    const listaPlataformas = normalizarListaTexto(item.plataformas || item.plataforma);

    const bateCategoria =
      categoriaSelecionada === 'Todas' || listaGeneros.includes(categoriaSelecionada);

    const batePlataforma =
      plataformaSelecionada === 'Todas' || listaPlataformas.includes(plataformaSelecionada);

    return bateCategoria && batePlataforma;
  });

  const itensOrdenados = [...itensFiltrados].sort((a, b) => {
    let comparacao = 0;

    if (criterioOrdenacao === 'nome') {
      comparacao = a.titulo.localeCompare(b.titulo, 'pt-BR', { sensitivity: 'base' });
    } else if (criterioOrdenacao === 'data-lancamento') {
      const dataA = a.dataLancamento || '0000-00-00';
      const dataB = b.dataLancamento || '0000-00-00';
      comparacao = dataA.localeCompare(dataB);
    } else {
      comparacao = a.id - b.id;
    }

    return ordemCrescente ? comparacao : -comparacao;
  });

  if (itensOrdenados.length === 0) {
    const liVazio = document.createElement('li');
    liVazio.textContent = 'Nenhum título encontrado com os filtros atuais.';
    listaUl.appendChild(liVazio);
  } else {
    itensOrdenados.forEach((item) => {
      const li = document.createElement('li');

      const tipoObra = item.tipo || 'Filme';
      const listaGeneros = normalizarListaTexto(item.generos || item.genero);
      const listaPlataformas = normalizarListaTexto(item.plataformas || item.plataforma);

      const rotuloCategorias = listaGeneros.length > 1 ? 'Categorias' : 'Categoria';
      const rotuloPlataformas =
        listaPlataformas.length > 1 ? 'Onde assistir, plataformas' : 'Onde assistir';

      const htmlPlataformas = listaPlataformas
        .map((p) => `<span class="badge-plataforma">${p}</span>`)
        .join(' ');

      const htmlGeneros = listaGeneros
        .map((g) => `<span class="badge-genero">${g}</span>`)
        .join(' ');

      const lancamentoBR = formatarDataBR(item.dataLancamento);
      const cadastroBR = new Date(item.id).toLocaleDateString('pt-BR');

      const divInfo = document.createElement('div');
      divInfo.innerHTML = `
        <h3 class="info-titulo">${item.titulo}</h3>
        <div class="info-detalhes">
          <span 
            class="secao-card" 
            tabindex="0" 
            role="group" 
            aria-label="Tipo: ${tipoObra}"
          >
            <span class="badge-tipo" aria-hidden="true">${tipoObra}</span>
          </span>

          <span 
            class="secao-card" 
            tabindex="0" 
            role="group" 
            aria-label="${rotuloPlataformas}: ${listaPlataformas.join(', ')}"
          >
            <span aria-hidden="true">${htmlPlataformas}</span>
          </span>

          <span 
            class="secao-card" 
            tabindex="0" 
            role="group" 
            aria-label="${rotuloCategorias}: ${listaGeneros.join(', ')}"
          >
            <span aria-hidden="true">${htmlGeneros}</span>
          </span>

          <span 
            class="secao-card" 
            tabindex="0" 
            role="group" 
            aria-label="Avaliação: nota ${item.nota} de 5"
          >
            <span aria-hidden="true">• Nota: ${item.nota}/5</span>
          </span>

          <span 
            class="secao-card" 
            tabindex="0" 
            role="group" 
            aria-label="Data de lançamento: ${lancamentoBR}"
          >
            <span aria-hidden="true">• Lançamento: ${lancamentoBR}</span>
          </span>

          <span 
            class="secao-card" 
            tabindex="0" 
            role="group" 
            aria-label="Cadastrado em: ${cadastroBR}"
          >
            <span aria-hidden="true">• Cadastrado em: ${cadastroBR}</span>
          </span>
        </div>
      `;

      const divAcoes = document.createElement('div');
      divAcoes.className = 'acoes';

      const btnEditar = document.createElement('button');
      btnEditar.type = 'button';
      btnEditar.className = 'btn-editar';
      btnEditar.textContent = 'Editar';
      btnEditar.setAttribute('aria-label', `Editar ${tipoObra} ${item.titulo}`);
      btnEditar.addEventListener('click', () => prepararEdicao(item.id));

      const btnRemover = document.createElement('button');
      btnRemover.type = 'button';
      btnRemover.className = 'btn-remover';
      btnRemover.textContent = 'Remover';
      btnRemover.setAttribute('aria-label', `Remover ${tipoObra} ${item.titulo}`);
      btnRemover.addEventListener('click', () => removerItem(item.id, item.titulo));

      divAcoes.appendChild(btnEditar);
      divAcoes.appendChild(btnRemover);

      li.appendChild(divInfo);
      li.appendChild(divAcoes);
      listaUl.appendChild(li);
    });
  }

  totalItensSpan.textContent = itensOrdenados.length;

  if (itensOrdenados.length > 0) {
    const somaNotas = itensOrdenados.reduce((acumulador, item) => acumulador + item.nota, 0);
    const media = somaNotas / itensOrdenados.length;
    mediaNotasSpan.textContent = media.toFixed(1);
  } else {
    mediaNotasSpan.textContent = '0.0';
  }
}

// 4. CREATE & UPDATE
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const idExistente = inputId.value;
  const tipoSelecionado = document.querySelector('input[name="tipo"]:checked').value;
  const titulo = inputTitulo.value.trim();
  const dataLancamento = inputDataLancamento.value;
  const nota = Number(inputNota.value);

  const generos = inputGenero.value
    .split(',')
    .map((g) => g.trim())
    .filter((g) => g !== '')
    .map((g) => g.charAt(0).toUpperCase() + g.slice(1));

  const plataformas = inputPlataforma.value
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p !== '')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1));

  if (idExistente) {
    catalogo = catalogo.map((item) => {
      if (item.id === Number(idExistente)) {
        return {
          id: item.id,
          tipo: tipoSelecionado,
          titulo,
          dataLancamento,
          generos,
          plataformas,
          nota
        };
      }
      return item;
    });
    anunciarParaLeitor(`${tipoSelecionado} ${titulo} atualizado com sucesso.`);
  } else {
    const novoItem = {
      id: Date.now(),
      tipo: tipoSelecionado,
      titulo,
      dataLancamento,
      generos,
      plataformas,
      nota
    };
    catalogo.push(novoItem);
    anunciarParaLeitor(`${tipoSelecionado} ${titulo} adicionado ao catálogo.`);
  }

  salvarNoNavegador();
  atualizarOpcoesFiltros();
  renderizarTela();
  fecharFormulario();
});

// 5. Preparar Edição
function prepararEdicao(id) {
  const itemEncontrado = catalogo.find((item) => item.id === id);

  if (itemEncontrado) {
    abrirFormulario(true);

    inputId.value = itemEncontrado.id;
    inputTitulo.value = itemEncontrado.titulo;
    inputDataLancamento.value = itemEncontrado.dataLancamento || '';

    if (itemEncontrado.tipo === 'Série') {
      radioSerie.checked = true;
    } else {
      radioFilme.checked = true;
    }

    const listaGeneros = normalizarListaTexto(itemEncontrado.generos || itemEncontrado.genero);
    const listaPlataformas = normalizarListaTexto(
      itemEncontrado.plataformas || itemEncontrado.plataforma
    );

    inputGenero.value = listaGeneros.join(', ');
    inputPlataforma.value = listaPlataformas.join(', ');
    inputNota.value = itemEncontrado.nota;

    tituloForm.textContent = `Editando: ${itemEncontrado.titulo}`;
    anunciarParaLeitor(`Editando ${itemEncontrado.titulo}. Altere os campos e salve.`);
    inputTitulo.focus();
  }
}

// 6. DELETE
function removerItem(id, titulo) {
  catalogo = catalogo.filter((item) => item.id !== id);

  salvarNoNavegador();
  atualizarOpcoesFiltros();
  renderizarTela();
  anunciarParaLeitor(`${titulo} removido do catálogo.`);
  btnToggleForm.focus();
}

selectFiltroCategoria.addEventListener('change', () => {
  renderizarTela();
  anunciarParaLeitor(`Categoria filtrada: ${selectFiltroCategoria.value}. ${totalItensSpan.textContent} itens.`);
});

selectFiltroPlataforma.addEventListener('change', () => {
  renderizarTela();
  anunciarParaLeitor(`Plataforma filtrada: ${selectFiltroPlataforma.value}. ${totalItensSpan.textContent} itens.`);
});

selectOrdenarPor.addEventListener('change', () => {
  ordemCrescente = selectOrdenarPor.value === 'nome';
  atualizarVisualBotaoDirecao();
  renderizarTela();

  const nomesCriterios = {
    'data-cadastro': 'data de cadastro',
    'data-lancamento': 'data de lançamento',
    'nome': 'nome'
  };

  anunciarParaLeitor(
    `Ordenado por ${nomesCriterios[selectOrdenarPor.value]}, ${ordemCrescente ? 'crescente' : 'decrescente'}.`
  );
});

btnDirecao.addEventListener('click', () => {
  ordemCrescente = !ordemCrescente;
  atualizarVisualBotaoDirecao();
  renderizarTela();
  anunciarParaLeitor(`Ordem alterada para ${ordemCrescente ? 'crescente' : 'decrescente'}.`);
});

atualizarOpcoesFiltros();
atualizarVisualBotaoDirecao();
renderizarTela();