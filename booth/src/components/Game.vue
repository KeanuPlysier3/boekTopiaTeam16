<script setup>
import Riddles from "../../../shared/riddles.json";




const emit = defineEmits(["castSpell"]);
const props = defineProps({
  riddleId: {
    type: Number,
    required: true
  },
  player1: {
    type: Boolean,
    required: true
  }
});


// all riddles in one list, so any id can be found regardless of age group
const allRiddles = Object.values(Riddles).flat();
const riddle = computed(() => allRiddles.find(riddle => riddle.id === props.riddleId));


const castSpell = () => {
  emit("castSpell");
};


</script>

<template>
  <section class="game-screen">
    <button class="action" @click="castSpell">Spreuk</button>
  </section>
</template>

<style scoped>
.game-screen {
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: #14161c;
  color: #fff;
  font-family: sans-serif;
  text-align: center;
}

.action {
  padding: 18px 56px;
  border: 0;
  border-radius: 8px;
  background: #3fbf7f;
  color: #000;
  font-size: 24px;
  font-weight: bold;
  cursor: pointer;
}
</style>
