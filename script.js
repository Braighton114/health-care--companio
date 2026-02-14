// Quiz data: each choice may include advantages/disadvantages shown after answer
const QUESTIONS = [
	{
		id: 'q1',
		question: 'Which habit most improves heart health?',
		choices: [
			{text: 'Regular physical activity', correct: true, advantages: 'Improves circulation, lowers blood pressure, reduces heart disease risk.', disadvantages: 'Requires time and consistency.'},
			{text: 'Eating more sugar', correct: false, advantages: '', disadvantages: 'Raises blood sugar and increases heart disease risk.'},
			{text: 'Sleeping less', correct: false, advantages: '', disadvantages: 'Increases stress and cardiovascular risk.'}
		]
	},
	{
		id: 'q2',
		question: 'Best immediate action for a minor cut?',
		choices: [
			{text: 'Clean and apply pressure', correct: true, advantages: 'Reduces infection risk and stops bleeding faster.', disadvantages: 'May require wound care over days.'},
			{text: 'Rub alcohol thoroughly', correct: false, advantages: '', disadvantages: 'Can slow healing and irritate tissue.'},
			{text: 'Do nothing', correct: false, advantages: '', disadvantages: 'Higher infection and healing complications.'}
		]
	},
	{
		id: 'q3',
		question: 'Which is a sign of dehydration?',
		choices: [
			{text: 'Dry mouth and dark urine', correct: true, advantages: 'Early sign; drinking fluids corrects it quickly.', disadvantages: 'If ignored, can worsen to dizziness.'},
			{text: 'Very frequent urination', correct: false, advantages: '', disadvantages: 'May indicate other issues like diabetes.'},
			{text: 'Sudden weight gain', correct: false, advantages: '', disadvantages: 'Not typically dehydration; suggests fluid retention.'}
		]
	}
];

const STORAGE_KEY = 'companion_quiz_progress_v1';

let state = {
	current: 0,
	answers: [] // indexes chosen per question or null
};

// DOM refs
const qEl = document.getElementById('question');
const choicesEl = document.getElementById('choices');
const feedbackEl = document.getElementById('feedback');
const nextBtn = document.getElementById('nextBtn');
const resetBtn = document.getElementById('resetBtn');
const currentEl = document.getElementById('current');
const totalEl = document.getElementById('total');
const summarySection = document.getElementById('summary');
const summaryList = document.getElementById('summaryList');
const restartBtn = document.getElementById('restartBtn');

function saveState(){
	try{localStorage.setItem(STORAGE_KEY, JSON.stringify(state));}catch(e){console.warn('Storage failed',e)}
}

function loadState(){
	try{
		const raw = localStorage.getItem(STORAGE_KEY);
		if(raw){
			const parsed = JSON.parse(raw);
			if(parsed && Array.isArray(parsed.answers)){
				state = parsed;
			}
		}
	}catch(e){console.warn('Load failed',e)}
}

function render(){
	const q = QUESTIONS[state.current];
	totalEl.textContent = QUESTIONS.length;
	currentEl.textContent = state.current + 1;
	qEl.textContent = q.question;

	// clear
	choicesEl.innerHTML = '';
	feedbackEl.textContent = '';
	feedbackEl.className = 'feedback';

	q.choices.forEach((choice, idx)=>{
		const li = document.createElement('li');
		li.className = 'choice';
		li.tabIndex = 0;
		li.setAttribute('role','button');
		li.dataset.index = idx;

		const label = document.createElement('div');
		label.className = 'label';
		label.textContent = choice.text;

		li.appendChild(label);

		// keyboard/click selection
		li.addEventListener('click', ()=>selectChoice(idx));
		li.addEventListener('keydown', (e)=>{if(e.key==='Enter' || e.key===' ') {e.preventDefault(); selectChoice(idx);}});

		choicesEl.appendChild(li);
	});

	// if already answered restore visuals
	const chosen = state.answers[state.current];
	if(typeof chosen === 'number'){
		markChoice(chosen);
		showFeedback(chosen);
		nextBtn.disabled = false;
	} else {
		nextBtn.disabled = true;
	}
}

function selectChoice(idx){
	// save answer for current question
	state.answers[state.current] = idx;
	saveState();
	markChoice(idx);
	showFeedback(idx);
	nextBtn.disabled = false;
}

function markChoice(idx){
	const items = choicesEl.querySelectorAll('.choice');
	items.forEach((el,i)=>{
		el.classList.remove('correct','wrong');
		if(i===idx){
			const isCorrect = QUESTIONS[state.current].choices[i].correct;
			el.classList.add(isCorrect? 'correct': 'wrong');
			el.setAttribute('aria-pressed','true');
		} else {
			el.setAttribute('aria-pressed','false');
		}
	});
}

function showFeedback(idx){
	const choice = QUESTIONS[state.current].choices[idx];
	if(choice.correct){
		feedbackEl.className = 'feedback success';
		feedbackEl.innerHTML = `<strong>Correct.</strong> Advantages: ${choice.advantages}`;
	} else {
		const correct = QUESTIONS[state.current].choices.find(c=>c.correct);
		feedbackEl.className = 'feedback error';
		feedbackEl.innerHTML = `<strong>Incorrect.</strong> Disadvantages of your choice: ${choice.disadvantages}` +
			(correct? `<div style="margin-top:8px"><strong>Tip:</strong> Correct answer: "${correct.text}" — Advantages: ${correct.advantages}</div>` : '');
	}
}

nextBtn.addEventListener('click', ()=>{
	if(state.current < QUESTIONS.length - 1){
		state.current++;
		saveState();
		render();
	} else {
		showSummary();
	}
});

resetBtn.addEventListener('click', ()=>{
	if(confirm('Clear saved progress and restart quiz?')){
		localStorage.removeItem(STORAGE_KEY);
		state = {current:0,answers:[]};
		render();
		summarySection.classList.add('hidden');
	}
});

restartBtn.addEventListener('click', ()=>{
	state = {current:0,answers:[]};
	saveState();
	summarySection.classList.add('hidden');
	document.getElementById('quiz').classList.remove('hidden');
	render();
});

function showSummary(){
	// hide quiz
	document.getElementById('quiz').classList.add('hidden');
	summarySection.classList.remove('hidden');
	summaryList.innerHTML = '';

	QUESTIONS.forEach((q, i)=>{
		const li = document.createElement('li');
		li.className = 'summary-item';
		const chosenIdx = state.answers[i];
		const chosen = typeof chosenIdx === 'number' ? q.choices[chosenIdx] : null;
		const correct = q.choices.find(c=>c.correct);
		li.innerHTML = `<div><strong>Q${i+1}:</strong> ${q.question}</div>` +
			`<div style="margin-top:6px">Your answer: <em>${chosen? chosen.text : '<span style="color:#999">(no answer)</span>'}</em></div>` +
			`<div style="margin-top:6px">Result: <strong style="color:${(chosen && chosen.correct)?'green':'#c00'}">${(chosen && chosen.correct)?'Correct':'Incorrect'}</strong></div>` +
			`<div style="margin-top:6px;color:#444">Correct: ${correct.text} — Advantages: ${correct.advantages}</div>`;
		summaryList.appendChild(li);
	});
}

// initialize
loadState();
if(!Array.isArray(state.answers)) state.answers = [];
// ensure answers array length matches questions
for(let i=0;i<QUESTIONS.length;i++){ if(typeof state.answers[i] === 'undefined') state.answers[i] = null; }
render();
