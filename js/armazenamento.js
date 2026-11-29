// ==========================================
// SISTEMA DE ARMAZENAMENTO
// ==========================================

// RECUPERAR DADOS
function carregarDados(chave, dadosIniciais) {

    try {

        const dadosSalvos = localStorage.getItem(chave);

        if (dadosSalvos) {
            return JSON.parse(dadosSalvos);
        }

        return dadosIniciais;

    } catch (erro) {

        console.error("Erro ao recuperar dados:", erro);

        return dadosIniciais;

    }

}


// SALVAR DADOS
function salvarDados(chave, dados) {

    try {

        localStorage.setItem(chave, JSON.stringify(dados));

    } catch (erro) {

        console.error("Erro ao salvar dados:", erro);

        alert("Não foi possível salvar os dados. Verifique o armazenamento do navegador.");

    }

}