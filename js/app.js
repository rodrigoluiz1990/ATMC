/* ==========================
   CATEGORIAS
========================== */
function filtrarCategoria(categoria) {
  document.querySelectorAll('.produto-card').forEach(produto => {
    produto.style.display =
      produto.dataset.categoria === categoria ? 'flex' : 'none';
  });
}

document.querySelectorAll('.categoria').forEach(cat => {
  cat.addEventListener('click', () => {
    document.querySelectorAll('.categoria')
      .forEach(c => c.classList.remove('ativa'));

    cat.classList.add('ativa');
    categoriaAtual = cat.dataset.categoria;
    renderizarProdutos(categoriaAtual);
  });
});


/* ==========================
   CARRINHO
========================== */
const carrinho = {};

function zerarPedido() {
  // 1. Limpa o objeto do carrinho
  for (let id in carrinho) {
    delete carrinho[id];
  }

  // 2. Zera as quantidades visuais
  document.querySelectorAll('.produto-card .qtd').forEach(qtd => {
    qtd.textContent = '0';
  });

  // 3. Atualiza total e status
  atualizarTotal();

  // 4. Volta para a tela principal
  telaConfirmar.style.display = 'none';
  atm.style.display = 'flex';
}


/* ==========================
   PRODUTOS
========================== */
let produtosPorCategoria = {};
let produtosPorId = {};
let categoriaAtual = 'mais-vendidos';

fetch('produtos.json')
  .then(res => res.json())
  .then(data => {
    produtosPorCategoria = data;

    // cria índice global
    Object.values(data).flat().forEach(produto => {
      produtosPorId[produto.id] = produto;
    });

    renderizarProdutos(categoriaAtual);
  });


function renderizarProdutos(categoria) {
  const container = document.getElementById('listaProdutos');
  container.innerHTML = '';

  const produtos = produtosPorCategoria[categoria] || [];

  produtos.forEach(produto => {
    const card = document.createElement('div');
    card.className = 'produto-card';
    card.dataset.id = produto.id;
    card.dataset.preco = produto.preco;
    card.dataset.categoria = categoria;

    card.innerHTML = `
        <img src="${produto.img}">
        <span class="preco">R$ ${produto.preco.toFixed(2).replace('.', ',')}</span>
        <h3>${produto.nome}</h3>
  
        <div class="controle">
          <button class="menos">-</button>
          <span class="qtd">0</span>
          <button class="mais">+</button>
          <button class="btn-obs">📝</button>
        </div>
      `;

    container.appendChild(card);
  });

  ativarControleProdutos();
}


function ativarControleProdutos() {
  document.querySelectorAll('.produto-card').forEach(card => {
    const id = card.dataset.id;
    const preco = parseFloat(card.dataset.preco);

    const qtdSpan = card.querySelector('.qtd');
    const btnMais = card.querySelector('.mais');
    const btnMenos = card.querySelector('.menos');
    const btnObs = card.querySelector('.btn-obs');

    qtdSpan.textContent = carrinho[id]?.qtd || 0;

    btnMais.onclick = () => {
      if (!carrinho[id]) {
        carrinho[id] = { qtd: 0, obs: '' };
      }

      carrinho[id].qtd++;
      qtdSpan.textContent = carrinho[id].qtd;
      atualizarTotal();

    };

    btnMenos.onclick = () => {
      if (!carrinho[id]) return;

      carrinho[id].qtd--;

      if (carrinho[id].qtd === 0) {
        delete carrinho[id];
      }

      qtdSpan.textContent = carrinho[id]?.qtd || 0;
      atualizarTotal();
    };

    btnObs.onclick = () => {
      if (!carrinho[id]) {
        carrinho[id] = { qtd: 1, obs: '' };
        qtdSpan.textContent = 1;
      }

      const texto = prompt(
        `Observações para ${card.querySelector('h3').textContent}:`,
        carrinho[id].obs
      );

      if (texto !== null) {
        carrinho[id].obs = texto.trim();
      }
    }
  });
}


