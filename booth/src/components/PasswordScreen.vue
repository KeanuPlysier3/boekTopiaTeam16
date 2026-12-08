<script setup>
import { ref } from 'vue';

const props = defineProps({
    password: String,
    teamNumber: Number
});
const emit = defineEmits(["handlePasswordCorrect"]);
const input = ref("");
const FeedbackToast = ref(false);

const checkPassword = () =>{
    if(input.value.trim().toLowerCase() === props.password){
        emit("handlePasswordCorrect");
    }
    else{
         FeedbackToast.value = true;
    }
}


</script>

<template>
  <section class="password">
    <div class="frame" aria-hidden="true">
      <span class="frame-corner frame-corner--tl"></span>
      <span class="frame-corner frame-corner--tr"></span>
      <span class="frame-corner frame-corner--bl"></span>
      <span class="frame-corner frame-corner--br"></span>
    </div>

    <h2 class="password__title">Welkom groep {{ teamNumber }}</h2>
    <p class="password__intro">Kijk op de website en vul het wachtwoord in.</p>

    <label class="password__field">
      Wachtwoord
      <input v-model="input" class="password__input" type="text" placeholder="typ wachtwoord in">
    </label>
    <button class="password__button" @click="checkPassword"><span aria-hidden="true">✦</span> Controleer</button>

    <p v-if="FeedbackToast" class="password__error">Wachtwoord is incorrect</p>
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
  border: 0.0625rem solid rgba(214, 173, 92, 0.7);
  border-radius: 1.5rem;
  pointer-events: none;
}

.frame-corner {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  width: 7rem;
  height: 7rem;
  border-top: 0.1875rem solid #e8b84a;
  border-left: 0.1875rem solid #e8b84a;
  border-top-left-radius: 1rem;
}

.frame-corner::before {
  content: "";
  position: absolute;
  top: 0.375rem;
  left: 0.375rem;
  width: 4.5rem;
  height: 4.5rem;
  border-top: 0.0625rem solid #e8b84a;
  border-left: 0.0625rem solid #e8b84a;
  border-top-left-radius: 0.625rem;
}

.frame-corner::after {
  content: "";
  position: absolute;
  top: 1.25rem;
  left: 1.25rem;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: #f0c86e;
}

.frame-corner--tr {
  left: auto;
  right: 0.5rem;
  transform: scaleX(-1);
}

.frame-corner--bl {
  top: auto;
  bottom: 0.5rem;
  transform: scaleY(-1);
}

.frame-corner--br {
  top: auto;
  left: auto;
  right: 0.5rem;
  bottom: 0.5rem;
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
  padding: 1.125rem 3.5rem;
  border: 0.125rem solid #e8b84a;
  border-radius: 999rem;
  background: linear-gradient(#4a2a60, #2a1638);
  box-shadow: 0 0 1.5rem rgba(240, 200, 110, 0.35);
  color: #f4ecf6;
  font-family: inherit;
  font-size: 1.625rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.password__button span {
  color: #f0c86e;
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
