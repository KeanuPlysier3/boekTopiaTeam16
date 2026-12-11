<script setup>
//IMPORTS
import { ref } from 'vue';

//PROPS
const props = defineProps({
    password: String,
    teamNumber: Number
});
const emit = defineEmits(["handlePasswordCorrect"]);

//REFS
const input = ref("");
const feedbackToast = ref(false);

//GLOBALS
const cornerImage = import.meta.env.BASE_URL + "images/Corner.svg";

//GROUP: PASSWORD

//CHECK
const checkPassword = () =>{
    if(input.value.trim().toLowerCase() === props.password){
        emit("handlePasswordCorrect");
    }
    else{
         feedbackToast.value = true;
    }
}
</script>

<template>
  <section class="password">
    <div class="frame" aria-hidden="true">
      <span class="frame__line frame__line--top"></span>
      <span class="frame__line frame__line--bottom"></span>
      <span class="frame__line frame__line--left"></span>
      <span class="frame__line frame__line--right"></span>
      <img class="frame__corner frame__corner--tl" :src="cornerImage" alt="" />
      <img class="frame__corner frame__corner--tr" :src="cornerImage" alt="" />
      <img class="frame__corner frame__corner--bl" :src="cornerImage" alt="" />
      <img class="frame__corner frame__corner--br" :src="cornerImage" alt="" />
    </div>

    <h2 class="password__title">Welkom groep {{ teamNumber }}</h2>
    <p class="password__intro">Kijk op de website en vul het wachtwoord in.</p>

    <label class="password__field">
      Wachtwoord
      <input v-model="input" class="password__input" type="text" placeholder="typ wachtwoord in">
    </label>
    <button class="password__button" @click="checkPassword">Controleer</button>

    <p v-if="feedbackToast" class="password__error">Wachtwoord is incorrect</p>
  </section>
</template>

<style scoped>
/* SCREEN */
.password {
  position: fixed;
  inset: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.75rem;
  padding: 3rem 3rem 16svh;
  background:
    radial-gradient(circle at center, rgba(13, 9, 15, 0.35) 0%, rgba(37, 17, 52, 0.85) 100%),
    url("/images/background1.avif") center / cover no-repeat,
    #40244a;
  color: #f4ecf6;
  font-family: "Lora", Georgia, serif;
  text-align: center;
}

/* FRAME */
.frame {
  position: absolute;
  inset: 1.25rem;
  pointer-events: none;
}

.frame__line {
  position: absolute;
  background: rgba(232, 184, 74, 0.6);
}

.frame__line--top,
.frame__line--bottom {
  left: 5rem;
  right: 5rem;
  height: 0.0625rem;
}

.frame__line--top {
  top: 1rem;
}

.frame__line--bottom {
  bottom: 1rem;
}

.frame__line--left,
.frame__line--right {
  top: 5rem;
  bottom: 5rem;
  width: 0.0625rem;
}

.frame__line--left {
  left: 1rem;
}

.frame__line--right {
  right: 1rem;
}

.frame__corner {
  position: absolute;
  top: 0;
  left: 0;
  width: 5rem;
  height: 5rem;
}

.frame__corner--tr {
  left: auto;
  right: 0;
  transform: scaleX(-1);
}

.frame__corner--bl {
  top: auto;
  bottom: 0;
  transform: scaleY(-1);
}

.frame__corner--br {
  top: auto;
  left: auto;
  right: 0;
  bottom: 0;
  transform: scale(-1, -1);
}

/* TEXT */
.password__title {
  margin: 0;
  font-family: "Cinzel Decorative", Georgia, serif;
  font-weight: 700;
  font-size: 3.5rem;
  line-height: 1.15;
  color: #f0c86e;
}

.password__intro {
  margin: 0;
  font-size: 1.625rem;
  line-height: 1.4;
}

/* INPUT */
.password__field {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: min(100%, 28rem);
  font-size: 1.375rem;
  font-weight: 700;
}

.password__input {
  box-sizing: border-box;
  width: 100%;
  padding: 1rem 1.5rem;
  border: 0.125rem solid #b996c8;
  border-radius: 1rem;
  background: #f6eef8;
  color: #3b2a47;
  font-family: inherit;
  font-size: 2rem;
  font-weight: 700;
  text-align: center;
}

.password__input::placeholder {
  color: #8a6a9a;
  font-weight: 400;
}

.password__input:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.25rem;
}

/* BUTTON */
.password__button {
  padding: 1rem 2.25rem;
  border: 0.125rem solid #e8b84a;
  border-radius: 0.75rem;
  background: rgba(42, 22, 56, 0.85);
  box-shadow: 0 0 1.25rem rgba(240, 200, 110, 0.3);
  color: #ffe8af;
  font-family: inherit;
  font-size: 1.5rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.password__button:active {
  transform: scale(0.98);
}

.password__button:focus-visible {
  outline: 0.1875rem solid #f5d33f;
  outline-offset: 0.375rem;
}

/* ERROR */
.password__error {
  margin: 0;
  padding: 0.75rem 1.5rem;
  border: 0.125rem solid #ffb8a8;
  border-radius: 999rem;
  background: rgba(90, 20, 30, 0.6);
  font-size: 1.25rem;
  font-weight: 700;
}
</style>
