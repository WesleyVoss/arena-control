// ==========================================
// DETALHES DA COMANDA
// ==========================================

let comandaAtual = null;

const modalDetalhes = document.getElementById("modalDetalhes");

const fecharDetalhes = document.getElementById("fecharDetalhes");

const produtoSelecionado = document.getElementById("produtoSelecionado");

const buscaProduto = document.getElementById("buscaProduto");

const listaSugestoesProdutos = document.getElementById("listaSugestoesProdutos");

const quantidadeProduto = document.getElementById("quantidadeProduto");

const formAdicionarItem = document.getElementById("formAdicionarItem");

const listaItensComanda = document.getElementById("listaItensComanda");

let listaProdutosVisivel = true;

const btnToggleListaProdutos = document.getElementById("btnToggleListaProdutos");

btnToggleListaProdutos.addEventListener("click", () => {

    listaProdutosVisivel = !listaProdutosVisivel;

    listaSugestoesProdutos.style.display =
        listaProdutosVisivel ? "block" : "none";

    btnToggleListaProdutos.textContent =
        listaProdutosVisivel ? "Ocultar produtos" : "Mostrar produtos";

});


// ==========================================
// FORMATAR VALORES EM REAIS
// ==========================================

function formatarMoeda(valor) {

    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

}

// ==========================================
// ATUALIZAR PRODUTOS NO SELECT
// ==========================================

function atualizarSelectProdutos() {

    listaSugestoesProdutos.replaceChildren();

    produtoSelecionado.value = "";

    const termoBusca = buscaProduto.value.trim().toLowerCase();

    // Buscar produtos ativos pelo nome
    const produtosFiltrados = produtos.filter(produto =>
        produto.ativo &&
        produto.nome.toLowerCase().includes(termoBusca)
    );

    // Nenhum produto encontrado
    if (produtosFiltrados.length === 0) {

        const mensagem = document.createElement("div");

        mensagem.classList.add("mensagem-produto-nao-encontrado");

        mensagem.textContent = "Nenhum produto encontrado.";

        listaSugestoesProdutos.appendChild(mensagem);

        listaSugestoesProdutos.style.display =
            listaProdutosVisivel ? "block" : "none";

        return;
    }

    // Criar lista de produtos
    produtosFiltrados.forEach(produto => {

        const sugestao = document.createElement("button");

        sugestao.type = "button";

        sugestao.classList.add("sugestao-produto");

        const nome = document.createElement("span");

        nome.textContent = produto.nome;

        const preco = document.createElement("span");

        preco.textContent = formatarMoeda(produto.preco);

        sugestao.append(nome, preco);

        sugestao.addEventListener("click", () => {

            produtoSelecionado.value = produto.id;

            buscaProduto.value = produto.nome;

        });

        listaSugestoesProdutos.appendChild(sugestao);

    });

    listaSugestoesProdutos.style.display = "block";
}

atualizarSelectProdutos();

buscaProduto.addEventListener("input", atualizarSelectProdutos);

// ==========================================
// ABRIR COMANDA AO CLICAR NA TABELA
// ==========================================


// Localiza a tabela da página Comandas
const listaComandasPagina = document.getElementById("listaComandasPagina");

const listaComandasFinalizadas = document.getElementById("listaComandasFinalizadas");

const listaComandasPendentes = document.getElementById("listaComandasPendentes");

// Função para abrir os detalhes de uma comanda
function abrirDetalhesComanda(evento) {

    const linha = evento.target.closest("tr[data-numero]");

    if (!linha) return;

    const numero = Number(linha.dataset.numero);

    comandaAtual = comandas.find(comanda =>
        comanda.numero === numero
    );

    if (!comandaAtual) return;

    // Prepara a lista de itens, caso ainda não exista
    comandaAtual.itens ??= [];

    document.getElementById("tituloComanda").textContent =
        `Comanda #${String(comandaAtual.numero).padStart(3, "0")}`;

    document.getElementById("clienteComanda").textContent =
        `Cliente: ${comandaAtual.cliente}`;

    renderizarItensComanda();

    // Controla os botões conforme o status
    const comandaAberta = comandaAtual.status === "aberta";

    btnFecharComanda.style.display = comandaAberta ? "flex" : "none";

    btnCancelarComanda.style.display = comandaAberta ? "flex" : "none";

    btnReabrirComanda.style.display = comandaAberta ? "none" : "flex";

    // Verifica se existe saldo pendente
    const possuiSaldoPendente = comandaAtual.status === "fechada" &&
        (comandaAtual.saldoPendente ?? 0) > 0;

    btnRegistrarPagamento.style.display = possuiSaldoPendente ? "flex" : "none";

    // Habilita ou desabilita os campos de produtos
    const camposProduto = formAdicionarItem.querySelectorAll("input, select, button");

    camposProduto.forEach(campo => {
        campo.disabled = !comandaAberta;
    });

    modalDetalhes.classList.add("ativo");
}

