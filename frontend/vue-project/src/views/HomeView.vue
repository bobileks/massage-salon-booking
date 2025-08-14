<script setup>
import TheWelcome from '../components/TheWelcome.vue'
import { onMounted,ref } from 'vue';

const showContent = ref(false);

onMounted(() => {
  setTimeout(() => {
    showContent.value = true;
  }, 0);
});
</script>

<template>
    <div v-if="showContent" class="content-wrapper">
      <main>
        <TheWelcome />
      </main>
    </div>
  
</template>
<style scoped>
  .slide-down-enter-active, .slide-down-leave-active {
  transition: transform 0.5s ease, opacity 0.5s ease;
}

.slide-down-enter-from {
  transform: translateY(-100%);
  opacity: 0;
}

.slide-down-enter-to {
  transform: translateY(0); 
  opacity: 1;
}
</style>
