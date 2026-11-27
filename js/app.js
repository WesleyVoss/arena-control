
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
// DADOS FICTÍCIOS DO DASHBOARD
// ==========================================

const dashboard = {
    comandasAbertas: 8,
    vendasRecebidas: 850,
    valoresPendentes: 120,
    produtosVendidos: 42
};


// ==========================================
// ATUALIZAR INDICADORES
// ==========================================

document.getElementById("comandasAbertas").textContent =
    dashboard.comandasAbertas;

document.getElementById("vendasRecebidas").textContent =
    dashboard.vendasRecebidas.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

document.getElementById("valoresPendentes").textContent =
    dashboard.valoresPendentes.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

document.getElementById("produtosVendidos").textContent =
    dashboard.produtosVendidos;


// ==========================================
// COMANDAS FICTÍCIAS
// ==========================================

const comandas = [
    {
        numero: 1,
        cliente: "João Silva",
        horario: "19:30",
        valor: 51.00,
        status: "aberta"
    },
    {
        numero: 2,
        cliente: "Carlos Souza",
        horario: "19:45",
        valor: 32.00,
        status: "aberta"
    },
    {
        numero: 3,
        cliente: "Pedro Santos",
        horario: "20:00",
        valor: 75.00,
        status: "aberta"
    }
];


// ==========================================
// EXIBIR COMANDAS
// ==========================================

const listaComandas = document.getElementById("listaComandas");


function renderizarComandas() {

    // Localiza as duas tabelas
    const listaComandasDashboard = document.getElementById("listaComandas");
    const listaComandasPagina = document.getElementById("listaComandasPagina");

    // Limpa as tabelas antes de atualizar
    listaComandasDashboard.replaceChildren();
    listaComandasPagina.replaceChildren();

    comandas.forEach(comanda => {

        // Cria uma linha para cada tabela
        const linhaDashboard = document.createElement("tr");
        const linhaPagina = document.createElement("tr");

        // Identifica a comanda
        linhaDashboard.dataset.numero = comanda.numero;
        linhaPagina.dataset.numero = comanda.numero;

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
        colunaValor.textContent = comanda.valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        // Status da comanda
        const colunaStatus = document.createElement("td");

        const status = document.createElement("span");

        // Define o texto conforme o status
        const nomesStatus = {
            aberta: "Aberta",
            fechada: "Fechada",
            cancelada: "Cancelada"
        };

        // Define a classe visual do status

        if (comanda.status === "fechada") {

            if (comanda.statusPagamento === "pendente") {
                status.classList.add("status-pagamento-pendente");

            } else if (comanda.statusPagamento === "parcial") {
                status.classList.add("status-pagamento-parcial");

            } else {
                status.classList.add("status-fechada");
            }

        } else {

            status.classList.add(`status-${comanda.status}`);

        }

        // Exibe o status
        if (comanda.status === "fechada") {

            if (comanda.statusPagamento === "pendente") {
                status.textContent = "Fechada - Pendente";

            } else if (comanda.statusPagamento === "parcial") {
                status.textContent = "Fechada - Parcial";

            } else {
                status.textContent = "Fechada";
            }

        } else {

            status.textContent = nomesStatus[comanda.status] ?? "Indefinido";

        }
        colunaStatus.appendChild(status);

        // Preenche a linha do Dashboard
        linhaDashboard.append(
            colunaNumero.cloneNode(true),
            colunaCliente.cloneNode(true),
            colunaHorario.cloneNode(true),
            colunaValor.cloneNode(true),
            colunaStatus.cloneNode(true)
        );

        // Preenche a linha da página Comandas
        linhaPagina.append(
            colunaNumero,
            colunaCliente,
            colunaHorario,
            colunaValor,
            colunaStatus
        );

        listaComandasDashboard.appendChild(linhaDashboard);
        listaComandasPagina.appendChild(linhaPagina);

    });

}



// ==========================================
// PRIMEIRA EXIBIÇÃO DAS COMANDAS
// ==========================================

renderizarComandas();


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
