
console.log("Quadra Manager iniciado!");


// ==========================================
// DATA ATUAL
// ==========================================

const dataAtual = document.getElementById("dataAtual");

const hoje = new Date();

dataAtual.textContent = hoje.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
});

// ==========================================
// ATUALIZAR INDICADORES DO DASHBOARD
// ==========================================

function atualizarDashboard() {

    const comandasValidas = comandas.filter(
        comanda => comanda.status !== "cancelada"
    );

    // Comandas abertas
    const abertas = comandas.filter(
        comanda => comanda.status === "aberta"
    ).length;

    // Vendas recebidas
    const vendas = comandasValidas.reduce(
        (total, comanda) => total + (comanda.valorPago ?? 0),
        0
    );

    // Valores pendentes
    const pendentes = comandasValidas.reduce(
        (total, comanda) => {
            return total + Math.max(
                (comanda.valor ?? 0) - (comanda.valorPago ?? 0),
                0
            );
        },
        0
    );

    // Produtos vendidos
    const produtos = comandasValidas.reduce(
        (total, comanda) => {
            return total + (comanda.itens ?? []).reduce(
                (soma, item) => soma + item.quantidade,
                0
            );
        },
        0
    );

    // Atualiza os indicadores na tela
    document.getElementById("comandasAbertas").textContent = abertas;

    document.getElementById("vendasRecebidas").textContent =
        vendas.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    document.getElementById("valoresPendentes").textContent =
        pendentes.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    document.getElementById("produtosVendidos").textContent = produtos;
}

// ==========================================
// COMANDAS FICTÍCIAS
// ==========================================

let comandas = carregarDados("arena_comandas", []);

// ==========================================
// EXIBIR COMANDAS
// ==========================================

const listaComandas = document.getElementById("listaComandas");



