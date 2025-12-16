Arquivos gerados:
- index.html
- styles.css
- app.js

Como usar:
1) Copie os três arquivos para o diretório www/ do seu projeto Cordova ou abra index.html no navegador (modo local).
2) O app usa localStorage para salvar as listas. Não há backend.
3) Para gerar PDF, o jsPDF é carregado via CDN. Se desejar empacotar offline, faça download do jspdf e ajuste a referência.
4) Funcionalidades implementadas:
   - Criar/Editar/Excluir listas (nome e data obrigatórios)
   - Três setores: Salão, Cozinha, Bar (cada setor carrega catálogo)
   - Adicionar itens com quantidade e unidade
   - Busca por produto entre listas
   - Visualizar todas as listas separadas
   - Exportar lista selecionada para PDF
   - Ícones simples inline (emoji) para ações
