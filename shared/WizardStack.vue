<script setup>
//IMPORTS
import { computed } from "vue";

//PROPS
const props = defineProps({
  booth: { type: Number, required: true },
  alt: { type: String, default: "" },
});

//GLOBALS
const base = import.meta.env.BASE_URL;
const CHARACTERS = ["characterTriangle", "characterCircle", "characterSquare", "characterDiamond"];
const BODY_CENTRES = [ // [x, y] of the body in the image, as a fraction of its size
  [0.55, 0.545],
  [0.534, 0.534],
  [0.434, 0.481],
  [0.412, 0.521],
];

//COMPUTED AND WATCHERS
const characterStyle = computed(() => {
  const [x, y] = BODY_CENTRES[props.booth - 1];
  return { transform: `translate(${-x * 100}%, ${-y * 100}%)` };
});
</script>

<template>
  <div class="wizard-stack">
    <img class="wizard-stack__glow" :src="base + 'images/decor/glow.avif'" alt="" />
    <img class="wizard-stack__character" :src="base + 'images/characters/' + CHARACTERS[booth - 1] + '.avif'" :alt="alt" :style="characterStyle" />
  </div>
</template>

<style scoped>
/* STACK */
.wizard-stack {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
}

.wizard-stack__glow {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.wizard-stack__character {
  position: absolute;
  top: 50%;
  left: 50%;
  height: 88%;
  width: auto;
}
</style>
