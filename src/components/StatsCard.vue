<template>
  <div :class="['p-4 rounded shadow text-white', bgColor]">
    <h3 class="text-lg font-bold">{{ title }}</h3>
    <p class="text-2xl">{{ value }}</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: String,
  value: Number,
  color: String
})

const bgColor = computed(() => {
  if (props.color === 'blue') return 'bg-blue-500'
  if (props.color === 'green') return 'bg-green-500'
  if (props.color === 'red') return 'bg-red-500'
  return 'bg-gray-500'
})
</script>