// Conecta o evento às duas tabelas
listaComandas.addEventListener("click", abrirDetalhesComanda);

listaComandasPagina.addEventListener("click", abrirDetalhesComanda);

listaComandasFinalizadas.addEventListener("click", abrirDetalhesComanda);

listaComandasPendentes.addEventListener("click", abrirDetalhesComanda);

// ==========================================
// EXIBIR ITENS DA COMANDA
// ==========================================

function renderizarItensComanda() {

    listaItensComanda.replaceChildren();

    if (comandaAtual.itens.length === 0) {

        const linha = document.createElement("tr");

        const coluna = document.createElement("td");

        coluna.colSpan = 5;

        coluna.textContent = "Nenhum produto adicionado ainda.";

        linha.appendChild(coluna);

        listaItensComanda.appendChild(linha);

    }

    comandaAtual.itens.forEach(item => {

        const linha = document.createElement("tr");

        const produto = document.createElement("td");
        produto.textContent = item.nome;

        const preco = document.createElement("td");
        preco.textContent = formatarMoeda(item.preco);

        const quantidade = document.createElement("td");
        quantidade.textContent = item.quantidade;

        const subtotal = document.createElement("td");
        subtotal.textContent = formatarMoeda(
            item.preco * item.quantidade
        );

        // Coluna de ações
        const acoes = document.createElement("td");

        acoes.classList.add("acoes-produto");

        // Botão editar
        const btnEditar = document.createElement("button");

        btnEditar.innerHTML = '<i class="bi bi-pencil"></i>';
        btnEditar.title = "Editar quantidade";
        btnEditar.classList.add("btn-editar-item");

        // Editar quantidade do produto
        btnEditar.addEventListener("click", () => {

            const novaQuantidade = prompt(
                `Informe a nova quantidade de ${item.nome}:`,
                item.quantidade
            );

            // Se cancelar, não faz nada
            if (novaQuantidade === null) return;

            const quantidadeConvertida = Number(novaQuantidade);

            // Valida a quantidade
            if (!Number.isInteger(quantidadeConvertida) || quantidadeConvertida < 1) {

                alert("Informe uma quantidade válida!");

                return;

            }

            // Atualiza a quantidade
            item.quantidade = quantidadeConvertida;

            // Atualiza a tabela e o total
            renderizarItensComanda();

        });

        // Botão remover
        const btnRemover = document.createElement("button");

        btnRemover.innerHTML = '<i class="bi bi-trash"></i>';
        btnRemover.title = "Remover produto";
        btnRemover.classList.add("btn-remover-item");

        // Remover produto da comanda
        btnRemover.addEventListener("click", () => {

            const confirmar = confirm(
                `Deseja remover ${item.nome} da comanda?`
            );

            if (!confirmar) return;

            // Encontra o produto na lista
            const indiceItem = comandaAtual.itens.indexOf(item);

            // Remove o produto
            if (indiceItem !== -1) {
                comandaAtual.itens.splice(indiceItem, 1);
            }

            // Atualiza a tabela e o total
            renderizarItensComanda();

        });

        // Adiciona os botões à coluna
        // Só exibe as ações se a comanda estiver aberta
        if (comandaAtual.status === "aberta") {

            acoes.append(btnEditar, btnRemover);

        } else {

            acoes.textContent = "-";

        }

        linha.append(
            produto,
            preco,
            quantidade,
            subtotal,
            acoes
        );

        listaItensComanda.appendChild(linha);

    });


    // Calcula o total da comanda
    comandaAtual.valor = comandaAtual.itens.reduce(
        (total, item) => total + (item.preco * item.quantidade),
        0
    );

    // Atualiza o saldo pendente
    const valorPago = comandaAtual.valorPago ?? 0;

    comandaAtual.saldoPendente = Math.max(
        0,
        Math.round((comandaAtual.valor - valorPago) * 100) / 100
    );

    // Atualiza o status financeiro
    if (valorPago > 0 && comandaAtual.saldoPendente === 0) {

        comandaAtual.statusPagamento = "pago";

    } else if (valorPago > 0) {

        comandaAtual.statusPagamento = "parcial";

    } else {

        comandaAtual.statusPagamento = "pendente";

    }

    // Salva as alterações das comandas
    salvarDados("arena_comandas", comandas);

    document.getElementById("totalComanda").textContent =
        formatarMoeda(comandaAtual.valor);

    // Atualiza a lista de comandas e o Dashboard
    renderizarComandas();

}


