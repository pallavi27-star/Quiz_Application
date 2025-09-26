const startBtn = document.getElementById("start-btn");
const nextBtn = document.getElementById("next-btn");
const restartBtn = document.getElementById("restart-btn");
const quizContainer = document.getElementById("quiz-container");
const startScreen = document.getElementById("start-screen");
const resultScreen = document.getElementById("result-screen");
const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const timerEl = document.getElementById("time");
const scoreEl = document.getElementById("score");

let questions = [];
let currentQuestion = 0;
let score = 0;
let timeLeft = 15;
let timer;
let answered = false;

startBtn.onclick = async () => {
  startScreen.classList.add("hide");
  quizContainer.classList.remove("hide");
  await fetchQuestions();
  loadQuestion();
};

nextBtn.onclick = () => {
  currentQuestion++;
  if (currentQuestion < questions.length) {
    loadQuestion();
  } else {
    endQuiz();
  }
};

restartBtn.onclick = () => {
  location.reload();
};

async function fetchQuestions() {
  const category = document.getElementById("category").value;
  const difficulty = document.getElementById("difficulty").value;

  let url = "https://opentdb.com/api.php?amount=10&type=multiple";
  if (category) url += `&category=${category}`;
  if (difficulty) url += `&difficulty=${difficulty}`;

  const res = await fetch(url);
  const data = await res.json();

  questions = data.results.map(q => {
    const options = [...q.incorrect_answers];
    const correctIndex = Math.floor(Math.random() * 4);
    options.splice(correctIndex, 0, q.correct_answer);
    return {
      question: decodeHTML(q.question),
      options: options.map(decodeHTML),
      answer: correctIndex
    };
  });
}

function decodeHTML(html) {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

function loadQuestion() {
  clearInterval(timer);
  timeLeft = 15;
  timerEl.textContent = timeLeft;
  answered = false;
  nextBtn.style.display = "none";

  let q = questions[currentQuestion];
  questionEl.textContent = q.question;
  optionsEl.innerHTML = "";

  q.options.forEach((opt, index) => {
    let li = document.createElement("li");
    li.textContent = opt;
    li.onclick = () => {
      if (!answered) {
        showAnswer(index);
        answered = true;
      }
    };
    optionsEl.appendChild(li);
  });

  timer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = timeLeft;
    if (timeLeft === 0 && !answered) {
      clearInterval(timer);
      showAnswer(-1); 
      answered = true;
    }
  }, 1000);
}

function showAnswer(selected) {
  clearInterval(timer);
  let correct = questions[currentQuestion].answer;
  let options = optionsEl.children;

  for (let i = 0; i < options.length; i++) {
    options[i].classList.add(i === correct ? "correct" : "wrong");
    options[i].onclick = null;
  }

  if (selected === correct) score++;
  nextBtn.style.display = "inline-block";
}

function endQuiz() {
  quizContainer.classList.add("hide");
  resultScreen.classList.remove("hide");
  scoreEl.textContent = `${score} / ${questions.length}`;
}