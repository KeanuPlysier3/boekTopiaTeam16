<script setup>
import { ref, computed } from 'vue';
const currentQuestion = ref(1);
const selectedAnswer = ref(null);
const revealed = ref(false);

const emit = defineEmits(["update"]);

const props = defineProps({
    state: {
        type: Object,
        required: true
    }
});

const questions = {
    1: {
        question: "What is the capital of France?",
        options: ["Berlin", "Madrid", "Paris", "Rome"],
        answer: 2,
    },
    2: {
        question: "What is 2 + 2?",
        options: ["3", "4", "5", "6"],
        answer: 1,
    },
    3: {
        question: "What is the largest planet in our solar system?",
        options: ["Earth", "Jupiter", "Mars", "Saturn"],
        answer: 1,
    },
};

const question = computed(() => questions[currentQuestion.value]);
const total = Object.keys(questions).length; // number of warm-up questions

const update = () => {
    emit("update", { componentIndex: 2, total }); // the end screen needs to know "van de 3"
};

const updateCurrentQuestion = (questionIndex) => {
    currentQuestion.value = questionIndex;
    selectedAnswer.value = null;
    revealed.value = false;
};

const revealAnswer = () => {
    if(selectedAnswer.value === question.value.answer) {
        emit("update", { score: props.state.score + 1 });
    }
    emit("update", {round: props.state.round + 1 });
    revealed.value = true;
}
</script>

<template>
    <section class="quiz">
        <div class="quiz__card">
            <div class="quiz__header">
              
                <div class="quiz__image" aria-hidden="true"></div>
                <div>
                    <p class="quiz__counter">Opwarmvraag {{ currentQuestion }} van {{ total }}</p>
                    <h1 class="quiz__question">{{ question.question }}</h1>
                </div>
            </div>

            <ul class="quiz__options">
                <li v-for="(option, index) in question.options" :key="index">
                    <label class="option" :class="{
                        active: !revealed && selectedAnswer === index,
                        correct: revealed && index === question.answer,
                        wrong: revealed && index === selectedAnswer && index !== question.answer,
                    }">
                        <span class="option__text">{{ option }}</span>
                        <input type="radio" name="answer" :value="index" v-model="selectedAnswer" :disabled="revealed">

                        <template v-if="revealed">
                            <svg v-if="index === question.answer" class="icon icon--correct" viewBox="0 0 24 24"
                                aria-hidden="true">
                                <circle cx="12" cy="12" r="11" />
                                <path d="M7 12.5l3.5 3.5L17 9" />
                            </svg>
                            <svg v-else-if="index === selectedAnswer" class="icon icon--wrong" viewBox="0 0 24 24"
                                aria-hidden="true">
                                <circle cx="12" cy="12" r="11" />
                                <path d="M8 8l8 8M16 8l-8 8" />
                            </svg>
                        </template>
                    </label>
                </li>
            </ul>
        </div>

        <div class="quiz__actions">
            <button v-if="!revealed" class="btn btn--primary" :disabled="selectedAnswer === null"
                @click="revealAnswer">
                Onthul antwoord
            </button>

            <template v-else>
                <button class="btn btn--secondary" @click="update">
                    Klaar voor het gevecht!
                </button>
                <button v-if="currentQuestion < total" class="btn btn--primary"
                    @click="updateCurrentQuestion(currentQuestion + 1)">
                    Nog eentje? (nog {{ total - currentQuestion }} over)
                </button>
            </template>
        </div>
    </section>
</template>

<style scoped>
/* SCREEN */
.quiz {
  --top: clamp(6.5rem, 20svh, 10rem); /* where the sheet starts */
  position: relative;
  isolation: isolate;
  width: 100%;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: calc(var(--top) + 1.5rem) 1.25rem 0;
  background: #1a1020 url('/images/background2.avif') center top / cover no-repeat;
}

/* SHEET */
.quiz::before {
  content: "";
  position: absolute;
  z-index: -1;
  top: var(--top);
  left: max(0px, calc(50% - 17.25rem)); /* same width as the card plus its padding */
  right: max(0px, calc(50% - 17.25rem));
  bottom: 0;
  border-radius: 2rem 2rem 0 0;
  background: #faf5fa;
}

