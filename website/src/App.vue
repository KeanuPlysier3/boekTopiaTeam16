<script setup>
import { RouterView, RouterLink } from 'vue-router';
</script>

<template>

  <main>
    <RouterView /> 
  </main>

</template>

<style>
/* VISUALLY HIDDEN */
.visually-hidden {
  position: absolute;
  width: 1%;
  height: 1%;
  margin: -1%;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
</style>
