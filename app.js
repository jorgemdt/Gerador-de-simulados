// --- CONSTANTES E ESTADO ---
const MAX_USAGES = 3;
const QUESTIONS_PER_SIMULATION = 10;
const USAGE_STORAGE_KEY = 'simulado_usage_counts'; // Guarda os usos { "nome_do_arquivo": { id: usos } }

let fileHandle = null; // O manipulador (handle) do arquivo físico
let currentFileName = null;
let currentDatabase = []; // Array em memória do arquivo atual
let usageCounts = {}; 

let currentSimulationQuestions = [];
let currentQuestionIndex = 0;
let userAnswers = [];

// --- ELEMENTOS DO DOM ---
const screens = {
  start: document.getElementById('start-screen'),
  register: document.getElementById('register-screen'),
  quiz: document.getElementById('quiz-screen'),
  results: document.getElementById('results-screen')
};

// Tela Inicial
const btnConnectFile = document.getElementById('btn-connect-file');
const btnLoadDefault = document.getElementById('btn-load-default');
const fileInputFallback = document.getElementById('file-input-fallback');
const currentDbNameLabelEl = document.getElementById('current-db-name-label');
const availableCountEl = document.getElementById('available-count');
const btnStart = document.getElementById('btn-start');
const btnResetGeneral = document.getElementById('btn-reset-general');
const btnGoRegister = document.getElementById('btn-go-register');

// Tela de Cadastro
const registerDbLabelEl = document.getElementById('register-db-label');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const btnBackHome = document.getElementById('btn-back-home');
const questionForm = document.getElementById('question-form');
const btnSaveJson = document.getElementById('btn-save-json');
const regJsonInput = document.getElementById('reg-json-input');

// Tela de Simulado
const currentQNumEl = document.getElementById('current-q-num');
const progressBarEl = document.getElementById('progress-bar');
const questionStatementEl = document.getElementById('question-statement');
const alternativesContainerEl = document.getElementById('alternatives-container');
const btnNext = document.getElementById('btn-next');

// Tela de Resultados
const scoreTextEl = document.getElementById('score-text');
const scoreMessageEl = document.getElementById('score-message');
const correctionListEl = document.getElementById('correction-list');
const scoreCircleEl = document.querySelector('.score-circle');
const btnNewSim = document.getElementById('btn-new-sim');
const btnResultsResetGeneral = document.getElementById('btn-results-reset-general');
const btnResultsHome = document.getElementById('btn-results-home');

// --- INICIALIZAÇÃO ---
function init() {
  const usages = localStorage.getItem(USAGE_STORAGE_KEY);
  usageCounts = usages ? JSON.parse(usages) : {};
  updateStartScreen();
  bindEvents();
}

function saveUsages() {
  localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(usageCounts));
}

function getAvailableQuestions() {
  if (!currentFileName || !currentDatabase) return [];
  const dbCounts = usageCounts[currentFileName] || {};
  return currentDatabase.filter(q => (dbCounts[q.id] || 0) < MAX_USAGES);
}

function generateNewId() {
  if (currentDatabase.length === 0) return 1;
  const maxId = Math.max(...currentDatabase.map(q => q.id || 0));
  return maxId + 1;
}

// --- FILE SYSTEM / IMPORTAÇÃO ---

function loadDatabaseFromText(contents, fileName, handle = null) {
  let parsed;
  try {
    if (!contents || !contents.trim()) {
      parsed = [];
    } else {
      parsed = JSON.parse(contents);
    }
  } catch (err) {
    alert("Erro ao processar o formato JSON: " + err.message);
    return;
  }

  if (!Array.isArray(parsed)) {
    alert("Erro: O arquivo não contém uma lista (array) de questões válido.");
    return;
  }

  fileHandle = handle;
  currentFileName = fileName;
  currentDatabase = parsed;

  alert(`Conectado com sucesso ao arquivo: ${currentFileName} (${currentDatabase.length} questões carregadas)`);
  updateStartScreen();
}

async function connectLocalFile() {
  // Verifica se o navegador suporta File System Access API nativa (Chrome, Edge, etc.)
  if (typeof window.showOpenFilePicker === 'function') {
    try {
      const [handle] = await window.showOpenFilePicker({
        types: [{
          description: 'JSON Files',
          accept: {'application/json': ['.json']},
        }],
        multiple: false
      });

      fileHandle = handle;
      const file = await fileHandle.getFile();
      const contents = await file.text();
      loadDatabaseFromText(contents, fileHandle.name, fileHandle);
    } catch (err) {
      if (err.name === 'AbortError') {
        return; // Usuário cancelou
      }
      console.warn("showOpenFilePicker falhou, utilizando seletor alternativo:", err);
      openFileFallback();
    }
  } else {
    // Fallback para navegadores sem suporte (Firefox, Safari, mobile, etc.)
    openFileFallback();
  }
}

