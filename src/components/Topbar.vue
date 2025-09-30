<template>
  <div class="topbar container-wide">
    <div>
      <div class="page-title">{{ title }}</div>
      <div class="subtle">Kelola tamu, import & blast WhatsApp</div>
    </div>

    <div style="display:flex;gap:12px;align-items:center">
      <input class="search" placeholder="Cari nama atau nomor..." v-model="q" @input="$emit('search', q)"/>
      <button class="btn ghost" @click="$emit('refresh')">Refresh</button>
      <button class="btn" @click="$emit('export')">Export CSV</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const props = defineProps({ title: { type: String, default: 'Dashboard' }})
const q = ref('')
</script>

<style scoped>
.subtle{color:var(--muted);font-size:13px}
</style>
