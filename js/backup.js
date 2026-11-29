
// ==========================================
// SISTEMA DE BACKUP
// ==========================================

// EXPORTAR BACKUP

function exportarBackup() {

    // Verifica se os dados estão disponíveis
    if (!Array.isArray(comandas) || !Array.isArray(produtos)) {
        alert("Não foi possível acessar os dados do sistema!");
        return;
    }

    // Organiza os dados do backup
    const backup = {
        versao: 1,
        dataBackup: new Date().toISOString(),
        comandas: comandas,
        produtos: produtos
    };

    // Converte os dados para JSON
    const conteudo = JSON.stringify(backup, null, 4);

    // Cria o arquivo para download
    const arquivo = new Blob(
        [conteudo],
        { type: "application/json" }
    );

    // Gera o endereço temporário
    const endereco = URL.createObjectURL(arquivo);

    // Cria o link de download
    const link = document.createElement("a");

    link.href = endereco;
    link.download = `backup-arena-control-${new Date().toLocaleDateString("pt-BR").replaceAll("/", "-")}.json`;

    // Inicia o download
    link.click();

    // Libera o endereço temporário
    URL.revokeObjectURL(endereco);

    alert("Backup exportado com sucesso!");
}


// ==========================================
// EVENTO DO BOTÃO EXPORTAR BACKUP
// ==========================================

const btnExportarBackup = document.getElementById("btnExportarBackup");

btnExportarBackup.addEventListener("click", () => {
    exportarBackup();
});

// ==========================================
// EVENTO DO BOTÃO IMPORTAR BACKUP
// ==========================================

const btnImportarBackup = document.getElementById("btnImportarBackup");
const arquivoBackup = document.getElementById("arquivoBackup");

btnImportarBackup.addEventListener("click", () => {

    // Limpa a seleção anterior
    arquivoBackup.value = "";

    // Abre a janela para selecionar o arquivo
    arquivoBackup.click();

});

// ==========================================
// LER ARQUIVO DE BACKUP
// ==========================================

arquivoBackup.addEventListener("change", (evento) => {

    // Recupera o arquivo selecionado
    const arquivo = evento.target.files[0];

    // Verifica se algum arquivo foi selecionado
    if (!arquivo) return;

    // Cria um leitor de arquivos
    const leitor = new FileReader();

    // Trata possíveis erros durante a leitura do arquivo
    leitor.onerror = () => {

        console.error("Erro ao ler o arquivo de backup!");

        alert("Não foi possível ler o arquivo selecionado. Tente novamente.");

    };

    // Executa quando terminar a leitura
    leitor.onload = (eventoLeitura) => {

        try {


            // Converte o conteúdo JSON em objeto JavaScript
            const backup = JSON.parse(eventoLeitura.target.result);

            // Verifica a estrutura do backup
            const backupValido =
                backup &&
                backup.versao === 1 &&
                Array.isArray(backup.comandas) &&
                Array.isArray(backup.produtos) &&

                // Valida as comandas
                backup.comandas.every(comanda =>
                    comanda &&
                    Number.isInteger(comanda.numero) &&
                    comanda.numero > 0 &&
                    typeof comanda.cliente === "string" &&
                    comanda.cliente.trim() !== "" &&
                    Number.isFinite(comanda.valor) &&
                    comanda.valor >= 0 &&
                    Number.isFinite(comanda.valorPago) &&
                    comanda.valorPago >= 0 &&
                    Number.isFinite(comanda.saldoPendente) &&
                    comanda.saldoPendente >= 0 &&
                    ["pago", "parcial", "pendente"].includes(comanda.statusPagamento) &&
                    ["aberta", "fechada", "cancelada"].includes(comanda.status) &&
                    (!("itens" in comanda) || (
                        Array.isArray(comanda.itens) &&
                        comanda.itens.every(item =>
                            item &&
                            Number.isInteger(item.produtoId) &&
                            item.produtoId > 0 &&
                            typeof item.nome === "string" &&
                            item.nome.trim() !== "" &&
                            Number.isFinite(item.preco) &&
                            item.preco >= 0 &&
                            Number.isInteger(item.quantidade) &&
                            item.quantidade > 0
                        )
                    )) &&
                    (!("pagamentos" in comanda) || (
                        Array.isArray(comanda.pagamentos) &&
                        comanda.pagamentos.every(pagamento =>
                            pagamento &&
                            typeof pagamento.forma === "string" &&
                            pagamento.forma.trim() !== "" &&
                            Number.isFinite(pagamento.valor) &&
                            pagamento.valor > 0 &&
                            typeof pagamento.data === "string" &&
                            pagamento.data.trim() !== ""
                        )
                    ))
                ) &&

                // Valida os produtos
                backup.produtos.every(produto =>
                    produto &&
                    Number.isInteger(produto.id) &&
                    produto.id > 0 &&
                    typeof produto.nome === "string" &&
                    produto.nome.trim() !== "" &&
                    Number.isFinite(produto.preco) &&
                    produto.preco >= 0 &&
                    typeof produto.ativo === "boolean"
                );

            // Impede a leitura de um backup inválido
            if (!backupValido) {
                alert("O arquivo não possui uma estrutura de backup válida do Arena Control!");
                return;
            }


            // Solicita confirmação antes de restaurar
            const confirmar = confirm(
                "Deseja realmente restaurar este backup? Os dados atuais serão substituídos."
            );

            if (!confirmar) return;

            // Guarda os dados atuais para permitir recuperação
            // caso ocorra algum erro durante a gravação
            const comandasAntigas = localStorage.getItem("arena_comandas");
            const produtosAntigos = localStorage.getItem("arena_produtos");

            try {

                // Salva os dados do backup no navegador
                localStorage.setItem(
                    "arena_comandas",
                    JSON.stringify(backup.comandas)
                );

                localStorage.setItem(
                    "arena_produtos",
                    JSON.stringify(backup.produtos)
                );

            } catch (erro) {

                console.error("Erro ao restaurar backup:", erro);

                // Recupera os dados anteriores
                if (comandasAntigas === null) {
                    localStorage.removeItem("arena_comandas");
                } else {
                    localStorage.setItem("arena_comandas", comandasAntigas);
                }

                if (produtosAntigos === null) {
                    localStorage.removeItem("arena_produtos");
                } else {
                    localStorage.setItem("arena_produtos", produtosAntigos);
                }

                alert("Não foi possível restaurar o backup. Os dados anteriores foram preservados.");
                return;

            }

            // Atualiza os arrays utilizados pelo sistema
            comandas.splice(0, comandas.length, ...backup.comandas);
            produtos.splice(0, produtos.length, ...backup.produtos);

            // Atualiza as telas
            renderizarComandas();
            renderizarProdutos();
            atualizarSelectProdutos();

            alert("Backup restaurado com sucesso!");

            console.log("Backup carregado:", backup);

        } catch (erro) {

            console.error("Erro ao ler backup:", erro);

            alert("O arquivo selecionado não é um backup JSON válido!");

        }

    };

    // Lê o arquivo como texto
    leitor.readAsText(arquivo);

});
