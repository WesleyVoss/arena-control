// MODAL DE NOVA COMANDA

const btnNovaComanda = document.getElementById("btnNovaComanda");
const btnNovaComandaPagina = document.getElementById("btnNovaComandaPagina");
const modalComanda = document.getElementById("modalComanda");

const fecharModal = document.getElementById("fecharModal");
const cancelarModal = document.getElementById("cancelarModal");

const formComanda = document.getElementById("formComanda");
const nomeCliente = document.getElementById("nomeCliente");


// FUNÇÃO PARA ABRIR O MODAL

function abrirModalNovaComanda() {

    modalComanda.classList.add("ativo");

    nomeCliente.focus();

}

// BOTÕES PARA ABRIR O MODAL

btnNovaComanda.addEventListener("click", abrirModalNovaComanda);

btnNovaComandaPagina.addEventListener("click", abrirModalNovaComanda);


// FECHAR MODAL

function fecharJanela() {

    modalComanda.classList.remove("ativo");

    formComanda.reset();

}

fecharModal.addEventListener("click", fecharJanela);

cancelarModal.addEventListener("click", fecharJanela);