/* CARD */
.quiz__card {
  position: relative;
  width: min(100%, 32rem);
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* CORNERS: thick bracket on the card, thin bracket and dot on the header */
.quiz__card::before,
.quiz__card::after {
  content: "";
  position: absolute;
  top: -1rem;
  width: 2.25rem;
  aspect-ratio: 1;
  border-top: 0.1875rem solid #c9a45a;
}

.quiz__card::before {
  left: -0.75rem;
  border-left: 0.1875rem solid #c9a45a;
  border-top-left-radius: 1.5rem;
}

.quiz__card::after {
  right: -0.75rem;
  border-right: 0.1875rem solid #c9a45a;
  border-top-right-radius: 1.5rem;
}

.quiz__header::before,
.quiz__header::after {
  content: "";
  position: absolute;
  top: -0.5rem;
  width: 1.25rem;
  aspect-ratio: 1;
  border-top: 0.125rem solid #e8c97e;
}

.quiz__header::before {
  left: -0.25rem;
  border-left: 0.125rem solid #e8c97e;
  border-top-left-radius: 1rem;
  background: radial-gradient(circle at 0.875rem 0.875rem, #e8c97e 0.15625rem, transparent 0.1875rem);
}

.quiz__header::after {
  right: -0.25rem;
  border-right: 0.125rem solid #e8c97e;
  border-top-right-radius: 1rem;
  background: radial-gradient(circle at calc(100% - 0.875rem) 0.875rem, #e8c97e 0.15625rem, transparent 0.1875rem);
}

/* HEADER */
.quiz__header {
  margin-top: 1.5rem;
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.quiz__image {
  flex-shrink: 0;
  width: clamp(3.5rem, 17vw, 4.5rem);
  aspect-ratio: 3 / 4;
  border-left: 0.5rem solid rgb(0 0 0 / 25%);
  border-radius: 0.5rem;
  background: #85532f;
}

.quiz__counter {
  font-family: 'Nunito', system-ui, sans-serif;
  margin: 0 0 0.375rem;
  font-size: 0.8125rem;
  color: #7a6a84;
}

.quiz__question {
  font-family: 'Nunito', system-ui, sans-serif;
  margin: 0;
  font-size: clamp(0.9375rem, 4vw, 1.0625rem);
  font-weight: 600;
  line-height: 1.4;
  color: #3b2a47;
}

/* OPTIONS */
.quiz__options {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
  padding: 0.7rem 0.875rem;
  border: 0.1425rem solid #d9cde0;
  border-radius: 0.75rem;
  background: #f3edf6;
  color: #3b2a47;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.15s, background 0.15s, color 0.15s;
}

.option__text {
  font-family: 'Nunito', system-ui, sans-serif;
  flex: 1;
  margin: 0;
  font-size: 0.9375rem;
}

/* the radio button, drawn by us so it matches the style */
.option input {
  appearance: none;
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
  margin: 0;
  border: 0.125rem solid #86608a;
  border-radius: 50%;
  display: grid;
  place-content: center;
}

.option input:checked {
  border-color: #432956;
}

.option input:checked::before {
  content: '';
  width: 0.85rem;
  height: 0.85rem;
  border-radius: 50%;
  background: #432956;
}

.option input:focus-visible {
  outline: 0.1875rem solid #86608a;
  outline-offset: 0.125rem;
}

/* after revealing, the radios make room for the check and the cross */
.option input:disabled {
  display: none;
}

.option.active {
  border-color: #86608a;
  background: #7A4E78;
  color: #fff;
}

.option.correct {
  border-color: #7dbf78;
  background: #e1eedd;
  color: #3f7a4f;
  font-weight: 600;
}

.option.wrong {
  border-color: #d9665c;
  background: #f6dedd;
  color: #8a2f2a;
  font-weight: 600;
}

.option:has(input:disabled) {
  cursor: default;
}

.option:has(input:disabled):not(.correct):not(.wrong) {
  opacity: 0.55;
}

/* CHECK AND CROSS */
.icon {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
}

.icon circle { stroke: none; }
.icon path {
  fill: none;
  stroke: #fff;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.icon--correct circle { fill: #5fae75; }
.icon--wrong circle { fill: #d9665c; }

/* BUTTONS */
.quiz__actions {
  position: sticky; /* the buttons stay on screen, like in an app */
  bottom: 0;
  margin-top: auto;
  width: min(100%, 32rem);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem 0 max(1.5rem, env(safe-area-inset-bottom)); /* the space under the buttons */
  background: linear-gradient(to bottom, transparent, #faf5fa 0.75rem);
}

.btn {
  width: 100%;
  min-height: 3rem;
  padding: 0.5rem 1.5rem;
  border-radius: 999rem;
  font: inherit;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.1s, opacity 0.15s;
}

.btn:active:not(:disabled) {
  transform: scale(0.98);
}

.btn:focus-visible {
  outline: 0.1875rem solid #86608a;
  outline-offset: 0.1875rem;
}

/* PRIMARY: filled, at the bottom ("Onthul antwoord", "Nog eentje?") */
.btn--primary {
  border: 0;
  background: linear-gradient(#5b3d78, #3b2552);
  color: #fff;
}

.btn--primary:only-child {
  border-radius: 0.75rem;
  border: 0.125rem solid #e8b84a;
  background: rgba(42, 22, 56, 0.85);
  box-shadow: 0 0 1.25rem rgba(240, 200, 110, 0.3);
  color: #ffe8af;
}

.btn--primary:not(:only-child)::before {
  content: "↻  ";
}

/* SECONDARY: outlined, above ("Klaar voor het gevecht!") */
.btn--secondary {
  border: 0.0625rem solid #dccfe0;
  background: #fff;
  color: #3b2a47;
  box-shadow: 0 0.125rem 0.5rem rgb(59 42 71 / 8%);
}

/* when it is the only button left, it is the main action and gets filled */
.btn--secondary:only-child {
  border: 0;
  background: linear-gradient(#5b3d78, #3b2552);
  color: #fff;
  box-shadow: none;
}

.btn--primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* TABLET AND PC: buttons next to each other */
@media (min-width: 48em) {
  .quiz__actions {
    flex-direction: row;
  }
}
</style>
