// CRIAR NOVA COMANDA

formComanda.addEventListener("submit", (evento) => {

    // Impede o recarregamento da página
    evento.preventDefault();

    // Captura o nome digitado
    const cliente = nomeCliente.value.trim();

    // Verifica se o campo está preenchido
    if (!cliente) {
        alert("Informe o nome do cliente!");
        return;
    }

    // Gera o próximo número de comanda
    const proximoNumero = comandas.length > 0
        ? Math.max(...comandas.map(comanda => comanda.numero)) + 1
        : 1;

    // Captura o horário atual
    const horario = new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    });

    // Cria o objeto da nova comanda
    const novaComanda = {
        numero: proximoNumero,
        cliente: cliente,
        horario: horario,
        valor: 0,
        status: "aberta",

        // Informações financeiras
        pagamentos: [],
        valorPago: 0,
        saldoPendente: 0,
        statusPagamento: "pendente"
    };

    // Adiciona ao array
    comandas.push(novaComanda);

    // Salva as comandas no navegador
    salvarDados("arena_comandas", comandas);

    // Atualiza a tabela e os indicadores
    renderizarComandas();

    // Fecha o modal
    fecharJanela();

    // Confirma a criação
    alert("Comanda criada com sucesso!");

});