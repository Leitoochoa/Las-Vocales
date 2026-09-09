const state = {
  stars: 0,
  current: 0,
  completed: new Set(),
  materialIndex: 0,
  sortingIndex: 0,
  rIndex: 0
};

const recognitionItems = [
  { emoji: "🍾", name: "Botella", phrase: "¡Es una botella! Podemos reutilizarla o reciclarla." },
  { emoji: "📦", name: "Caja de cartón", phrase: "¡Es una caja de cartón! El cartón puede reciclarse." },
  { emoji: "📄", name: "Papel", phrase: "¡Es papel! Podemos usarlo nuevamente y reciclarlo." },
  { emoji: "🥤", name: "Tapa", phrase: "¡Esto es un vaso! También podemos darle otra utilidad." }
];

const materialQuestions = [
  {
    emoji: "🍾", name: "Botella", answer: "Plástico",
    options: [["🧴", "Plástico"], ["📄", "Papel"], ["📦", "Cartón"]]
  },
  {
    emoji: "📦", name: "Caja", answer: "Cartón",
    options: [["🥫", "Metal"], ["📦", "Cartón"], ["🧴", "Plástico"]]
  },
  {
    emoji: "📄", name: "Hoja", answer: "Papel",
    options: [["📄", "Papel"], ["🍾", "Plástico"], ["🥫", "Metal"]]
  },
  {
    emoji: "🥫", name: "Lata", answer: "Metal",
    options: [["📦", "Cartón"], ["🥫", "Metal"], ["📄", "Papel"]]
  }
];

const sortingQuestions = [
  {
    emoji: "🍾", name: "Botella de plástico", answer: "plastic",
    bins: [
      ["📄", "Papel y cartón", "paper"],
      ["🧴", "Plásticos", "plastic"],
      ["🍌", "Orgánicos", "organic"]
    ]
  },
  {
    emoji: "📦", name: "Caja de cartón", answer: "paper",
    bins: [
      ["📄", "Papel y cartón", "paper"],
      ["🧴", "Plásticos", "plastic"],
      ["🍌", "Orgánicos", "organic"]
    ]
  },
  {
    emoji: "🍌", name: "Cáscara de banana", answer: "organic",
    bins: [
      ["📄", "Papel y cartón", "paper"],
      ["🧴", "Plásticos", "plastic"],
      ["🍌", "Orgánicos", "organic"]
    ]
  },
  {
    emoji: "🥫", name: "Lata", answer: "plastic",
    bins: [
      ["📄", "Papel y cartón", "paper"],
      ["🥫", "Envases", "plastic"],
      ["🍌", "Orgánicos", "organic"]
    ]
  }
];

const threeRQuestions = [
  {
    scenario: "🛍️ Tenemos muchas bolsas. Podemos llevar una bolsa reutilizable para usar menos bolsas nuevas.",
    answer: "Reducir"
  },
  {
    scenario: "🧴 Tenemos una botella limpia que todavía sirve. Podemos convertirla en una maceta.",
    answer: "Reutilizar"
  },
  {
    scenario: "📦 Tenemos cartón usado. Podemos separarlo para que sea aprovechado nuevamente.",
    answer: "Reciclar"
  },
  {
    scenario: "📄 Podemos usar las dos caras de una hoja antes de desecharla.",
    answer: "Reutilizar"
  }
];

const $ = (id) => document.getElementById(id);

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $(id).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "es-ES";
  u.rate = 0.78;
  u.pitch = 1.15;
  u.volume = 1;
  window.speechSynthesis.speak(u);
}

function addStar(amount = 1) {
  state.stars += amount;
  $("stars").textContent = state.stars;
}

function feedback(id, text, good = true) {
  const el = $(id);
  el.textContent = text;
  el.style.color = good ? "#3f6212" : "#c92a2a";
}

function updateProgress(id, current, total) {
  $(id).style.width = `${Math.min(100, (current / total) * 100)}%`;
}

function loadRecognition() {
  const item = recognitionItems[state.current];
  $("recognitionArea").innerHTML = `
    <div class="object-card">
      <button class="tap-object" id="tapRecognition" aria-label="Tocar ${item.name}">
        <div class="big-emoji">${item.emoji}</div>
      </button>
      <div class="object-name">${item.name}</div>
      <p>👆 Tócame para escuchar</p>
    </div>
  `;
  $("next1").disabled = true;
  $("next1").textContent = state.current === recognitionItems.length - 1 ? "Terminar misión ➜" : "Siguiente ➜";
  updateProgress("progress1", state.current, recognitionItems.length);

  $("tapRecognition").addEventListener("click", () => {
    speak(item.phrase);
    $("next1").disabled = false;
    if (!state.completed.has(`r-${state.current}`)) {
      addStar();
      state.completed.add(`r-${state.current}`);
    }
  });
}

