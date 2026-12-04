<script setup>
import { ref } from 'vue';

defineProps({
    password: String,
    teamNumber: Number
});
const emit = defineEmits(["handlePasswordCorrect"]);
const input = ref(null);
const FeedbackToast = ref(false);

const checkPassword = () =>{
    if(input.value === password){
        emit("handlePasswordCorrect");
    }
    else{
         FeedbackToast.value = true;
    }
}


</script>

<template>
<section>
<h2>Welkom groep {{ teamNumber }}</h2>
 <p>Kijk op de website en vul het wachtwoord in.</p>

 <label>Wachtwoord:
 <input type="text" placeholder="typ wachtwoord in">
 <button @click="checkPassword"></button>
 </label>

 <p v-if="FeedbackToast">Wachtwoord is incorrect</p>
 </section>
</template>

<style scoped>

</style>
