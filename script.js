// La Aventura de las Vocales - versión móvil para Inicial

const vowels = [
  {
    letter: "A",
    emoji: "✈️",
    word: "AVIÓN",
    phrase: "A de avión"
  },
  {
    letter: "E",
    emoji: "⭐",
    word: "ESTRELLA",
    phrase: "E de estrella"
  },
  {
    letter: "I",
    emoji: "🦎",
    word: "IGUANA",
    phrase: "I de iguana"
  },
  {
    letter: "O",
    emoji: "🐻",
    word: "OSO",
    phrase: "O de oso"
  },
  {
    letter: "U",
    emoji: "🍇",
    word: "UVAS",
    phrase: "U de uvas"
  }
];

let current = 0;
let stars = 0;
let soundEnabled = true;
let gameLocked = false;

const screens = {
  home: document.getElementById("home"),
  learn: document.getElementById("learn"),
  game: document.getElementById("game"),
  reward: document.getElementById("reward")
};

function showScreen(name) {
  Object.values(screens).forEach(screen => screen.classList.remove("active"));
  screens[name].classList.add("active");
  window.scrollTo(0, 0);
}

function speak(text, rate = 0.55) {
  if (!soundEnabled || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "es-ES";
  utterance.rate = rate;       // Más lento para que los niños distingan cada palabra.
  utterance.pitch = 1.12;      // Tono ligeramente infantil, sin exagerarlo.
  utterance.volume = 1;
  window.speechSynthesis.speak(utterance);
}

function speakVowelLesson(item) {
  if (!soundEnabled || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  // Separamos la vocal, la palabra y la relación para dejar pausas claras.
  const parts = [
    `Vocal ${item.letter}.`,
    `${item.letter}.`,
    `${item.word}.`,
    `${item.phrase}.`
  ];

  parts.forEach((text, index) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.rate = 0.52;
    utterance.pitch = 1.12;
    utterance.volume = 1;
    utterance.onstart = () => {};
    window.speechSynthesis.speak(utterance);

    // Una pausa natural entre cada idea.
    if (index < parts.length - 1) {
      const pause = new SpeechSynthesisUtterance(" ");
      pause.lang = "es-ES";
      pause.rate = 0.1;
      pause.volume = 0;
      window.speechSynthesis.speak(pause);
    }
  });
}

function playSuccessSound() {
  if (!soundEnabled) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const ctx = new AudioContext();
  const now = ctx.currentTime;

  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now + index * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.15, now + index * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.08 + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + index * 0.08);
    osc.stop(now + index * 0.08 + 0.25);
  });
}

function playWrongSound() {
  if (!soundEnabled) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.value = 190;
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 0.2);
}

function updateStars() {
  document.getElementById("starsLearn").textContent = `⭐ ${stars}`;
  document.getElementById("starsGame").textContent = `⭐ ${stars}`;
  document.getElementById("finalStars").textContent = "⭐".repeat(Math.min(stars, 10));
}

function updateLearn() {
  const item = vowels[current];

  document.getElementById("learnNumber").textContent = current + 1;
  document.getElementById("learnProgress").style.width =
    `${((current + 1) / vowels.length) * 100}%`;

  document.getElementById("bigVowel").textContent = item.letter;
  document.getElementById("exampleEmoji").textContent = item.emoji;
  document.getElementById("exampleWord").textContent = item.word;
  document.getElementById("examplePhrase").textContent = item.phrase;
  document.getElementById("learnMessage").textContent =
    `Esta es la ${item.letter}. ¡Escúchala! 👂`;

  setTimeout(() => speakVowelLesson(item), 300);
}

function createOptions(correctLetter) {
  const letters = vowels.map(v => v.letter);
  const wrongLetters = letters.filter(letter => letter !== correctLetter);

  // 2 o 4 opciones dependiendo del tamaño de pantalla.
  const amount = window.innerWidth >= 700 ? 4 : 4;
  const shuffledWrong = shuffle(wrongLetters).slice(0, amount - 1);
  const options = shuffle([correctLetter, ...shuffledWrong]);

  const container = document.getElementById("options");
  container.innerHTML = "";

  options.forEach(letter => {
    const button = document.createElement("button");
    button.className = "option";
    button.textContent = letter;
    button.setAttribute("aria-label", `Vocal ${letter}`);
    button.addEventListener("click", () => checkAnswer(letter, button));
    container.appendChild(button);
  });
}

