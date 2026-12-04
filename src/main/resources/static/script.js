
const API_ITENS = "/api/itens";
const API_CATEGORIAS = "/api/categorias";

// ELEMENTOS DA TELA

const formCategoria = document.getElementById("formCategoria");
const formItem = document.getElementById("formItem");

const listaItens = document.getElementById("listaItens");
const campoCategoria = document.getElementById("categoria");

const mensagemCategoria = document.getElementById("mensagemCategoria");
const mensagemItem = document.getElementById("mensagemItem");

// DADOS CARREGADOS DA API

let categorias = [];
let itens = [];

// REQUISIÇÕES HTTP

async function requisicao(url, opcoes = {}) {

    const resposta = await fetch(url, {
        ...opcoes,
        headers: {
            "Content-Type": "application/json",
            ...(opcoes.headers || {})
        }
    });

    const texto = await resposta.text();

    if (!resposta.ok) {
        let mensagem = texto;

        try {
            const dados = JSON.parse(texto);
            mensagem = dados.message || dados.error || texto;
        } catch {
            // Mantém a mensagem original se não for JSON.
        }

        throw new Error(mensagem || `Erro HTTP ${resposta.status}`);
    }

    if (!texto) {
        return null;
    }

    return JSON.parse(texto);
}

// MENSAGENS

function mostrarMensagem(elemento, texto, tipo = "") {

    elemento.textContent = texto;
    elemento.className = "mensagem " + tipo;
}

// CARREGAR CATEGORIAS

async function carregarCategorias() {

    try {

        categorias = await requisicao(API_CATEGORIAS);

        campoCategoria.innerHTML =
            '<option value="">Selecione uma categoria</option>';

        categorias.forEach(categoria => {

            const opcao = document.createElement("option");

            opcao.value = categoria.id;
            opcao.textContent = categoria.nome;

            campoCategoria.appendChild(opcao);

        });

        document.getElementById("totalCategorias").textContent =
            categorias.length;

    } catch (erro) {

        mostrarMensagem(
            mensagemItem,
            "Erro ao carregar categorias: " + erro.message,
            "erro"
        );

    }
}

// CADASTRAR CATEGORIA

formCategoria.addEventListener("submit", async function(evento) {

    evento.preventDefault();

    const categoria = {
        nome: document.getElementById("nomeCategoria").value.trim(),
        descricao: document.getElementById("descricaoCategoria").value.trim()
    };

    if (!categoria.nome) {
        mostrarMensagem(mensagemCategoria, "Informe o nome da categoria.", "erro");
        return;
    }

    try {

        await requisicao(API_CATEGORIAS, {
            method: "POST",
            body: JSON.stringify(categoria)
        });

        formCategoria.reset();

        mostrarMensagem(
            mensagemCategoria,
            "Categoria cadastrada com sucesso!",
            "sucesso"
        );

        await carregarCategorias();

    } catch (erro) {

        mostrarMensagem(
            mensagemCategoria,
            "Não foi possível cadastrar a categoria: " + erro.message,
            "erro"
        );

    }

});

// CADASTRAR OU ATUALIZAR ITEM

formItem.addEventListener("submit", async function(evento) {

    evento.preventDefault();

    const id = document.getElementById("itemId").value;

    const preco = Number(document.getElementById("preco").value);
    const nivel = Number(document.getElementById("nivelMinimo").value);

    const item = {
        nome: document.getElementById("nome").value.trim(),
        raridade: document.getElementById("raridade").value,
        preco: preco,
        nivelMinimo: nivel,
        categoria: {
            id: Number(campoCategoria.value)
        }
    };

    // VALIDAÇÕES DA INTERFACE

    if (!item.nome) {
        mostrarMensagem(mensagemItem, "Informe o nome do item.", "erro");
        return;
    }

    if (!item.raridade) {
        mostrarMensagem(mensagemItem, "Selecione a raridade.", "erro");
        return;
    }

    if (!Number.isFinite(preco) || preco < 0) {
        mostrarMensagem(mensagemItem, "O preço não pode ser negativo.", "erro");
        return;
    }

    if (!Number.isInteger(nivel) || nivel < 1) {
        mostrarMensagem(mensagemItem, "O nível mínimo deve ser pelo menos 1.", "erro");
        return;
    }

    if (!campoCategoria.value) {
        mostrarMensagem(mensagemItem, "Selecione uma categoria.", "erro");
        return;
    }

    try {

        const url = id ? `${API_ITENS}/${id}` : API_ITENS;

        const metodo = id ? "PUT" : "POST";

        await requisicao(url, {
            method: metodo,
            body: JSON.stringify(item)
        });

        mostrarMensagem(
            mensagemItem,
            id ? "Item atualizado com sucesso!" : "Item cadastrado com sucesso!",
            "sucesso"
        );

        limparFormulario();

        await carregarItens();

    } catch (erro) {

        mostrarMensagem(
            mensagemItem,
            "Erro ao salvar item: " + erro.message,
            "erro"
        );

    }

});

