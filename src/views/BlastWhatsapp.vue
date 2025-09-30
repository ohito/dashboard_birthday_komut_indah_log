<template>
  <div class="main container-wide">
    <Topbar title="Blast WhatsApp" @refresh="noop"/>
    <div class="blast-card card" style="margin-top:12px">
      <div style="font-weight:700;margin-bottom:8px">Template Pesan</div>
      <textarea v-model="message"></textarea>
      <div style="display:flex;gap:12px;margin-top:12px">
        <button class="btn" @click="sendAll">Kirim ke Semua</button>
        <button class="btn ghost" @click="sendUnresponded">Kirim ke Belum Respon</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import Topbar from '../components/Topbar.vue'
import axios from 'axios'
import { ref } from 'vue'
const message = ref('Halo {nama}, ini undangan ulang tahun Hj. Putri. Klik: https://putri.ohito7.com/?to={nama}')
function noop(){}
async function sendAll(){
  try{ await axios.post('https://putri.ohito7.com/api/blast', { type: 'all', message: message.value }); alert('Blast dikirim') }catch(e){ alert('Gagal: '+(e.message||'')) }
}
async function sendUnresponded(){
  try{ await axios.post('https://putri.ohito7.com/api/blast', { type: 'unresponded', message: message.value }); alert('Blast dikirim') }catch(e){ alert('Gagal: '+(e.message||'')) }
}
</script>
