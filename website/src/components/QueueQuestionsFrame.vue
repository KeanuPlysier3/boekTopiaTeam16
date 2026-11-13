<script setup>
import { ref } from 'vue';
import QueueStart from './QueueStart.vue';
import QueueQuestions from './QueueQuestions.vue';
import QueueEnd from './QueueEnd.vue';
const questions = ref([]);

const queueQuestionsState = ref({
  componentIndex: 0,
  score: 0,
  round: 1,
  total: 0, 
  isQuizFinished: false,
});

const updateQueueQuestionsState = (newState) => {
  queueQuestionsState.value = { ...queueQuestionsState.value, ...newState };
};

</script>

<template>
  <QueueStart v-if="queueQuestionsState.componentIndex === 0" @update="updateQueueQuestionsState" />
  <QueueQuestions v-else-if="queueQuestionsState.componentIndex === 1" @update="updateQueueQuestionsState" :state="queueQuestionsState" />
  <QueueEnd v-else-if="queueQuestionsState.componentIndex === 2" :state="queueQuestionsState" />
</template>

<style scoped></style>