// LISTAR ITENS

async function carregarItens() {

    listaItens.innerHTML = `
        <tr>
            <td colspan="6" class="vazio">Carregando inventário...</td>
        </tr>
    `;

    try {

        itens = await requisicao(API_ITENS);

        listaItens.innerHTML = "";

        document.getElementById("totalItens").textContent =
            itens.length;

        const valorTotal = itens.reduce(
            (total, item) => total + Number(item.preco || 0),
            0
        );

        document.getElementById("valorInventario").textContent =
            valorTotal.toLocaleString("pt-BR", {
                style: "decimal",
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }) + " GP";

        if (itens.length === 0) {

            listaItens.innerHTML = `
                <tr>
                    <td colspan="6" class="vazio">
                        Nenhum item cadastrado no inventário.
                    </td>
                </tr>
            `;

            return;
        }

        itens.forEach(item => {

            const linha = document.createElement("tr");

            const nome = document.createElement("td");
            nome.className = "item-nome";
            nome.textContent = item.nome;

            const raridade = document.createElement("td");
            raridade.textContent = item.raridade;

            const preco = document.createElement("td");
            preco.textContent = Number(item.preco).toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }) + " GP";

            const nivel = document.createElement("td");
            nivel.textContent = item.nivelMinimo;

            const categoria = document.createElement("td");
            categoria.textContent =
                item.categoria?.nome || "Não informada";

            const acoes = document.createElement("td");

            const editar = document.createElement("button");
            editar.textContent = "Editar";
            editar.className = "botao botao-editar";

            editar.addEventListener("click", function() {
                prepararEdicao(item);
            });

            const excluir = document.createElement("button");
            excluir.textContent = "Excluir";
            excluir.className = "botao botao-excluir";

            excluir.addEventListener("click", function() {
                excluirItem(item.id);
            });

            acoes.appendChild(editar);
            acoes.appendChild(excluir);

            linha.appendChild(nome);
            linha.appendChild(raridade);
            linha.appendChild(preco);
            linha.appendChild(nivel);
            linha.appendChild(categoria);
            linha.appendChild(acoes);

            listaItens.appendChild(linha);

        });

    } catch (erro) {

        listaItens.innerHTML = `
            <tr>
                <td colspan="6" class="vazio">
                    Erro ao carregar os itens: ${erro.message}
                </td>
            </tr>
        `;

    }

}

// PREPARAR EDIÇÃO

function prepararEdicao(item) {

    document.getElementById("itemId").value = item.id;

    document.getElementById("nome").value = item.nome;
    document.getElementById("raridade").value = item.raridade;
    document.getElementById("preco").value = item.preco;
    document.getElementById("nivelMinimo").value = item.nivelMinimo;

    campoCategoria.value = item.categoria?.id || "";

    document.getElementById("tituloFormulario").textContent =
        "Editar item";

    document.getElementById("botaoSalvar").textContent =
        "Atualizar item";

    document.getElementById("cancelarEdicao").hidden = false;

    mostrarMensagem(
        mensagemItem,
        "Editando: " + item.nome,
        "sucesso"
    );

    formItem.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}

// EXCLUIR ITEM

async function excluirItem(id) {

    const confirmar = confirm(
        "Tem certeza que deseja excluir este item?"
    );

    if (!confirmar) {
        return;
    }

    try {

        await requisicao(`${API_ITENS}/${id}`, {
            method: "DELETE"
        });

        mostrarMensagem(
            mensagemItem,
            "Item excluído com sucesso!",
            "sucesso"
        );

        await carregarItens();

    } catch (erro) {

        mostrarMensagem(
            mensagemItem,
            "Erro ao excluir item: " + erro.message,
            "erro"
        );

    }

}

// LIMPAR FORMULÁRIO

function limparFormulario() {

    formItem.reset();

    document.getElementById("itemId").value = "";

    document.getElementById("tituloFormulario").textContent =
        "Cadastrar novo item";

    document.getElementById("botaoSalvar").textContent =
        "Salvar item";

    document.getElementById("cancelarEdicao").hidden = true;

}

// CANCELAR EDIÇÃO

document.getElementById("cancelarEdicao").addEventListener(
    "click",
    function() {

        limparFormulario();

        mostrarMensagem(
            mensagemItem,
            "Edição cancelada.",
            ""
        );

    }
);

// ATUALIZAR LISTA

document.getElementById("atualizarLista").addEventListener(
    "click",
    async function() {

        await carregarCategorias();
        await carregarItens();

    }
);

// INICIAR SISTEMA

async function iniciarSistema() {

    await carregarCategorias();
    await carregarItens();

}

iniciarSistema();
