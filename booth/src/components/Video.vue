<script setup>
import { ref } from "vue";

const showVideo = ref(true);
</script>

<template>
  <div class="video-screen">
    <section class="explanation">
      <!-- the visual explanation comes here later -->
    </section>

    <Transition name="fade">
      <div v-if="showVideo" class="overlay">
        <video
         src="/IntroExample.mp4"

          autoplay
          muted
          playsinline
          @ended="showVideo = false"
        ></video>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.video-screen,
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: 100%;
  height: 100svh;
}

.video-screen {
  background: #14161c;
  color: #fff;
}

.overlay {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: rgba(0, 0, 0, 0.8);
}

video {
  max-width: 100%;
  max-height: 100%;
  border-radius: 8px;
}

.fade-leave-active { transition: opacity 0.5s; }
.fade-leave-to { opacity: 0; }
</style>

