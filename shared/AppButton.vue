<script setup>
//IMPORTS
import tapSoundFile from './buttonTap.mp3';

//PROPS
const props = defineProps({
  primary: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  icon: { type: String, default: "" },
  ipad: { type: Boolean, default: true }
});
const emit = defineEmits(["click"]);

//GLOBALS
const tapSound = new Audio(tapSoundFile);
tapSound.volume = 0.3;
const SPARK = "M12 1C12.6 7.5 16.5 11.4 23 12C16.5 12.6 12.6 16.5 12 23C11.4 16.5 7.5 12.6 1 12C7.5 11.4 11.4 7.5 12 1Z";

//GROUP: CLICK

//TAP
const handleClick = () => {
  if (props.ipad) {
    tapSound.currentTime = 0;
    tapSound.play().catch(() => {});
  }
  emit("click");
};
</script>

<template>
  <button class="button" :class="{ 'button--primary': primary, 'button--ipad': ipad }" type="button" :disabled="disabled" @click="handleClick">
    <svg v-if="icon || primary" class="button__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path :d="icon || SPARK" />
    </svg>
    <slot />
    <svg v-if="primary && !icon" class="button__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path :d="SPARK" />
    </svg>
  </button>
</template>

<style scoped>
/* BUTTON */
.button {
  min-width: 10rem;
  min-height: 3rem;
  padding: 0 1.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  border: 0.125rem solid #b48dc0;
  border-radius: 999rem;
  background: #2a1638;
  box-shadow: 0 0 1rem rgb(180 141 192 / 25%);
  color: #d8b6f0;
  font-family: inherit;
  font-size: 1.125rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.button--ipad {
  min-width: 12rem;
  min-height: 4rem;
  padding: 0 2.5rem;
  font-size: 1.5rem;
}

.button--primary {
  border-color: #e8b84a;
  background: #432a58;
  box-shadow: 0 0 1.25rem rgb(240 200 110 / 30%);
  color: #fbd283;
}

.button:active {
  transform: scale(0.97);
}

.button:disabled {
  opacity: 0.45;
  box-shadow: none;
  cursor: not-allowed;
  transform: none;
}

.button__icon {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
  fill: currentColor;
}

.button--ipad .button__icon {
  width: 1.25rem;
  height: 1.25rem;
}
</style>
