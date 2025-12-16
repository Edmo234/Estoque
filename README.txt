================================================================================
                    APLICAÇÃO DE CONTROLE DE PRODUTOS
                         Documentação Completa
================================================================================

📱 DESCRIÇÃO DO PROJETO
--------------------------------------------------------------------------------
Aplicação web mobile-first para controle e gerenciamento de produtos e listas
de compras/inventário. Desenvolvida para funcionar offline usando localStorage,
permitindo criar, editar e gerenciar listas de produtos organizadas por categorias
personalizáveis.

================================================================================
📁 ESTRUTURA DE ARQUIVOS
================================================================================

Arquivos principais:
- index.html  : Estrutura HTML da aplicação
- styles.css  : Estilos e design responsivo mobile-first
- app.js      : Lógica JavaScript completa da aplicação

Dependências externas:
- jsPDF (CDN): Biblioteca para geração de PDFs
  URL: https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js

================================================================================
🛠️ TECNOLOGIAS UTILIZADAS
================================================================================

- HTML5: Estrutura semântica
- CSS3: Design responsivo com variáveis CSS, flexbox e grid
- JavaScript (Vanilla): Lógica da aplicação sem frameworks
- localStorage: Armazenamento local de dados (sem backend)
- jsPDF: Geração de documentos PDF

================================================================================
✨ FUNCIONALIDADES PRINCIPAIS
================================================================================

1. GERENCIAMENTO DE CATEGORIAS
   - Criar novas categorias personalizadas
   - Categorias padrão: Salão, Cozinha, Bar, Kids
   - Remover categorias (exceto se for a única existente)
   - Categorias são salvas automaticamente no localStorage

2. GERENCIAMENTO DE PRODUTOS
   - Cadastrar produtos manualmente
   - Associar produtos a categorias
   - Visualizar catálogo completo por categoria
   - Remover produtos do catálogo
   - Produtos organizados por setor/categoria

3. GERENCIAMENTO DE LISTAS
   - Criar novas listas com nome e data obrigatórios
   - Editar listas existentes
   - Excluir listas
   - Visualizar todas as listas salvas
   - Buscar listas e produtos

4. EDIÇÃO DE ITENS NAS LISTAS
   - Adicionar itens à lista com:
     * Nome do produto (digitação livre ou seleção do catálogo)
     * Quantidade (permite zero)
     * Unidade de medida (Unidade, Litro, Kilos, Caixa, Pacote, Fardo, Gramas)
   - Editar itens existentes (produto, quantidade, unidade)
   - Excluir itens da lista
   - Interface intuitiva com ícones SVG

5. GERAÇÃO DE PDF
   - Exportar listas para PDF
   - PDF inclui nome da lista, categoria, data e todos os itens

6. INTERFACE E NAVEGAÇÃO
   - Design mobile-first responsivo
   - Navegação por abas (Listas e Configurações)
   - Barra superior com título e botões de ação
   - Busca integrada
   - Modais/floating sheets para edição

================================================================================
📋 ESTRUTURA DE DADOS
================================================================================

CATÁLOGO (localStorage: 'cp_catalog_v1')
-----------------------------------------
Estrutura: Objeto JavaScript onde cada chave é uma categoria
Exemplo:
{
  "salao": ["ÁLCOOL", "AGUA SANITARIA", "CAIXA PIZZA P", ...],
  "cozinha": ["AÇÚCAR", "AJINOMOTO", "ALFACE", ...],
  "bar": ["Água Crystal 500ml", "Água tônica", ...],
  "kids": [],
  "categoria_personalizada": ["Produto 1", "Produto 2"]
}

LISTAS (localStorage: 'cp_lists_v1')
-------------------------------------
Estrutura: Array de objetos
Exemplo:
[
  {
    id: "L_1234567890",
    name: "Lista de Compras",
    date: "2024-01-15",
    sector: "salao",
    items: [
      {
        product: "ÁLCOOL",
        qty: 2,
        unit: "litro",
        stock: "—"
      }
    ],
    created: "2024-01-15T10:30:00.000Z",
    updated: "2024-01-15T11:00:00.000Z"
  }
]

================================================================================
🎯 COMO USAR
================================================================================

INSTALAÇÃO
----------
1. Copie os três arquivos (index.html, styles.css, app.js) para um diretório
2. Abra o index.html em um navegador moderno
3. Ou copie para o diretório www/ de um projeto Cordova/PhoneGap

PRIMEIRO USO
------------
1. A aplicação inicia na tela de Listas
2. As categorias padrão (Salão, Cozinha, Bar, Kids) já estão disponíveis
3. O catálogo padrão já contém alguns produtos de exemplo

CRIAR UMA CATEGORIA
-------------------
1. Vá para a aba "Config"
2. Na seção "Nova categoria", digite o nome da categoria
3. Clique em "Criar categoria"
4. A categoria será criada e aparecerá em todos os selects

CADASTRAR UM PRODUTO
--------------------
1. Vá para a aba "Config"
2. Na seção "Cadastrar Produto":
   - Digite o nome do produto
   - Selecione a categoria
   - (Opcional) Informe o estoque
3. Clique em "Adicionar"
4. O produto será adicionado ao catálogo da categoria selecionada

