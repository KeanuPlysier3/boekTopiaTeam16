<script setup>
import { onMounted, onUnmounted, ref } from "vue";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../scripts/firebase.js";

const roundsEnded = ref(null);
let stopListening = null;

onMounted(() => {
  stopListening = onSnapshot(doc(db, "queue", "status"), (snapshot) => {
    roundsEnded.value = snapshot.data()?.roundsEnded ?? 0;
  });
});

onUnmounted(() => stopListening?.());
</script>

<template>
  <p>Afgelopen rondes: {{ roundsEnded ?? "..." }}</p>
</template>