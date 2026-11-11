<script setup>
</script>

<template>
  <section class="not-playing">
    <h1>Er is een spel bezig</h1>
    <p>Wacht tot het volgende spel begint om mee te doen.</p>
  </section>
</template>

<style scoped>
.not-playing {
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

h1 {
  margin: 0;
  font-size: 40px;
}

p {
  margin: 0;
  font-size: 22px;
  color: #ccc;
}
</style>