CRIAR UMA LISTA
---------------
1. Na aba "Listas", clique no botão "+" (FAB) no canto superior direito
2. Preencha:
   - Nome da lista (obrigatório)
   - Data (obrigatório)
   - Categoria/Setor
3. Adicione itens:
   - Selecione ou digite o nome do produto
   - Informe a quantidade (pode ser zero)
   - Selecione a unidade de medida
   - Clique em "Adicionar"
4. Clique em "Salvar lista"

EDITAR UMA LISTA
----------------
1. Na aba "Listas", encontre a lista desejada
2. Clique no ícone de lápis (editar) ou no botão "Abrir"
3. Faça as alterações necessárias
4. Para editar um item:
   - Clique no ícone de lápis ao lado do item
   - Altere produto, quantidade ou unidade
   - Clique em "Salvar" ou "Cancelar"
5. Clique em "Salvar lista" para confirmar

EXCLUIR UMA LISTA
-----------------
1. Na aba "Listas", encontre a lista desejada
2. Clique no botão "Excluir"
3. Confirme a exclusão

GERAR PDF DE UMA LISTA
-----------------------
1. Na aba "Listas", encontre a lista desejada
2. Clique no botão "PDF"
3. O arquivo PDF será baixado automaticamente

BUSCAR
------
1. Use o campo de busca na barra superior
2. A busca funciona em:
   - Nome das listas
   - Produtos dentro das listas
3. Os resultados são filtrados em tempo real

================================================================================
🎨 INTERFACE E DESIGN
================================================================================

LAYOUT
------
- Design mobile-first responsivo
- Cores principais: Laranja/Vermelho (#ff6b3d) como accent
- Fundo suave (#fff7f5)
- Cards com sombras suaves e bordas arredondadas
- Tipografia: Inter, system-ui, Segoe UI, Roboto

NAVEGAÇÃO
---------
- Barra superior (topbar): Título, busca e botão de nova lista
- Navegação inferior (bottom-nav): Abas Listas e Config
- Modais flutuantes (sheets) para edição

ÍCONES
------
- SVG inline para melhor performance
- Ícones de edição (lápis) e exclusão (lixeira)
- Ícones de navegação e ações

================================================================================
⚙️ DETALHES TÉCNICOS
================================================================================

ARMAZENAMENTO
-------------
- localStorage para persistência de dados
- Chaves: 'cp_catalog_v1' e 'cp_lists_v1'
- Dados persistem entre sessões do navegador
- Sem necessidade de servidor ou backend

VALIDAÇÕES
----------
- Nome da lista: obrigatório
- Data da lista: obrigatória
- Nome do produto: obrigatório ao cadastrar
- Quantidade: permite zero (0)
- Categoria: deve ser selecionada

FUNCIONALIDADES DE EDIÇÃO
-------------------------
- Edição inline de itens nas listas
- Campos de texto para digitação livre de produtos
- Select com produtos do catálogo como sugestão
- Suporte a Enter para salvar rapidamente
- Cancelamento restaura valores originais

CONVERSÃO DE CATEGORIAS
------------------------
- Nomes de categorias são convertidos para formato de chave:
  * Minúsculas
  * Sem acentos
  * Espaços substituídos por underscore
  * Exemplo: "Bebidas Geladas" → "bebidas_geladas"

================================================================================
🔧 PERSONALIZAÇÃO
================================================================================

ADICIONAR PRODUTOS PADRÃO
--------------------------
Edite o objeto DEFAULT_CATALOG em app.js:
const DEFAULT_CATALOG = {
  salao: ["Produto 1", "Produto 2", ...],
  cozinha: ["Produto 3", ...],
  ...
};

ALTERAR CORES
-------------
Edite as variáveis CSS em styles.css:
:root {
  --accent: #ff6b3d;        /* Cor principal */
  --accent-700: #e5552d;    /* Cor principal escura */
  --bg: #fff7f5;            /* Cor de fundo */
  --muted: #6b6b6b;         /* Cor de texto secundário */
}

USAR OFFLINE (jsPDF)
--------------------
1. Baixe o jsPDF de: https://github.com/parallax/jsPDF
2. Coloque o arquivo na pasta do projeto
3. Altere a referência no index.html de CDN para local:
   <script src="js/jspdf.umd.min.js"></script>

================================================================================
📝 NOTAS IMPORTANTES
================================================================================

- A aplicação funciona completamente offline após o primeiro carregamento
- Dados são salvos apenas no navegador (localStorage)
- Limpar dados do navegador apagará todas as listas e produtos
- Recomenda-se fazer backup periódico (exportar listas para PDF)
- Compatível com navegadores modernos (Chrome, Firefox, Safari, Edge)
- Otimizado para dispositivos móveis, mas funciona em desktop

================================================================================
🚀 MELHORIAS FUTURAS SUGERIDAS
================================================================================

- Exportar/Importar dados em JSON
- Sincronização com servidor/cloud
- Compartilhamento de listas
- Histórico de alterações
- Estatísticas e relatórios
- Múltiplos usuários/perfis
- Notificações e lembretes
- Modo escuro
- Temas personalizáveis

================================================================================
📄 LICENÇA E CRÉDITOS
================================================================================

Desenvolvido como aplicação web standalone.
Bibliotecas utilizadas:
- jsPDF: https://github.com/parallax/jsPDF (Licença MIT)

================================================================================
                        Fim da Documentação
================================================================================