/* ==========================
   TOTAL / RODAPÉ
========================== */
function atualizarTotal() {
  let total = 0;

  document.querySelectorAll('.produto-card').forEach(card => {
    const id = card.dataset.id;
    const preco = parseFloat(card.dataset.preco);
    const qtd = carrinho[id]?.qtd || 0;
    total += preco * qtd;
  });

  document.getElementById('total').textContent =
    `R$ ${total.toFixed(2).replace('.', ',')}`;

  document.getElementById('statusPedido').textContent =
    total === 0 ? 'Seu pedido está vazio:' : 'Seu pedido:';

  const btnFinalizar = document.getElementById('btnFinalizar');
  if (btnFinalizar) {
    btnFinalizar.disabled = total === 0;
  }
}

/* ==========================
   CONFIRMAR PEDIDO
========================== */
const btnFinalizar = document.getElementById('btnFinalizar');
const telaConfirmar = document.querySelector('.tela-confirmar');
const telaPagamento = document.querySelector('.tela-pagamento');
const atm = document.querySelector('.atm');

if (btnFinalizar && telaConfirmar && atm) {
  btnFinalizar.addEventListener('click', () => {
    gerarResumo();
    atm.style.display = 'none';
    telaConfirmar.style.display = 'flex';
  });
}

const btnVoltar = document.getElementById('btnVoltar');
if (btnVoltar) {
  btnVoltar.addEventListener('click', () => {
    telaConfirmar.style.display = 'none';
    atm.style.display = 'flex';
  });
}

const btnCancelar = document.getElementById('btnCancelar');
if (btnCancelar) {
  btnCancelar.addEventListener('click', () => {
    if (confirm('Deseja cancelar o pedido?')) {
      zerarPedido();
      alert('Pedido cancelado');
    }
  });
}

const btnConfirmar = document.getElementById('btnConfirmar');

if (btnConfirmar) {
  btnConfirmar.addEventListener('click', () => {
    telaConfirmar.style.display = 'none';
    telaPagamento.style.display = 'flex';
  });
}


function gerarResumo() {
  const lista = document.getElementById('listaResumo');
  const totalResumo = document.getElementById('totalResumo');
  const horaEl = document.getElementById('horaPedido');

  lista.innerHTML = '';
  let total = 0;

  Object.entries(carrinho).forEach(([id, item]) => {
    const produto = produtosPorId[id];
    if (!produto) return;

    const subtotal = item.qtd * produto.preco;
    total += subtotal;

    const div = document.createElement('div');
    div.className = 'resumo-item';
    div.innerHTML = `
      <div>
        <strong>${produto.nome} (x ${item.qtd})</strong>
        ${item.obs ? `<div class="obs">Obs: ${item.obs}</div>` : ''}
      </div>
      <span>R$ ${subtotal.toFixed(2).replace('.', ',')}</span>
    `;

    lista.appendChild(div);
  });

  totalResumo.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

  const agora = new Date();
  horaEl.textContent =
    agora.getHours().toString().padStart(2, '0') + ':' +
    agora.getMinutes().toString().padStart(2, '0');
}


/* ==========================
   TELA DE PAGAMENTO
========================== */
let formaPagamentoSelecionada = null;

document.querySelectorAll('.btn-pagamento').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.btn-pagamento')
      .forEach(b => b.classList.remove('ativo'));

    btn.classList.add('ativo');
    formaPagamentoSelecionada = btn.dataset.pagamento;

    document.getElementById('btnConfirmarPagamento').disabled = false;
  });
});

const btnVoltarPagamento = document.getElementById('btnVoltarPagamento');

if (btnVoltarPagamento) {
  btnVoltarPagamento.addEventListener('click', () => {
    telaPagamento.style.display = 'none';
    telaConfirmar.style.display = 'flex';
  });
}

const btnConfirmarPagamento =
  document.getElementById('btnConfirmarPagamento');

if (btnConfirmarPagamento) {
  btnConfirmarPagamento.addEventListener('click', () => {
    const pedidoFinal = {
      formaPagamento: formaPagamentoSelecionada,
      itens: carrinho,
      total: document.getElementById('totalResumo').textContent
    };

    console.log('Pedido pago:', pedidoFinal);

    alert('Pagamento realizado com sucesso!');
    zerarPedido();

    telaPagamento.style.display = 'none';
    atm.style.display = 'flex';
  });
}


/* ==========================
   INIT
========================== */
const categoriaInicial =
  document.querySelector('.categoria.ativa')?.dataset.categoria;

if (categoriaInicial) {
  filtrarCategoria(categoriaInicial);
}