function loadMaterialQuestion() {
  const q = materialQuestions[state.materialIndex];
  $("materialArea").innerHTML = `
    <div class="object-card">
      <div class="big-emoji">${q.emoji}</div>
      <div class="object-name">${q.name}</div>
      <p><strong>¿De qué material es?</strong></p>
      <div class="options">
        ${q.options.map((o, i) => `
          <button class="option" data-answer="${o[1]}" data-index="${i}">
            <span class="option-emoji">${o[0]}</span>${o[1]}
          </button>
        `).join("")}
      </div>
    </div>
  `;
  feedback("feedback2", "");
  updateProgress("progress2", state.materialIndex, materialQuestions.length);

  document.querySelectorAll("#materialArea .option").forEach(btn => {
    btn.addEventListener("click", () => {
      const correct = btn.dataset.answer === q.answer;
      if (correct) {
        btn.classList.add("correct");
        feedback("feedback2", "🎉 ¡Muy bien! Esa es la respuesta correcta.");
        speak("¡Muy bien! Esa es la respuesta correcta.");
        if (!state.completed.has(`m-${state.materialIndex}`)) {
          addStar();
          state.completed.add(`m-${state.materialIndex}`);
        }
        setTimeout(() => {
          state.materialIndex++;
          if (state.materialIndex < materialQuestions.length) loadMaterialQuestion();
          else {
            speak("¡Excelente! Vamos a clasificar los residuos.");
            showScreen("mission3");
            loadSortingQuestion();
          }
        }, 900);
      } else {
        btn.classList.add("wrong");
        feedback("feedback2", "💭 Casi. Mira las opciones e inténtalo otra vez.", false);
        speak("Casi. Inténtalo otra vez.");
        setTimeout(() => btn.classList.remove("wrong"), 400);
      }
    });
  });
}

function loadSortingQuestion() {
  const q = sortingQuestions[state.sortingIndex];
  $("sortingArea").innerHTML = `
    <div class="sort-item">
      <div class="big-emoji">${q.emoji}</div>
      <div class="object-name">${q.name}</div>
      <div class="sort-question">¿Dónde debe ir?</div>
    </div>
    <div class="bins">
      ${q.bins.map(b => `
        <button class="bin bin-${b[2]}" data-bin="${b[2]}">
          <span class="bin-emoji">${b[0]}</span>${b[1]}
        </button>
      `).join("")}
    </div>
  `;
  feedback("feedback3", "");
  updateProgress("progress3", state.sortingIndex, sortingQuestions.length);

  document.querySelectorAll("#sortingArea .bin").forEach(btn => {
    btn.addEventListener("click", () => {
      const correct = btn.dataset.bin === q.answer;
      if (correct) {
        btn.classList.add("correct");
        feedback("feedback3", "🌟 ¡Correcto! ¡Buen trabajo, Guardián!");
        speak("¡Correcto! ¡Buen trabajo, Guardián!");
        if (!state.completed.has(`s-${state.sortingIndex}`)) {
          addStar();
          state.completed.add(`s-${state.sortingIndex}`);
        }
        setTimeout(() => {
          state.sortingIndex++;
          if (state.sortingIndex < sortingQuestions.length) loadSortingQuestion();
          else {
            speak("¡Muy bien! Ahora aprenderemos las tres R.");
            showScreen("mission4");
            loadThreeR();
          }
        }, 900);
      } else {
        btn.classList.add("wrong");
        feedback("feedback3", "💭 Ese no es. ¡Prueba con otro recipiente!", false);
        speak("Ese no es. Prueba con otro recipiente.");
        setTimeout(() => btn.classList.remove("wrong"), 400);
      }
    });
  });
}

function loadThreeR() {
  const q = threeRQuestions[state.rIndex];
  const choices = [
    ["⬇️", "Reducir"],
    ["🔄", "Reutilizar"],
    ["♻️", "Reciclar"]
  ];
  $("threeRArea").innerHTML = `
    <div class="three-r-card">
      <div class="scenario">${q.scenario}</div>
      <p><strong>¿Qué acción representa?</strong></p>
      <div class="three-r-options">
        ${choices.map(c => `
          <button class="r-option" data-answer="${c[1]}">
            <span class="r-icon">${c[0]}</span>${c[1]}
          </button>
        `).join("")}
      </div>
    </div>
  `;
  feedback("feedback4", "");
  updateProgress("progress4", state.rIndex, threeRQuestions.length);

  document.querySelectorAll("#threeRArea .r-option").forEach(btn => {
    btn.addEventListener("click", () => {
      const correct = btn.dataset.answer === q.answer;
      if (correct) {
        btn.classList.add("correct");
        feedback("feedback4", "🎉 ¡Excelente! Cuidar el planeta es tarea de todos.");
        speak("¡Excelente! Cuidar el planeta es tarea de todos.");
        if (!state.completed.has(`3r-${state.rIndex}`)) {
          addStar();
          state.completed.add(`3r-${state.rIndex}`);
        }
        setTimeout(() => {
          state.rIndex++;
          if (state.rIndex < threeRQuestions.length) loadThreeR();
          else {
            $("finalStars").textContent = state.stars;
            speak("¡Misión cumplida! Ahora eres un verdadero Guardián del Reciclaje.");
            showScreen("finish");
          }
        }, 1000);
      } else {
        btn.classList.add("wrong");
        feedback("feedback4", "💭 Piensa en la acción que podemos realizar.", false);
        speak("Piensa y vuelve a intentarlo.");
        setTimeout(() => btn.classList.remove("wrong"), 400);
      }
    });
  });
}

$("startBtn").addEventListener("click", () => {
  state.current = 0;
  speak("¡Hola, Guardián! Vamos a aprender sobre el reciclaje. Primero vamos a conocer algunos residuos.");
  showScreen("mission1");
  loadRecognition();
});

$("next1").addEventListener("click", () => {
  state.current++;
  if (state.current < recognitionItems.length) {
    loadRecognition();
  } else {
    speak("¡Excelente! Ahora vamos a descubrir de qué material son los objetos.");
    showScreen("mission2");
    loadMaterialQuestion();
  }
});

$("restartBtn").addEventListener("click", () => {
  state.stars = 0;
  state.current = 0;
  state.materialIndex = 0;
  state.sortingIndex = 0;
  state.rIndex = 0;
  state.completed.clear();
  $("stars").textContent = "0";
  $("finalStars").textContent = "0";
  showScreen("home");
});

loadRecognition();