// ==========================================
// ADICIONAR PRODUTO À COMANDA
// ==========================================

formAdicionarItem.addEventListener("submit", (evento) => {

    evento.preventDefault();

    if (!comandaAtual) return;

    // Impede adicionar produtos em comandas encerradas
    if (comandaAtual.status !== "aberta") {

        alert("Esta comanda não está aberta! Reabra-a para adicionar produtos.");

        return;

    }

    const idProduto = Number(produtoSelecionado.value);

    const quantidade = Number(quantidadeProduto.value);

    if (!Number.isInteger(quantidade) || quantidade < 1) {

        alert("Informe uma quantidade válida!");

        return;

    }

    const produto = produtos.find(item =>
        item.id === idProduto && item.ativo
    );

    if (!produto) {

        alert("Selecione um produto!");

        return;

    }


    // Verifica se o produto já existe na comanda
    const itemExistente = comandaAtual.itens.find(item =>
        item.produtoId === produto.id
    );

    if (itemExistente) {

        // Soma a nova quantidade
        itemExistente.quantidade += quantidade;

    } else {

        // Adiciona um novo produto
        comandaAtual.itens.push({

            produtoId: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            quantidade: quantidade

        });

    }

    // Salva as comandas no navegador
    salvarDados("arena_comandas", comandas);

    // Atualiza os itens da comanda
    renderizarItensComanda();

    // Limpa o formulário
    formAdicionarItem.reset();

    quantidadeProduto.value = 1;

    // Atualiza a lista de produtos
    atualizarSelectProdutos();

});


// ==========================================
// FECHAR DETALHES DA COMANDA
// ==========================================

function fecharModalDetalhes() {

    modalDetalhes.classList.remove("ativo");

    comandaAtual = null;

}


// Fechar pelo botão X
modalDetalhes.addEventListener("click", (evento) => {

    if (evento.target.closest("#fecharDetalhes")) {

        fecharModalDetalhes();

    }

});


// Fechar clicando fora da janela
modalDetalhes.addEventListener("click", (evento) => {

    if (evento.target === modalDetalhes) {

        fecharModalDetalhes();

    }

});


// Fechar pressionando ESC
document.addEventListener("keydown", (evento) => {

    if (
        evento.key === "Escape" &&
        modalDetalhes.classList.contains("ativo")
    ) {

        fecharModalDetalhes();

    }

});


// ==========================================
// FECHAR E CANCELAR COMANDA
// ==========================================

const btnFecharComanda = document.getElementById("btnFecharComanda");
const btnCancelarComanda = document.getElementById("btnCancelarComanda");
const btnReabrirComanda = document.getElementById("btnReabrirComanda");



// ABRIR MODAL DE PAGAMENTO

const modalPagamento = document.getElementById("modalPagamento");

// ELEMENTOS DO MODAL DE PAGAMENTO

const clientePagamento = document.getElementById("clientePagamento");
const totalPagamento = document.getElementById("totalPagamento");
const valorJaPago = document.getElementById("valorJaPago");
const saldoPagamento = document.getElementById("saldoPagamento");

// ELEMENTOS DO FORMULÁRIO DE PAGAMENTO

const formPagamento = document.getElementById("formPagamento");
const formaPagamento = document.getElementById("formaPagamento");
const valorPagamento = document.getElementById("valorPagamento");

const btnPreencherSaldo = document.getElementById("btnPreencherSaldo");

btnPreencherSaldo.addEventListener("click", () => {

    const saldo = comandaAtual.valor - comandaAtual.valorPago;

    valorPagamento.value = saldo.toFixed(2);

    console.log("Elemento encontrado:", valorPagamento);
    console.log("Valor atribuído:", valorPagamento.value);

});

const listaPagamentos = document.getElementById("listaPagamentos");

// BOTÕES DO MODAL DE PAGAMENTO

const fecharPagamento = document.getElementById("fecharPagamento");
const btnFinalizarPagamento = document.getElementById("btnFinalizarPagamento");
const btnFecharPendente = document.getElementById("btnFecharPendente");
const btnRegistrarPagamento = document.getElementById("btnRegistrarPagamento");

