<template>
  <div class="card empty" style="text-align:center">
    <div style="font-weight:700;margin-bottom:8px">{{title}}</div>
    <div class="subtle">{{subtitle}}</div>
  </div>
</template>

<script setup>
const props = defineProps({
  title: { type: String, default: 'Kosong' },
  subtitle: { type: String, default: 'Belum ada data' }
})
</script>
