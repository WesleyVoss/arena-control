
console.log("Módulo de produtos iniciado!");

// ==========================================
// CATÁLOGO DE PRODUTOS
// ==========================================

let produtos = carregarDados("arena_produtos", [
    { id: 1, nome: "Água mineral", preco: 4.00, ativo: true },
    { id: 2, nome: "Refrigerante", preco: 6.00, ativo: true },
    { id: 3, nome: "Isotônico", preco: 8.00, ativo: true },
    { id: 4, nome: "Salgadinho", preco: 5.00, ativo: true }
]);

// Guarda o ID do produto que está sendo editado
let produtoEmEdicao = null;

// ==========================================
// ELEMENTOS DO HTML
// ==========================================

const btnNovoProduto = document.getElementById("btnNovoProduto");
const modalProduto = document.getElementById("modalProduto");

const fecharModalProduto = document.getElementById("fecharModalProduto");
const cancelarProduto = document.getElementById("cancelarProduto");

const formProduto = document.getElementById("formProduto");
const nomeProduto = document.getElementById("nomeProduto");
const precoProduto = document.getElementById("precoProduto");

const listaProdutos = document.getElementById("listaProdutos");
const totalProdutos = document.getElementById("totalProdutos");

const tituloModalProduto = document.getElementById("tituloModalProduto");
const btnSalvarProduto = document.getElementById("btnSalvarProduto");

// ==========================================
// FORMATAR PREÇO
// ==========================================

function formatarPrecoProduto(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// ==========================================
// ABRIR FORMULÁRIO PARA NOVO PRODUTO
// ==========================================

btnNovoProduto.addEventListener("click", () => {

    limparFormularioProduto();

    modalProduto.classList.add("ativo");

});

// ==========================================
// FECHAR FORMULÁRIO
// ==========================================

function fecharFormularioProduto() {

    modalProduto.classList.remove("ativo");

    limparFormularioProduto();

}

function limparFormularioProduto() {

    formProduto.reset();

    produtoEmEdicao = null;

    tituloModalProduto.textContent = "Novo produto";

    btnSalvarProduto.textContent = "Cadastrar produto";

}

fecharModalProduto.addEventListener("click", fecharFormularioProduto);

cancelarProduto.addEventListener("click", fecharFormularioProduto);

modalProduto.addEventListener("click", (evento) => {

    if (evento.target === modalProduto) {
        fecharFormularioProduto();
    }

});

// ==========================================
// EXIBIR PRODUTOS NA TABELA
// ==========================================

function renderizarProdutos() {

    listaProdutos.replaceChildren();

    produtos.forEach(produto => {

        const linha = document.createElement("tr");

        const colunaNome = document.createElement("td");
        colunaNome.textContent = produto.nome;

        const colunaPreco = document.createElement("td");
        colunaPreco.textContent = formatarPrecoProduto(produto.preco);

        const colunaStatus = document.createElement("td");
        colunaStatus.textContent = produto.ativo ? "Ativo" : "Inativo";

        colunaStatus.classList.add(
            produto.ativo ? "produto-ativo" : "produto-inativo"
        );

        const colunaAcoes = document.createElement("td");

        // Botão editar
        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.classList.add("btn-acao", "btn-editar");
        btnEditar.dataset.acao = "editar";
        btnEditar.dataset.id = produto.id;
        btnEditar.innerHTML = '<i class="bi bi-pencil"></i> Editar';

        // Botão ativar ou inativar
        const btnStatus = document.createElement("button");
        btnStatus.type = "button";
        btnStatus.classList.add(
            "btn-acao",
            produto.ativo ? "btn-inativar" : "btn-ativar"
        );

        btnStatus.dataset.acao = "status";
        btnStatus.dataset.id = produto.id;

        btnStatus.textContent = produto.ativo ? "Inativar" : "Ativar";

        colunaAcoes.append(btnEditar, btnStatus);

        linha.append(
            colunaNome,
            colunaPreco,
            colunaStatus,
            colunaAcoes
        );

        listaProdutos.appendChild(linha);

    });

    const quantidadeAtivos = produtos.filter(
        produto => produto.ativo
    ).length;

    totalProdutos.textContent =
        `${quantidadeAtivos} produtos ativos`;

}

// ==========================================
// CADASTRAR OU EDITAR PRODUTO
// ==========================================

formProduto.addEventListener("submit", (evento) => {

    evento.preventDefault();

    const nome = nomeProduto.value.trim();
    const preco = Number(precoProduto.value);

    if (!nome) {
        alert("Informe o nome do produto!");
        return;
    }

    if (!Number.isFinite(preco) || preco <= 0) {
        alert("Informe um preço válido!");
        return;
    }

    // Se existe um produto em edição, atualizar seus dados
    if (produtoEmEdicao !== null) {

        const produto = produtos.find(
            item => item.id === produtoEmEdicao
        );

        if (!produto) return;

        produto.nome = nome;
        produto.preco = preco;

        alert("Produto atualizado com sucesso!");

    } else {

        // Caso contrário, cadastrar um novo produto
        const novoProduto = {

            id: produtos.length > 0
                ? Math.max(...produtos.map(item => item.id)) + 1
                : 1,

            nome: nome,
            preco: preco,
            ativo: true

        };

        produtos.push(novoProduto);

        alert("Produto cadastrado com sucesso!");

    }

    // Salva o catálogo de produtos no navegador
    salvarDados("arena_produtos", produtos);

    renderizarProdutos();

    atualizarSelectProdutos();

    fecharFormularioProduto();

});

// ==========================================
// IDENTIFICAR CLIQUES NAS AÇÕES DA TABELA
// ==========================================

listaProdutos.addEventListener("click", (evento) => {

    const botao = evento.target.closest("button[data-acao]");

    if (!botao) return;

    const id = Number(botao.dataset.id);

    const produto = produtos.find(item => item.id === id);

    if (!produto) return;

    // EDITAR PRODUTO
    if (botao.dataset.acao === "editar") {

        produtoEmEdicao = produto.id;

        tituloModalProduto.textContent = "Editar produto";

        btnSalvarProduto.textContent = "Salvar alterações";

        nomeProduto.value = produto.nome;

        precoProduto.value = produto.preco;

        modalProduto.classList.add("ativo");

    }

    // ATIVAR OU INATIVAR PRODUTO
    if (botao.dataset.acao === "status") {

        const acao = produto.ativo ? "inativar" : "ativar";

        const confirmar = confirm(
            `Deseja realmente ${acao} o produto "${produto.nome}"?`
        );

        if (!confirmar) return;

        produto.ativo = !produto.ativo;

        renderizarProdutos();

        atualizarSelectProdutos();

    }

});

// ==========================================
// INICIALIZAÇÃO
// ==========================================

renderizarProdutos();
