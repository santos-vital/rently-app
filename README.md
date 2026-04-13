# Rently — Frontend

Interface web do sistema de locação de veículos, desenvolvida com Angular 21 e Angular Material.

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) v18+
- [Yarn](https://classic.yarnpkg.com/) v1.22+
- [Angular CLI](https://angular.dev/tools/cli) v21

```bash
npm install -g @angular/cli
```

---

## Como rodar

> A API backend deve estar rodando em `http://localhost:8080` antes de iniciar o frontend.

```bash
# 1. Instalar dependências
yarn install

# 2. Iniciar o servidor de desenvolvimento
yarn start
```

Acesse em: [http://localhost:4200](http://localhost:4200)

---

## Perfis de acesso

| Funcionalidade | ADMIN | USER |
|---|:---:|:---:|
| Cadastrar / editar / excluir veículos | ✅ | — |
| Verificar disponibilidade de veículos | ✅ | ✅ |
| Cadastrar / excluir clientes | ✅ | — |
| Ver e editar próprio perfil | ✅ | ✅ |
| Ver todos os aluguéis | ✅ | — |
| Registrar e cancelar aluguel | ✅ | ✅ |
