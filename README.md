# 📝 Simulado Interativo

Uma aplicação web moderna para geração, execução e cadastro de simulados a partir de bancos de questões em formato **JSON**.
<img width="924" height="698" alt="image" src="https://github.com/user-attachments/assets/6fbabe83-8e62-435b-982a-7285f625a4f1" />


---

## 🚀 Funcionalidades Principais

<img width="618" height="453" alt="image" src="https://github.com/user-attachments/assets/607b0857-7756-4e40-b896-a64b0fcbed7e" />

### 1. 📂 Conexão e Troca de Arquivos JSON
- **Conectar Arquivo Local**: Permite abrir qualquer arquivo `.json` do seu computador.
- **Compatibilidade Universal**: Funciona em todos os navegadores (Chrome, Edge, Firefox, Safari, Opera e mobile), com suporte à escrita direta em disco (*File System Access API*) e fallback automático via seletor de arquivos.
- **Carregar Banco Padrão**: Carrega rapidamente o arquivo de exemplo do projeto com 1 clique.

<img width="1062" height="718" alt="image" src="https://github.com/user-attachments/assets/30a7851e-f95a-46e9-96b7-ff83f3999a5d" />

### 2. 🎯 Simulado Inteligente (10 Questões)
- **Sorteio Aleatório**: Seleciona aleatoriamente 10 questões entre as disponíveis no banco.
- **Controle de Repetições (Máx. 3 Usos)**: Cada questão só é sorteada no máximo 3 vezes para incentivar o estudo de todo o conteúdo.
- **Feedback Imediato**: Ao selecionar uma opção, o sistema indica instantaneamente se está correta ou incorreta e exibe a explicação da resposta.
- **Barra de Progresso**: Acompanhamento visual do progresso do simulado em tempo real.

<img width="678" height="638" alt="image" src="https://github.com/user-attachments/assets/bc71e016-a278-4903-934d-3608e19fd5db" />

### 3. 📊 Relatório de Resultados e Gabarito
- **Gráfico de Desempenho**: Gráfico circular estilizado com a porcentagem e pontuação final.
- **Revisão Detalhada**: Lista todas as questões com as alternativas assinaladas, a resposta correta e a explicação completa.
- **Reset do Histórico**: Permite zerar a contagem de usos do arquivo atual a qualquer momento para refazer todas as questões.

---

## 🛠️ Como Executar o Projeto

1. Clone ou baixe este repositório no seu computador.
2. Navegue até a pasta do projeto e abra o arquivo **`index.html`** diretamente no seu navegador de preferência (dando um duplo clique nele ou arrastando-o para uma janela aberta do navegador).
3. Na tela inicial:
   - Clique em **"Conectar Arquivo Local (.json)"** (ou **"Carregar Banco Padrão"**) para selecionar suas questões.
   - Clique em **"Iniciar Simulado"** e bons estudos!

### 🔒 Pasta `private/` (Arquivos Pessoais)
O projeto conta com a pasta **`private/`** configurada no `.gitignore`. Você pode criar essa pasta na raiz do projeto e salvar seus próprios bancos de questões (`.json`) dentro dela sem que esses arquivos sejam enviados ao GitHub/repositório Git.

---

## 📖 Passo a Passo: Como Cadastrar Novas Questões

Para cadastrar novas questões, siga o guia abaixo:

### Passo 1: Conectar um arquivo
1. Na **Tela Inicial**, clique no botão **"Conectar Arquivo Local (.json)"** ou **"Carregar Banco Padrão"**.
2. Assim que o arquivo for conectado, o botão **"+ Cadastrar Questão"** será habilitado. Clique nele para entrar na tela de cadastro.

---

### Método 1: Cadastro Manual (Via Formulário)

Ideal para cadastrar uma questão por vez de forma guiada:

1. Selecione a aba **"Via Formulário"**.
2. **Enunciado da Questão**: Digite o texto ou a pergunta da questão.
3. **Alternativas (1 a 4)**: Preencha o texto das 4 opções de resposta.
4. **Alternativa Correta**: Selecione no menu qual das alternativas (1, 2, 3 ou 4) é o gabarito oficial.
5. **Explicação**: Escreva a justificativa/comentário que será exibido ao usuário após responder.
6. Clique em **"Salvar no Arquivo Local"**.

---

### Método 2: Cadastro Rápido / Em Lote (Via JSON ou com IA)

Ideal para cadastrar várias questões de uma só vez ou importar questões geradas por Inteligência Artificial (ChatGPT, Gemini, Claude):

1. Selecione a aba **"Colar JSON"**.
2. *(Opcional)* Abra a caixa **"💡 Dica: Prompt para IA"** e copie o modelo de prompt fornecido.
3. Cole no seu assistente de IA junto com uma foto, PDF ou texto da sua prova para gerar o JSON formatado.
4. Cole o JSON (objeto único ou array com várias questões) na caixa de texto.
5. Clique em **"Salvar a partir do JSON"**.

> **Nota sobre o salvamento:**
> - Em navegadores compatíveis (Chrome, Edge), as questões são gravadas diretamente no arquivo local do seu computador.
> - Em outros navegadores, o sistema adiciona as questões à memória e baixa automaticamente o arquivo `.json` atualizado para sua pasta de Downloads.

---

## 📋 Estrutura do Banco de Questões (JSON)

Ao criar ou editar o arquivo `.json` manualmente, use o seguinte padrão:

```json
[
  {
    "id": 1,
    "statement": "Qual é a unidade de força no Sistema Internacional (SI)?",
    "alternatives": [
      "Joule",
      "Newton",
      "Watt",
      "Pascal"
    ],
    "correctAnswerIndex": 1,
    "explanation": "No Sistema Internacional, a força é medida em Newtons (N)."
  }
]
```

### Detalhes dos Campos:
- `id` *(numérico, opcional no cadastro)*: Gerado automaticamente pelo sistema se não for informado.
- `statement` *(string)*: Enunciado ou texto da questão.
- `alternatives` *(array de strings)*: Lista de alternativas (mínimo de 2 opções).
- `correctAnswerIndex` *(número)*: Índice da alternativa correta no array (`0` para Alternativa 1, `1` para Alternativa 2, etc.).
- `explanation` *(string)*: Explicação ou resolução comentada da questão.