function renderizarComandas() {

    // Localiza as tabelas
    const listaComandasDashboard = document.getElementById("listaComandas");
    const listaComandasPagina = document.getElementById("listaComandasPagina");
    const listaComandasPendentes = document.getElementById("listaComandasPendentes");
    const listaComandasFinalizadas = document.getElementById("listaComandasFinalizadas");

    // Localiza os contadores
    const totalComandasAbertas = document.getElementById("totalComandasAbertas");
    const totalComandasPendentes = document.getElementById("totalComandasPendentes");
    const totalComandasFinalizadas = document.getElementById("totalComandasFinalizadas");

    const contadorAbertas = document.getElementById("contadorAbertas");
    const contadorPendentes = document.getElementById("contadorPendentes");
    const contadorFinalizadas = document.getElementById("contadorFinalizadas");


    // ==========================================
    // PESQUISA E FILTROS
    // ==========================================

    const termoBusca = document.getElementById("buscaComanda")
        .value.trim().toLowerCase();

    const statusSelecionado = document.getElementById("filtroStatus").value;

    // Todas as comandas abertas
    const todasAbertas = comandas.filter(
        comanda => comanda.status === "aberta"
    );

    // Todas as comandas pendentes
    const todasPendentes = comandas.filter(comanda =>
        comanda.status === "fechada" &&
        (
            comanda.statusPagamento === "pendente" ||
            comanda.statusPagamento === "parcial"
        )
    );

    // Todas as comandas finalizadas
    const todasFinalizadas = comandas.filter(comanda =>
        comanda.status === "cancelada" ||
        (
            comanda.status === "fechada" &&
            comanda.statusPagamento === "pago"
        )
    );

    // Aplica pesquisa e filtro nas abertas
    const comandasAbertas = todasAbertas.filter(comanda => {

        const nomeCorresponde = comanda.cliente
            .toLowerCase()
            .includes(termoBusca);

        const statusCorresponde =
            statusSelecionado === "todos" ||
            statusSelecionado === "aberta";

        return nomeCorresponde && statusCorresponde;

    });

    // Aplica pesquisa e filtro nas pendentes
    const comandasPendentes = todasPendentes.filter(comanda => {

        const nomeCorresponde = comanda.cliente
            .toLowerCase()
            .includes(termoBusca);

        const statusCorresponde =
            statusSelecionado === "todos" ||
            statusSelecionado === "fechada";

        return nomeCorresponde && statusCorresponde;

    });

    // Aplica pesquisa e filtro nas finalizadas
    const comandasFinalizadas = todasFinalizadas.filter(comanda => {

        const nomeCorresponde = comanda.cliente
            .toLowerCase()
            .includes(termoBusca);

        const statusCorresponde =
            statusSelecionado === "todos" ||
            comanda.status === statusSelecionado;

        return nomeCorresponde && statusCorresponde;

    });


    // Limpa as tabelas
    listaComandasDashboard.replaceChildren();
    listaComandasPagina.replaceChildren();
    listaComandasPendentes.replaceChildren();
    listaComandasFinalizadas.replaceChildren();

    // Cria uma linha de comanda
    function criarLinhaComanda(comanda) {

        const linha = document.createElement("tr");

        linha.dataset.numero = comanda.numero;

        // Número
        const colunaNumero = document.createElement("td");
        colunaNumero.textContent =
            `#${String(comanda.numero).padStart(3, "0")}`;

        // Cliente
        const colunaCliente = document.createElement("td");
        colunaCliente.textContent = comanda.cliente;

        // Horário
        const colunaHorario = document.createElement("td");
        colunaHorario.textContent = comanda.horario;

        // Valor
        const colunaValor = document.createElement("td");
        colunaValor.textContent = (comanda.valor ?? 0).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        // Valor pago
        const colunaValorPago = document.createElement("td");

        colunaValorPago.classList.add("valor-pago");

        colunaValorPago.textContent = (comanda.valorPago ?? 0).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        // Saldo pendente
        const colunaSaldoPendente = document.createElement("td");

        colunaSaldoPendente.classList.add(
            (comanda.saldoPendente ?? 0) > 0
                ? "saldo-pendente"
                : "saldo-quitado"
        );

        colunaSaldoPendente.textContent = (comanda.saldoPendente ?? 0).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        // Status
        const colunaStatus = document.createElement("td");
        const status = document.createElement("span");

        const nomesStatus = {
            aberta: "Aberta",
            fechada: "Fechada",
            cancelada: "Cancelada"
        };

        if (comanda.status === "fechada") {

            if (comanda.statusPagamento === "pendente") {
                status.classList.add("status-pagamento-pendente");
                status.textContent = "Fechada - Pendente";

            } else if (comanda.statusPagamento === "parcial") {
                status.classList.add("status-pagamento-parcial");
                status.textContent = "Fechada - Parcial";

            } else {
                status.classList.add("status-fechada");
                status.textContent = "Fechada";
            }

        } else {

            status.classList.add(`status-${comanda.status}`);
            status.textContent = nomesStatus[comanda.status] ?? "Indefinido";

        }

        colunaStatus.appendChild(status);

        // Monta a linha
        linha.append(
            colunaNumero,
            colunaCliente,
            colunaHorario,
            colunaValor,
            colunaValorPago,
            colunaSaldoPendente,
            colunaStatus
        );

        return linha;
    }

    // Dashboard: todas as comandas
    comandas.forEach(comanda => {
        listaComandasDashboard.appendChild(
            criarLinhaComanda(comanda)
        );
    });

    // Aba em andamento: somente abertas
    comandasAbertas.forEach(comanda => {
        listaComandasPagina.appendChild(
            criarLinhaComanda(comanda)
        );
    });

    // Aba pendentes: fechadas com pagamento pendente ou parcial
    comandasPendentes.forEach(comanda => {
        listaComandasPendentes.appendChild(
            criarLinhaComanda(comanda)
        );
    });

    // Aba finalizadas: fechadas e canceladas
    comandasFinalizadas.forEach(comanda => {
        listaComandasFinalizadas.appendChild(
            criarLinhaComanda(comanda)
        );
    });

    // Atualiza os contadores das abas
    totalComandasAbertas.textContent = todasAbertas.length;
    totalComandasPendentes.textContent = todasPendentes.length;
    totalComandasFinalizadas.textContent = todasFinalizadas.length;

    // Atualiza os contadores das tabelas filtradas
    contadorAbertas.textContent =
        `${comandasAbertas.length} comandas`;

    contadorPendentes.textContent =
        `${comandasPendentes.length} comandas`;

    contadorFinalizadas.textContent =
        `${comandasFinalizadas.length} comandas`;

    // Mensagens quando não existem comandas
    if (comandasAbertas.length === 0) {

        const linhaVazia = document.createElement("tr");
        linhaVazia.innerHTML = `
            <td colspan="7">Nenhuma comanda em andamento.</td>
        `;

        listaComandasPagina.appendChild(linhaVazia);
    }

    if (comandasPendentes.length === 0) {

        const linhaVazia = document.createElement("tr");

        linhaVazia.innerHTML = `
        <td colspan="7">Nenhuma comanda pendente.</td>
    `;

        listaComandasPendentes.appendChild(linhaVazia);
    }

    if (comandasFinalizadas.length === 0) {

        const linhaVazia = document.createElement("tr");
        linhaVazia.innerHTML = `
            <td colspan="7">Nenhuma comanda finalizada.</td>
        `;

        listaComandasFinalizadas.appendChild(linhaVazia);
    }

    atualizarDashboard();
}