// FECHAR MODAL DE PAGAMENTO

function fecharJanelaPagamento() {
    modalPagamento.classList.remove("ativo");
}

// Botão X
fecharPagamento.addEventListener("click", fecharJanelaPagamento);

// ATUALIZAR RESUMO DO PAGAMENTO

function atualizarResumoPagamento() {

    if (!comandaAtual) return;

    const total = comandaAtual.valor;
    const pago = comandaAtual.valorPago ?? 0;
    const saldo = Math.max(total - pago, 0);

    comandaAtual.saldoPendente = saldo;

    clientePagamento.textContent = `Cliente: ${comandaAtual.cliente}`;

    totalPagamento.textContent = formatarMoeda(total);
    valorJaPago.textContent = formatarMoeda(pago);
    saldoPagamento.textContent = formatarMoeda(saldo);

}


// RENDERIZAR HISTÓRICO DE PAGAMENTOS

function renderizarPagamentos() {

    listaPagamentos.replaceChildren();

    if (comandaAtual.pagamentos.length === 0) {
        const mensagem = document.createElement("p");
        mensagem.textContent = "Nenhum pagamento registrado ainda.";

        listaPagamentos.appendChild(mensagem);
        return;
    }

    comandaAtual.pagamentos.forEach((pagamento) => {

        const item = document.createElement("div");
        item.classList.add("item-pagamento");

        const informacoes = document.createElement("div");

        const forma = document.createElement("strong");
        forma.textContent = pagamento.forma;

        const data = document.createElement("small");
        data.textContent = pagamento.data;

        const valor = document.createElement("strong");
        valor.textContent = formatarMoeda(pagamento.valor);

        informacoes.append(forma, data);
        item.append(informacoes, valor);

        listaPagamentos.appendChild(item);

    });

}

// REGISTRAR PAGAMENTO

formPagamento.addEventListener("submit", (evento) => {

    evento.preventDefault();

    if (!comandaAtual) return;

    const forma = formaPagamento.value;
    const valor = Number(valorPagamento.value);

    const saldo = comandaAtual.valor - comandaAtual.valorPago;

    // Validar valor
    if (!Number.isFinite(valor) || valor <= 0) {
        alert("Informe um valor válido!");
        return;
    }

    // Impedir pagamento acima do saldo
    if (valor > saldo + 0.001) {
        alert("O valor informado é maior que o saldo pendente!");
        return;
    }

    // Registrar pagamento
    const pagamento = {
        forma: forma,
        valor: valor,
        data: new Date().toLocaleString("pt-BR")
    };

    comandaAtual.pagamentos.push(pagamento);

    // Atualizar total pago
    comandaAtual.valorPago = Math.round(
        (comandaAtual.valorPago + valor) * 100
    ) / 100;

    // Atualiza o saldo pendente
    comandaAtual.saldoPendente = Math.max(
        0,
        Math.round((comandaAtual.valor - comandaAtual.valorPago) * 100) / 100
    );

    // Atualiza o status financeiro
    if (comandaAtual.saldoPendente === 0) {
        comandaAtual.statusPagamento = "pago";
    } else if (comandaAtual.valorPago > 0) {
        comandaAtual.statusPagamento = "parcial";
    } else {
        comandaAtual.statusPagamento = "pendente";
    }

    // Calcular saldo pendente
    comandaAtual.saldoPendente = Math.max(
        0,
        Math.round((comandaAtual.valor - comandaAtual.valorPago) * 100) / 100
    );

    // Atualizar status financeiro
    if (comandaAtual.saldoPendente === 0) {

        comandaAtual.statusPagamento = "pago";

    } else if (comandaAtual.valorPago > 0) {

        comandaAtual.statusPagamento = "parcial";

    } else {

        comandaAtual.statusPagamento = "pendente";

    }

    // Salvar pagamentos e informações financeiras
    salvarDados("arena_comandas", comandas);

    // Atualizar saldo e resumo
    atualizarResumoPagamento();

    // Atualizar histórico
    renderizarPagamentos();

    // Atualizar informações das comandas
    renderizarComandas();

    // Limpar formulário
    formPagamento.reset();

    alert("Pagamento registrado com sucesso!");

});

