<script setup>
const emit = defineEmits(["castSpell"]);

const castSpell = () => {
  emit("castSpell");
};


</script>

<template>
  <section class="end-screen">
    <h2>Het spel is afgelopen!</h2>
    <p>Kijk naar het grote scherm.</p>
  </section>
</template>

<style scoped>
.end-screen {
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
  gap: 20px;
  padding: 16px;
  background: #14161c;
  color: #fff;
  font-family: sans-serif;
  text-align: center;
}

h2 {
  margin: 0;
  font-size: 40px;
}

p {
  margin: 0;
  font-size: 22px;
  color: #ccc;
}
</style>