// ==========================================
// PRIMEIRA EXIBIÇÃO DAS COMANDAS
// ==========================================

renderizarComandas();

// ==========================================
// EVENTOS DE PESQUISA E FILTROS
// ==========================================

const buscaComanda = document.getElementById("buscaComanda");
const filtroStatus = document.getElementById("filtroStatus");

buscaComanda.addEventListener("input", renderizarComandas);

filtroStatus.addEventListener("change", renderizarComandas);

// ==========================================
// NAVEGAÇÃO ENTRE PÁGINAS
// ==========================================

const linksMenu = document.querySelectorAll(".link-menu[data-pagina]");
const paginas = document.querySelectorAll(".pagina");

const tituloPagina = document.getElementById("tituloPagina");
const descricaoPagina = document.getElementById("descricaoPagina");

// Informações de cada página
const informacoesPaginas = {
    dashboard: {
        titulo: "Dashboard",
        descricao: "Bem-vindo ao gerenciamento da quadra!"
    },

    comandas: {
        titulo: "Comandas",
        descricao: "Gerencie as comandas e acompanhe as vendas em andamento."
    },

    produtos: {
        titulo: "Produtos",
        descricao: "Gerencie os produtos disponíveis para venda."
    },


    configuracoes: {
        titulo: "Configurações",
        descricao: "Gerencie as configurações e os backups do sistema."
    }

};

// Capturar cliques no menu
linksMenu.forEach(link => {

    link.addEventListener("click", (evento) => {

        evento.preventDefault();

        const paginaSelecionada = link.dataset.pagina;

        // Esconder todas as páginas
        paginas.forEach(pagina => {
            pagina.classList.remove("ativa");
        });

        // Mostrar a página selecionada
        document.getElementById(paginaSelecionada)
            .classList.add("ativa");

        // Atualizar menu ativo
        linksMenu.forEach(item => {
            item.classList.remove("ativo");
        });

        link.classList.add("ativo");

        // Atualizar cabeçalho
        tituloPagina.textContent =
            informacoesPaginas[paginaSelecionada].titulo;

        descricaoPagina.textContent =
            informacoesPaginas[paginaSelecionada].descricao;

    });

});


// ==========================================
// ALTERNAR ABAS DE COMANDAS
// ==========================================

const btnAbaAndamento = document.getElementById("btnAbaAndamento");
const btnAbaPendentes = document.getElementById("btnAbaPendentes");
const btnAbaFinalizadas = document.getElementById("btnAbaFinalizadas");

const abaAndamento = document.getElementById("abaAndamento");
const abaPendentes = document.getElementById("abaPendentes");
const abaFinalizadas = document.getElementById("abaFinalizadas");

function trocarAbaComandas(aba) {

    const mostrarAndamento = aba === "andamento";
    const mostrarPendentes = aba === "pendentes";
    const mostrarFinalizadas = aba === "finalizadas";

    // Atualiza os botões
    btnAbaAndamento.classList.toggle("ativa", mostrarAndamento);
    btnAbaPendentes.classList.toggle("ativa", mostrarPendentes);
    btnAbaFinalizadas.classList.toggle("ativa", mostrarFinalizadas);

    // Atualiza os conteúdos
    abaAndamento.classList.toggle("ativa", mostrarAndamento);
    abaPendentes.classList.toggle("ativa", mostrarPendentes);
    abaFinalizadas.classList.toggle("ativa", mostrarFinalizadas);

}

btnAbaAndamento.addEventListener("click", () => {
    trocarAbaComandas("andamento");
});

btnAbaFinalizadas.addEventListener("click", () => {
    trocarAbaComandas("finalizadas");
});

btnAbaPendentes.addEventListener("click", () => {
    trocarAbaComandas("pendentes");
});
