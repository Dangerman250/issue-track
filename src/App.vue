<template>
  <router-view v-slot="{ Component }">
    <transition name="page" mode="out-in">
      <component :is="Component" />
    </transition>
  </router-view>
  <ToastContainer />
</template>

<script setup>
import ToastContainer from './components/ui/ToastContainer.vue'
</script>

<style>
.page-enter-active { animation: pageIn 0.22s cubic-bezier(0.4,0,0.2,1); }
.page-leave-active { animation: pageOut 0.15s cubic-bezier(0.4,0,0.2,1); }
@keyframes pageIn  { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }
@keyframes pageOut { from { opacity:1; } to { opacity:0; transform:translateY(-6px); } }
</style>
