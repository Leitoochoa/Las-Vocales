const questions=[
{level:"NIVEL 1 · VOCALES",emoji:"🍎",q:"¿Con qué vocal empieza MANZANA?",options:["A","E","O"],answer:"A"},
{level:"NIVEL 1 · VOCALES",emoji:"🍓",q:"¿Con qué vocal empieza FRESA?",options:["E","A","U"],answer:"E"},
{level:"NIVEL 1 · VOCALES",emoji:"🍇",q:"¿Con qué vocal empieza UVAS?",options:["I","O","U"],answer:"U"},
{level:"NIVEL 1 · VOCALES",emoji:"🍊",q:"¿Con qué vocal empieza NARANJA?",options:["O","A","E"],answer:"A"},
{level:"NIVEL 1 · VOCALES",emoji:"🍐",q:"¿Con qué vocal empieza PERA?",options:["E","I","O"],answer:"E"},
{level:"NIVEL 2 · COLORES",emoji:"🍎",q:"¿De qué color es la manzana?",options:["Roja","Verde","Morada"],answer:"Roja"},
{level:"NIVEL 2 · COLORES",emoji:"🍇",q:"¿De qué color son las uvas?",options:["Moradas","Anaranjadas","Azules"],answer:"Moradas"},
{level:"NIVEL 2 · COLORES",emoji:"🍊",q:"¿De qué color es la naranja?",options:["Anaranjada","Morada","Rosada"],answer:"Anaranjada"},
{level:"NIVEL 3 · REPASO",emoji:"🍓",q:"¿Cuál combinación es correcta?",options:["E + Fresa roja","A + Uvas moradas","U + Naranja"],answer:"E + Fresa roja"},
{level:"NIVEL 3 · REPASO",emoji:"🌈",q:"¿Cuáles son las cinco vocales?",options:["A, E, I, O, U","A, B, C, D, E","1, 2, 3, 4, 5"],answer:"A, E, I, O, U"}];
let index=0,score=0,answered=false;
function show(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));document.getElementById(id).classList.add("active")}
function startGame(){index=0;score=0;show("gameScreen");renderQuestion()}
function renderQuestion(){answered=false;const x=questions[index];document.getElementById("score").textContent=score;document.getElementById("progress").textContent=`${index+1}/${questions.length}`;document.getElementById("levelTag").textContent=x.level;document.getElementById("emoji").textContent=x.emoji;document.getElementById("question").textContent=x.q;document.getElementById("feedback").textContent="";document.getElementById("nextBtn").disabled=true;const box=document.getElementById("options");box.innerHTML="";x.options.forEach(o=>{const b=document.createElement("button");b.className="option";b.textContent=o;b.onclick=()=>checkAnswer(o,b);box.appendChild(b)})}
function checkAnswer(choice,button){if(answered)return;answered=true;const x=questions[index],buttons=[...document.querySelectorAll(".option")];buttons.forEach(b=>b.disabled=true);if(choice===x.answer){score++;button.classList.add("correct");document.getElementById("feedback").textContent="🎉 ¡Muy bien! ¡Respuesta correcta!"}else{button.classList.add("wrong");buttons.find(b=>b.textContent===x.answer)?.classList.add("correct");document.getElementById("feedback").textContent=`😊 ¡Casi! La respuesta correcta es: ${x.answer}`}document.getElementById("score").textContent=score;document.getElementById("nextBtn").disabled=false}
function nextQuestion(){index++;if(index<questions.length)renderQuestion();else endGame()}
function endGame(){show("endScreen");document.getElementById("finalMessage").textContent=`Conseguiste ${score} de ${questions.length} estrellas. ¡Aprendiste las vocales, las frutas y los colores!`;document.getElementById("finalStars").textContent=score>=9?"⭐⭐⭐":score>=6?"⭐⭐":"⭐"}