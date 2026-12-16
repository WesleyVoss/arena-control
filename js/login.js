
// ELEMENTOS DA TELA DE LOGIN
const formLogin = document.getElementById("formLogin");
const campoUsuario = document.getElementById("usuario");
const campoSenha = document.getElementById("senha");
const mensagemErro = document.getElementById("mensagemErro");
const mostrarSenha = document.getElementById("mostrarSenha");

// CREDENCIAIS DE ACESSO
const usuarioCorreto = "wesley.vr";
const senhaCorreta = "40028922";

// LÓGICA DA TELA DE LOGIN
if (formLogin) {

    // Verifica se já existe uma sessão ativa
    if (sessionStorage.getItem("quadraManagerAutenticado") === "true") {
        window.location.replace("index.html");
    }

    // VALIDAR LOGIN
    formLogin.addEventListener("submit", function (event) {
        event.preventDefault();

        const usuario = campoUsuario.value.trim();
        const senha = campoSenha.value;

        if (usuario === usuarioCorreto && senha === senhaCorreta) {

            sessionStorage.setItem("quadraManagerAutenticado", "true");

            window.location.href = "index.html";

        } else {
            mensagemErro.textContent = "Usuário ou senha incorretos!";
        }
    });

    // MOSTRAR OU OCULTAR SENHA
    mostrarSenha.addEventListener("click", function () {

        const senhaVisivel = campoSenha.type === "text";

        campoSenha.type = senhaVisivel ? "password" : "text";

        mostrarSenha.innerHTML = senhaVisivel
            ? '<i class="bi bi-eye"></i>'
            : '<i class="bi bi-eye-slash"></i>';

    });
}

// BOTÃO SAIR DO SISTEMA
const btnSair = document.getElementById("btnSair");

if (btnSair) {

    btnSair.addEventListener("click", function () {

        sessionStorage.removeItem("quadraManagerAutenticado");

        window.location.href = "login.html";

    });

}