btnFecharComanda.addEventListener("click", () => {

    // Verifica se existe uma comanda selecionada
    if (!comandaAtual) return;

    // Impede fechar uma comanda que não está aberta
    if (comandaAtual.status !== "aberta") {
        alert("Esta comanda não está aberta!");
        return;
    }

    // Garante que os dados financeiros existam
    comandaAtual.pagamentos ??= [];
    comandaAtual.valorPago ??= 0;

    // Atualiza os valores exibidos
    atualizarResumoPagamento();

    // Atualiza o histórico de pagamentos
    renderizarPagamentos();

    // Abre o modal de pagamento
    modalPagamento.classList.add("ativo");

});


// CANCELAR COMANDA

btnCancelarComanda.addEventListener("click", () => {

    // Verifica se existe uma comanda selecionada
    if (!comandaAtual) return;

    // Impede cancelar uma comanda que não está aberta
    if (comandaAtual.status !== "aberta") {
        alert("Esta comanda não está aberta!");
        return;
    }

    // Solicita confirmação
    const confirmar = confirm(
        `Deseja realmente cancelar a comanda #${comandaAtual.numero}?`
    );

    if (!confirmar) return;

    // Atualiza o status
    comandaAtual.status = "cancelada";

    // Salva o cancelamento no navegador
    salvarDados("arena_comandas", comandas);

    // Atualiza as tabelas
    renderizarComandas();

    // Fecha o modal
    fecharModalDetalhes();

    alert("Comanda cancelada com sucesso!");

});

// ==========================================
// REABRIR COMANDA
// ==========================================

btnReabrirComanda.addEventListener("click", () => {

    if (!comandaAtual) return;

    if (comandaAtual.status === "aberta") {
        alert("Esta comanda já está aberta!");
        return;
    }

    const confirmar = confirm(
        `Deseja realmente reabrir a comanda #${comandaAtual.numero}?`
    );

    if (!confirmar) return;

    // Atualiza o status
    comandaAtual.status = "aberta";

    // Atualiza as tabelas
    renderizarComandas();

    // Fecha o modal
    fecharModalDetalhes();

    alert("Comanda reaberta com sucesso!");

});


// FINALIZAR COMANDA COM PAGAMENTO COMPLETO

btnFinalizarPagamento.addEventListener("click", () => {

    if (!comandaAtual) return;

    const saldo = Math.max(
        comandaAtual.valor - comandaAtual.valorPago,
        0
    );

    if (saldo > 0.001) {
        alert("Ainda existe um saldo pendente! Registre o pagamento restante.");
        return;
    }

    comandaAtual.saldoPendente = 0;
    comandaAtual.statusPagamento = "pago";
    comandaAtual.status = "fechada";

    // Salva a comanda finalizada
    salvarDados("arena_comandas", comandas);

    renderizarComandas();

    fecharJanelaPagamento();
    fecharModalDetalhes();

    alert("Comanda finalizada e totalmente paga!");

});


// FECHAR COMANDA COM SALDO PENDENTE

btnFecharPendente.addEventListener("click", () => {

    if (!comandaAtual) return;

    const saldo = Math.max(
        0,
        Math.round((comandaAtual.valor - comandaAtual.valorPago) * 100) / 100
    );

    if (saldo <= 0.001) {
        alert("Esta comanda já está totalmente paga! Utilize Finalizar comanda.");
        return;
    }

    const confirmar = confirm(
        `Deseja fechar esta comanda com saldo pendente de ${formatarMoeda(saldo)}?`
    );

    if (!confirmar) return;

    comandaAtual.saldoPendente = saldo;

    comandaAtual.statusPagamento =
        comandaAtual.valorPago > 0 ? "parcial" : "pendente";

    comandaAtual.status = "fechada";

    // Salva o fechamento da comanda
    salvarDados("arena_comandas", comandas);

    renderizarComandas();

    fecharJanelaPagamento();
    fecharModalDetalhes();

    alert("Comanda fechada com saldo pendente!");

});

// REGISTRAR PAGAMENTO DE COMANDA FECHADA

btnRegistrarPagamento.addEventListener("click", () => {

    if (!comandaAtual) return;

    // Garante que os dados financeiros existam
    comandaAtual.pagamentos ??= [];
    comandaAtual.valorPago ??= 0;

    // Atualiza o saldo pendente
    comandaAtual.saldoPendente = Math.max(
        0,
        Math.round((comandaAtual.valor - comandaAtual.valorPago) * 100) / 100
    );

    // Atualiza o resumo
    atualizarResumoPagamento();

    // Atualiza o histórico
    renderizarPagamentos();

    // Abre o modal de pagamento
    modalPagamento.classList.add("ativo");

});