# RPG Itens — Sistema de Inventário de RPG

## Sobre o projeto

O RPG Itens é um sistema de gerenciamento de inventário de RPG desenvolvido como Trabalho Prático 2.

O sistema permite cadastrar, consultar, atualizar e excluir itens de RPG, organizando-os por categorias.

A aplicação utiliza uma API REST desenvolvida em Java com Spring Boot, banco de dados H2 e uma interface gráfica desenvolvida com HTML, CSS e JavaScript.

## Tecnologias utilizadas

- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- Spring Validation
- Maven
- H2 Database
- HTML5
- CSS3
- JavaScript
- Fetch API
- Postman

## Estrutura do banco de dados

O sistema possui duas entidades relacionadas:

### Categoria

Armazena as categorias dos itens.

Campos:
- id
- nome
- descricao

Exemplos: Armas, Armaduras, Poções e Acessórios.

### Item

Armazena os itens do inventário.

Campos:
- id
- nome
- raridade
- preco
- nivelMinimo
- categoria_id

### Relacionamento

Uma categoria pode possuir vários itens, enquanto cada item pertence a uma única categoria.

O relacionamento é implementado com `@OneToMany` e `@ManyToOne`, utilizando uma chave estrangeira no banco de dados.

## Funcionalidades

- Cadastro de categorias.
- Listagem de categorias.
- Cadastro de itens.
- Listagem de itens.
- Consulta de item por ID.
- Atualização de itens.
- Exclusão de itens.
- Seleção de categoria no formulário.
- Validação dos campos obrigatórios.
- Exibição de mensagens de sucesso e erro.

## Rotas da API

### Itens

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/itens` | Lista todos os itens |
| GET | `/api/itens/{id}` | Busca um item pelo ID |
| POST | `/api/itens` | Cadastra um item |
| PUT | `/api/itens/{id}` | Atualiza um item |
| DELETE | `/api/itens/{id}` | Exclui um item |

### Categorias

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/categorias` | Lista as categorias |
| GET | `/api/categorias/{id}` | Busca uma categoria pelo ID |
| POST | `/api/categorias` | Cadastra uma categoria |

## Exemplos de JSON

### Cadastro de categoria

```json
{
  "nome": "Armas",
  "descricao": "Itens utilizados para combate"
}
```

### Cadastro de item

```json
{
  "nome": "Espada de Ferro",
  "raridade": "Comum",
  "preco": 50.0,
  "nivelMinimo": 1,
  "categoria": {
    "id": 1
  }
}
```

## Como executar o projeto

### 1. Requisitos

- Java 17 ou superior.
- Visual Studio Code.
- Extensões Java e Spring Boot no VS Code.

### 2. Abrir o projeto

Abra a pasta principal do projeto no VS Code, onde está localizado o arquivo `pom.xml`.

### 3. Executar a aplicação

No terminal do VS Code, execute:

```powershell
.\mvnw.cmd spring-boot:run
```

### 4. Acessar a interface gráfica

Abra o navegador e acesse: 

```text
http://localhost:8080
```

### 5. Acessar o banco H2

Endereço:

```text
http://localhost:8080/h2-console
```

Configuração:

- JDBC URL: `jdbc:h2:mem:rpgdb`
- User Name: `sa`
- Password: deixar vazio.

## Testes da API

As rotas podem ser testadas utilizando o Postman, verificando as operações de cadastro, consulta, atualização e exclusão.

## Autor

Projeto acadêmico desenvolvido para o Trabalho Prático 2 — API REST Relacional e Interface Gráfica.
