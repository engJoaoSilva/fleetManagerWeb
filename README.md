# FleetManager Web

Versão web do FleetManager, aplicativo de gerenciamento de frotas desenvolvido para a disciplina de **Programação para Dispositivos Móveis**.

Construída com **React + TypeScript + Vite**, com armazenamento local no navegador (localStorage).

## Funcionalidades

- Cadastro, edição e exclusão de veículos, com status (disponível, em uso, em manutenção)
- Busca por placa e filtro por status
- Cadastro de motoristas e vínculo com veículos ("Em uso por João")
- Registro de manutenções com valor e quilometragem, ordenação por data
- Registro de abastecimentos com cálculo do consumo médio (km/l)
- Dashboard com contadores, gastos totais e gráficos por mês e por veículo
- Alertas de veículos com muita quilometragem sem manutenção (limite: 10.000 km)
- Modo escuro (segue o sistema e guarda a preferência)
- Relatório da frota: copiar como texto ou exportar em PDF (impressão do navegador)
- Layout responsivo (funciona em celular e computador)

## Tecnologias

- [React 18](https://react.dev/) e [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) (bundler e servidor de desenvolvimento)
- [React Router](https://reactrouter.com/) (rotas, com HashRouter)
- localStorage (persistência local)
- Context API (tema claro/escuro) e CSS com variáveis

## Como executar

Pré-requisito: [Node.js](https://nodejs.org/) 18 ou superior.

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente http://localhost:5173).

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Estrutura

```
src/
├── main.tsx            # Ponto de entrada (Router + ThemeProvider)
├── App.tsx             # Definição das rotas
├── index.css           # Estilos e variáveis de tema
├── components/         # Layout (barra superior) e BarChart
├── pages/              # Dashboard, Vehicles, VehicleForm, Maintenance, Fuel, Drivers
├── storage/            # Acesso aos dados (localStorage)
├── theme/              # Contexto do tema claro/escuro
├── types/              # Tipos TypeScript
└── utils/              # Formatação, consumo, alertas, gastos e relatório
```

## Rotas

| Rota | Página |
|------|--------|
| `/` | Dashboard |
| `/vehicles` | Lista de veículos |
| `/vehicles/new` | Novo veículo |
| `/vehicles/:id/edit` | Editar veículo |
| `/vehicles/:id/maintenance` | Manutenções do veículo |
| `/vehicles/:id/fuel` | Abastecimentos do veículo |
| `/drivers` | Motoristas |

## Decisões técnicas

- **Camada de storage isolada:** as funções em `src/storage` são assíncronas e têm os mesmos nomes da versão mobile. Trocar o localStorage por uma API exige mexer só nesses arquivos.
- **HashRouter:** as rotas usam `#`, o que permite publicar em qualquer hospedagem estática sem configuração extra.
- **Lógica compartilhada com o app mobile:** `types` e `utils` são praticamente idênticos, só `storage`, telas e estilos foram adaptados para a web.
- **Gráfico sem biblioteca:** o `BarChart` é feito apenas com `div` e CSS.
- **PDF:** o relatório é aberto em uma nova aba e o navegador imprime ("Salvar como PDF").

## Limitações e melhorias futuras

- Dados ficam apenas no navegador (não sincronizam entre dispositivos)
- Backend com autenticação e banco na nuvem (ex.: Supabase)
- Fotos dos veículos, GPS e notificações de manutenção preventiva

## Autor

Seu Nome - Curso de Sistemas de Programação
