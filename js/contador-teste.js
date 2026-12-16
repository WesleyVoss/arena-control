// DATA FINAL DO PERÍODO DE TESTE
// O teste termina ao final do dia 21/12/2026.
const dataFimTeste = new Date(2026, 11, 22, 0, 0, 0);

function atualizarContadorTeste() {
    const contador = document.getElementById("contadorRegressivo");

    if (!contador) return;

    const agora = new Date();
    const diferenca = dataFimTeste - agora;

    if (diferenca <= 0) {
        contador.textContent = "Teste encerrado!";
        return;
    }

    const dias = Math.floor(diferenca / (1000 * 60 * 60 * 24));
    const horas = Math.floor(
        (diferenca / (1000 * 60 * 60)) % 24
    );
    const minutos = Math.floor(
        (diferenca / (1000 * 60)) % 60
    );
    const segundos = Math.floor(
        (diferenca / 1000) % 60
    );

    contador.textContent =
        `${dias}d ${String(horas).padStart(2, "0")}h ` +
        `${String(minutos).padStart(2, "0")}m ` +
        `${String(segundos).padStart(2, "0")}s`;
}

// Atualiza imediatamente e depois a cada segundo
atualizarContadorTeste();
setInterval(atualizarContadorTeste, 1000);