function openFileFallback() {
  const input = fileInputFallback || document.getElementById('file-input-fallback');
  if (input) {
    input.click();
  }
}

async function loadDefaultDb() {
  try {
    const response = await fetch('./banco_de_questoes.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const contents = await response.text();
    loadDatabaseFromText(contents, 'banco_de_questoes.json', null);
  } catch (err) {
    alert("Não foi possível carregar o arquivo banco_de_questoes.json automaticamente: " + err.message + "\n\nPor favor, utilize o botão 'Conectar Arquivo Local' para selecionar o arquivo.");
  }
}

function downloadJsonFile(filename, data) {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || 'banco_de_questoes.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function writeToLocalFile() {
  if (fileHandle) {
    try {
      const options = { mode: 'readwrite' };
      if ((await fileHandle.queryPermission(options)) !== 'granted') {
        if ((await fileHandle.requestPermission(options)) !== 'granted') {
          throw new Error("Permissão de escrita negada pelo usuário.");
        }
      }

      const writable = await fileHandle.createWritable();
      const jsonString = JSON.stringify(currentDatabase, null, 2);
      await writable.write(jsonString);
      await writable.close();
      return true;
    } catch (err) {
      alert("Erro ao tentar salvar no disco: " + err.message);
      console.error(err);
      return false;
    }
  } else if (currentFileName && currentDatabase) {
    // Modo fallback: baixa o arquivo atualizado
    downloadJsonFile(currentFileName, currentDatabase);
    return true;
  } else {
    alert("Nenhum arquivo conectado!");
    return false;
  }
}

// --- TELAS ---
function switchScreen(screenName) {
  Object.values(screens).forEach(s => {
    s.classList.remove('active');
    s.classList.add('hidden');
  });
  screens[screenName].classList.add('active');
  screens[screenName].classList.remove('hidden');
}

function updateStartScreen() {
  if (!currentFileName || !currentDatabase) {
    currentDbNameLabelEl.textContent = "Nenhum arquivo conectado";
    currentDbNameLabelEl.style.color = "var(--danger-color)";
    btnConnectFile.textContent = "Conectar Arquivo Local (.json)";
    btnConnectFile.classList.add('btn-primary');
    btnConnectFile.classList.remove('btn-outline');
    
    availableCountEl.textContent = 0;
    btnStart.disabled = true;
    btnGoRegister.disabled = true;
    btnResetGeneral.disabled = true;
    return;
  }

  const directModeText = fileHandle ? '' : ' (Modo Padrão)';
  currentDbNameLabelEl.textContent = `Arquivo: ${currentFileName}${directModeText}`;
  currentDbNameLabelEl.style.color = "var(--success-color)";
  btnConnectFile.textContent = "Trocar Arquivo";
  btnConnectFile.classList.remove('btn-primary');
  btnConnectFile.classList.add('btn-outline');

  btnGoRegister.disabled = false;
  btnResetGeneral.disabled = false;

  const availableQuestions = getAvailableQuestions();
  availableCountEl.textContent = availableQuestions.length;

  if (availableQuestions.length < QUESTIONS_PER_SIMULATION) {
    btnStart.disabled = true;
    btnStart.textContent = `Insuficiente (Mín: ${QUESTIONS_PER_SIMULATION})`;
  } else {
    btnStart.disabled = false;
    btnStart.textContent = "Iniciar Simulado";
  }
}

// --- EVENTOS DE CADASTRO ---
async function registerQuestions(questionsArray) {
  if (!currentFileName || !currentDatabase) {
    alert("Nenhum arquivo conectado para cadastrar questões!");
    return;
  }
  
  const initialLength = currentDatabase.length;
  
  questionsArray.forEach(q => {
    q.id = generateNewId();
    currentDatabase.push(q);
  });
  
  // Tenta salvar
  const saved = await writeToLocalFile();
  
  if (saved) {
    if (fileHandle) {
      alert(`${questionsArray.length} questão(ões) cadastrada(s) e salva(s) diretamente no arquivo com sucesso!`);
    } else {
      alert(`${questionsArray.length} questão(ões) cadastrada(s) com sucesso! Foi gerado o download do arquivo atualizado para você salvar.`);
    }
    updateStartScreen();
  } else {
    // Se falhou, removemos as que adicionamos para manter consistência
    currentDatabase.length = initialLength;
  }
}

function handleFormSubmit(e) {
  e.preventDefault();
  const q = {
    statement: document.getElementById('reg-statement').value.trim(),
    alternatives: [
      document.getElementById('reg-alt-0').value.trim(),
      document.getElementById('reg-alt-1').value.trim(),
      document.getElementById('reg-alt-2').value.trim(),
      document.getElementById('reg-alt-3').value.trim()
    ],
    correctAnswerIndex: parseInt(document.getElementById('reg-correct').value),
    explanation: document.getElementById('reg-explanation').value.trim()
  };
  
  registerQuestions([q]);
  e.target.reset(); // Limpa formulário
}

function handleJsonSubmit() {
  try {
    const parsed = JSON.parse(regJsonInput.value);
    const questionsArray = Array.isArray(parsed) ? parsed : [parsed];
    
    questionsArray.forEach((q, index) => {
      if (!q.statement || !Array.isArray(q.alternatives) || q.alternatives.length < 2 || q.correctAnswerIndex === undefined || !q.explanation) {
        throw new Error(`Formato inválido na questão de índice ${index}. Verifique se contém: statement, alternatives (array com pelo menos 2 alternativas), correctAnswerIndex e explanation.`);
      }
    });
    
    registerQuestions(questionsArray);
    // regJsonInput.value = ''; // Removido a pedido do usuário
  } catch (err) {
    alert("Erro no JSON: " + err.message);
  }
}

// --- LÓGICA DE SORTEIO ---
function generateSimulation() {
  const available = getAvailableQuestions();
  let selected = [...available];
  
  // Apenas embaralhar e pegar os 10 primeiros
  selected.sort(() => Math.random() - 0.5);
  
  return selected.slice(0, QUESTIONS_PER_SIMULATION);
}

// --- FLUXO DO SIMULADO ---
function startSimulation() {
  currentSimulationQuestions = generateSimulation();
  if (currentSimulationQuestions.length < QUESTIONS_PER_SIMULATION) return;

  if (!usageCounts[currentFileName]) usageCounts[currentFileName] = {};

  currentSimulationQuestions.forEach(q => {
    usageCounts[currentFileName][q.id] = (usageCounts[currentFileName][q.id] || 0) + 1;
  });
  saveUsages();

  currentQuestionIndex = 0;
  userAnswers = [];
  switchScreen('quiz');
  renderQuestion();
}

function renderQuestion() {
  const q = currentSimulationQuestions[currentQuestionIndex];
  
  currentQNumEl.textContent = currentQuestionIndex + 1;
  progressBarEl.style.width = `${((currentQuestionIndex) / QUESTIONS_PER_SIMULATION) * 100}%`;
  
  questionStatementEl.textContent = q.statement;
  alternativesContainerEl.innerHTML = '';

  const oldFeedback = document.getElementById('feedback-box');
  if (oldFeedback) oldFeedback.remove();

  q.alternatives.forEach((altText, index) => {
    const btn = document.createElement('button');
    btn.className = 'alt-btn';
    btn.textContent = altText;
    btn.onclick = () => selectAlternative(index, btn);
    alternativesContainerEl.appendChild(btn);
  });

  btnNext.disabled = true;
  btnNext.textContent = (currentQuestionIndex === QUESTIONS_PER_SIMULATION - 1) ? "Finalizar" : "Próxima";
}

function selectAlternative(selectedIndex, btnElement) {
  const buttons = alternativesContainerEl.querySelectorAll('.alt-btn');
  buttons.forEach(b => b.disabled = true);

  const q = currentSimulationQuestions[currentQuestionIndex];
  const isCorrect = (selectedIndex === q.correctAnswerIndex);

  btnElement.classList.add('selected');
  if (isCorrect) {
    btnElement.classList.add('correct');
  } else {
    btnElement.classList.add('wrong');
    buttons[q.correctAnswerIndex].classList.add('correct');
  }

  userAnswers.push({ question: q, selectedIndex: selectedIndex, isCorrect: isCorrect });
  showFeedback(isCorrect, q.explanation);
  btnNext.disabled = false;
  progressBarEl.style.width = `${((currentQuestionIndex + 1) / QUESTIONS_PER_SIMULATION) * 100}%`;
}

function showFeedback(isCorrect, explanation) {
  const feedbackBox = document.createElement('div');
  feedbackBox.id = 'feedback-box';
  feedbackBox.className = `feedback-box ${isCorrect ? 'correct' : 'wrong'}`;
  
  const title = document.createElement('div');
  title.className = 'feedback-title';
  title.textContent = isCorrect ? "✅ Correto!" : "❌ Incorreto!";
  
  const text = document.createElement('div');
  text.textContent = explanation;

  feedbackBox.appendChild(title);
  feedbackBox.appendChild(text);

  alternativesContainerEl.parentNode.insertBefore(feedbackBox, alternativesContainerEl.nextSibling);
}

function nextQuestion() {
  currentQuestionIndex++;
  if (currentQuestionIndex >= QUESTIONS_PER_SIMULATION) {
    finishSimulation();
  } else {
    renderQuestion();
  }
}

// --- TELA DE RESULTADOS ---
function finishSimulation() {
  const correctCount = userAnswers.filter(a => a.isCorrect).length;
  scoreTextEl.textContent = `${correctCount}/${QUESTIONS_PER_SIMULATION}`;
  
  const percentage = (correctCount / QUESTIONS_PER_SIMULATION) * 100;
  let color = 'var(--primary-color)';
  if(percentage < 50) color = 'var(--danger-color)';
  else if(percentage < 70) color = 'var(--warning-color)';
  else color = 'var(--success-color)';
  
  scoreCircleEl.style.background = `conic-gradient(${color} ${percentage}%, rgba(255,255,255,0.1) ${percentage}%)`;

  if (percentage === 100) scoreMessageEl.textContent = "Perfeito! Você foi excelente!";
  else if (percentage >= 70) scoreMessageEl.textContent = "Muito bom! Ótimo desempenho.";
  else if (percentage >= 50) scoreMessageEl.textContent = "Na média! Pode melhorar.";
  else scoreMessageEl.textContent = "Precisa estudar mais!";

  correctionListEl.innerHTML = '';
  userAnswers.forEach((ans, i) => {
    const q = ans.question;
    const item = document.createElement('div');
    item.className = 'correction-item';

    const header = document.createElement('div');
    header.className = 'correction-q';
    
    const statusSpan = document.createElement('span');
    statusSpan.className = `correction-status ${ans.isCorrect ? 'status-acertou' : 'status-errou'}`;
    statusSpan.textContent = ans.isCorrect ? "Acertou" : "Errou";
    
    header.appendChild(statusSpan);
    header.appendChild(document.createTextNode(`Q${i+1} - ${q.statement}`));

    const ansInfo = document.createElement('div');
    ansInfo.className = 'correction-ans';
    if (ans.isCorrect) {
      ansInfo.innerHTML = `Sua resposta: <strong>${q.alternatives[ans.selectedIndex]}</strong>`;
    } else {
      ansInfo.innerHTML = `Sua resposta: <span style="color:var(--danger-color); text-decoration:line-through;">${q.alternatives[ans.selectedIndex]}</span> | Correta: <strong style="color:var(--success-color);">${q.alternatives[q.correctAnswerIndex]}</strong>`;
    }

    const expInfo = document.createElement('div');
    expInfo.className = 'correction-exp';
    expInfo.textContent = `Explicação: ${q.explanation}`;

    item.appendChild(header);
    item.appendChild(ansInfo);
    item.appendChild(expInfo);
    correctionListEl.appendChild(item);
  });

  switchScreen('results');
}

// --- BIND EVENTS ---
function bindEvents() {
  btnConnectFile.addEventListener('click', connectLocalFile);

  if (btnLoadDefault) {
    btnLoadDefault.addEventListener('click', loadDefaultDb);
  }

  if (fileInputFallback) {
    fileInputFallback.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const contents = await file.text();
        loadDatabaseFromText(contents, file.name, null);
      } catch (err) {
        alert("Erro ao ler arquivo selecionado: " + err.message);
        console.error(err);
      } finally {
        fileInputFallback.value = '';
      }
    });
  }

  const doReset = () => {
    if (currentFileName && confirm(`Zerar o histórico (limite de 3 vezes) para este arquivo?`)) {
      usageCounts[currentFileName] = {};
      saveUsages();
      updateStartScreen();
      switchScreen('start');
    }
  };
  btnResetGeneral.addEventListener('click', doReset);
  btnResultsResetGeneral.addEventListener('click', doReset);

  // Navegação Simulado
  btnStart.addEventListener('click', startSimulation);
  btnNext.addEventListener('click', nextQuestion);
  
  btnNewSim.addEventListener('click', () => {
    updateStartScreen();
    switchScreen('start');
  });

  btnResultsHome.addEventListener('click', () => {
    updateStartScreen();
    switchScreen('start');
  });

  // Navegação Cadastro
  btnGoRegister.addEventListener('click', () => {
    registerDbLabelEl.textContent = currentFileName;
    switchScreen('register');
  });
  btnBackHome.addEventListener('click', () => {
    updateStartScreen();
    switchScreen('start');
  });

  // Tabs Cadastro
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => {
        c.classList.remove('active');
        c.classList.add('hidden');
      });
      btn.classList.add('active');
      const targetId = btn.getAttribute('data-target');
      const targetEl = document.getElementById(targetId);
      targetEl.classList.add('active');
      targetEl.classList.remove('hidden');
    });
  });

  // Submits Cadastro
  questionForm.addEventListener('submit', handleFormSubmit);
  btnSaveJson.addEventListener('click', handleJsonSubmit);
}

// Inicia
init();
