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
                        <p>{{ option }}<span v-if="revealed && index === selectedAnswer"></span></p>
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

.quiz {
    width: min(100%, 32rem);
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: clamp(1rem, 4vw, 1.5rem);
    padding: clamp(1rem, 4vw, 2rem);
}

.quiz__card {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    padding: clamp(1rem, 4vw, 1.5rem);
    border: 0.125rem solid #3a3e4a;
    border-radius: 1.5rem;
    background: #1c1f27;
}

/* HEADER: picture left, counter and question right */
.quiz__header {
    display: flex;
    gap: 1rem;
    align-items: flex-start;
}

.quiz__image {
    flex-shrink: 0;
    width: clamp(4.5rem, 22vw, 6rem);
    aspect-ratio: 3 / 4;
    border-radius: 0.75rem;
    background: #2c2f3a;
}

.quiz__counter {
    margin: 0 0 0.375rem;
    font-size: 0.875rem;
    color: #999;
}

.quiz__question {
    margin: 0;
    font-family: Georgia, 'Times New Roman', serif;
    font-size: clamp(1.0625rem, 4.5vw, 1.25rem);
    line-height: 1.35;
    color: #fff;
}

/* OPTIONS: big rows, easy to hit with a thumb */
.quiz__options {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.option {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-height: 3.5rem;
    padding: 0.75rem 1rem;
    border: 0.125rem solid #3a3e4a;
    border-radius: 0.875rem;
    background: #23262f;
    color: #fff;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: border-color 0.15s, background 0.15s;
}

.option p {
    flex: 1;
    margin: 0;
    font-size: 1rem;
}

/* the radio button, drawn by us so it matches the style */
.option input {
    appearance: none;
    flex-shrink: 0;
    width: 1.5rem;
    height: 1.5rem;
    margin: 0;
    border: 0.125rem solid #777;
    border-radius: 50%;
    display: grid;
    place-content: center;
}

.option input:checked {
    border-color: #f5d33f;
}

.option input:checked::before {
    content: '';
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    background: #f5d33f;
}

.option input:focus-visible {
    outline: 0.1875rem solid #f5d33f;
    outline-offset: 0.125rem;
}

/* after revealing, the radios make room for the check and the cross */
.option input:disabled {
    display: none;
}

.option.active {
    border-color: #f5d33f;
    background: #2c2f3a;
}

.option.correct {
    border-color: #3fbf7f;
    background: rgba(63, 191, 127, 0.15);
    color: #8fe3b8;
}

.option.wrong {
    border-color: #c8373b;
    background: rgba(200, 55, 59, 0.15);
    color: #f2a0a2;
}

.option:has(input:disabled) {
    cursor: default;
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

.icon--correct circle { fill: #3fbf7f; }
.icon--wrong circle { fill: #c8373b; }

/* BUTTONS: full width on a phone, pill shaped */
.quiz__actions {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.btn {
    width: 100%;
    min-height: 3.5rem;
    padding: 0.875rem 1.5rem;
    border-radius: 999rem;
    font: inherit;
    font-size: 1.0625rem;
    font-weight: bold;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: background 0.15s, transform 0.1s, opacity 0.15s;
}

.btn:active:not(:disabled) {
    transform: scale(0.98);
}

.btn:focus-visible {
    outline: 0.1875rem solid #f5d33f;
    outline-offset: 0.1875rem;
}

.btn--primary {
    border: 0;
    background: #f5d33f;
    color: #14161c;
}

.btn--primary:disabled {
    background: #3a3e4a;
    color: #999;
    cursor: not-allowed;
}

.btn--secondary {
    border: 0.125rem solid #f5d33f;
    background: transparent;
    color: #f5d33f;
}

/* PC: hover only exists with a mouse */
@media (hover: hover) {
    .option:not(:has(input:disabled)):hover {
        border-color: #777;
    }

    .btn--primary:not(:disabled):hover {
        background: #ffe066;
    }

    .btn--secondary:hover {
        background: rgba(245, 211, 63, 0.1);
    }
}

/* TABLET AND PC: centred on the screen, buttons next to each other */
@media (min-width: 48em) {
    .quiz {
        min-height: 100svh;
        justify-content: center;
    }

    .quiz__actions {
        flex-direction: row;
    }
}
</style>