function updateGame() {
  const item = vowels[current];

  document.getElementById("gameNumber").textContent = item.letter;
  document.getElementById("gameProgress").style.width =
    `${((current + 1) / vowels.length) * 100}%`;

  document.getElementById("gameInstruction").innerHTML =
    `Toca la <strong>${item.letter}</strong>`;

  document.getElementById("feedback").textContent = "";
  document.getElementById("feedback").className = "feedback";

  gameLocked = false;
  createOptions(item.letter);

  setTimeout(() => speak(`Busca la vocal ${item.letter}.`, 0.55), 300);
}

function checkAnswer(letter, button) {
  if (gameLocked) return;

  const correct = vowels[current].letter;

  if (letter === correct) {
    gameLocked = true;
    button.classList.add("correct");
    stars++;
    updateStars();
    playSuccessSound();

    const feedback = document.getElementById("feedback");
    feedback.textContent = "🎉 ¡Muy bien! ¡Lo encontraste!";
    feedback.className = "feedback good";

    speak("¡Muy bien! ¡Excelente!", 0.58);

    setTimeout(() => {
      current++;

      if (current >= vowels.length) {
        showReward();
      } else {
        updateGame();
      }
    }, 1250);
  } else {
    button.classList.add("wrong");
    playWrongSound();

    const feedback = document.getElementById("feedback");
    feedback.textContent = "💛 ¡Casi! Inténtalo otra vez.";
    feedback.className = "feedback try";

    speak(`Casi. Busca la vocal ${correct}.`, 0.55);

    setTimeout(() => button.classList.remove("wrong"), 450);
  }
}

function showReward() {
  updateStars();
  showScreen("reward");
  setTimeout(() => speak("¡Excelente! Conociste todas las vocales. ¡Eres un gran explorador!"), 400);
}

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function startGame() {
  current = 0;
  stars = 0;
  updateStars();
  showScreen("learn");
  updateLearn();
}

document.getElementById("startBtn").addEventListener("click", startGame);

document.getElementById("soundBtn").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  const btn = document.getElementById("soundBtn");
  btn.textContent = soundEnabled ? "🔊 Sonido: activado" : "🔇 Sonido: apagado";

  if (soundEnabled) {
    speak("Sonido activado");
  } else if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
});

document.getElementById("homeBtn").addEventListener("click", () => {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  showScreen("home");
});

document.getElementById("gameHomeBtn").addEventListener("click", () => {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  showScreen("home");
});

document.getElementById("speakVowelBtn").addEventListener("click", () => {
  const item = vowels[current];
  speakVowelLesson(item);
});

document.getElementById("bigVowel").addEventListener("click", () => {
  const item = vowels[current];
  speakVowelLesson(item);
});

document.getElementById("learnNextBtn").addEventListener("click", () => {
  current++;

  if (current >= vowels.length) {
    current = 0;
    showScreen("game");
    updateGame();
  } else {
    updateLearn();
  }
});

document.getElementById("repeatInstruction").addEventListener("click", () => {
  speak(`Busca la vocal ${vowels[current].letter}.`);
});

document.getElementById("playAgainBtn").addEventListener("click", startGame);

document.getElementById("homeFromRewardBtn").addEventListener("click", () => {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  showScreen("home");
});

// Evita zoom accidental con doble toque en algunos navegadores móviles.
let lastTouchEnd = 0;
document.addEventListener("touchend", event => {
  const now = Date.now();
  if (now - lastTouchEnd <= 300) event.preventDefault();
  lastTouchEnd = now;
}, { passive: false });

// Mensaje inicial.
window.addEventListener("load", () => {
  updateStars();
});
