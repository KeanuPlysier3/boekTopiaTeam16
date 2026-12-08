<script setup>
import QrScreen from './components/QrScreen.vue';
import PoseTest from './components/PoseTest.vue';

// the QR code points to "?ipad", so the laptop shows the QR code and the iPad shows the test
const isIpad = new URLSearchParams(window.location.search).has('ipad');
</script>

<template>
  <PoseTest v-if="isIpad" />
  <QrScreen v-else />
</template>

<style>
/* PAGE */
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #2a2236;
  color: #f4ecf6;
}
</style>
