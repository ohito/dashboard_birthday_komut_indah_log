<template>
  <div class="main container-wide">
    <Topbar 
      title="Monitoring RSVP" 
      @refresh="loadGuests" 
      @search="onSearch"
      @export="onExport"
    />
    <div class="grid-3" style="margin-top:12px">
      <div class="card">
        <div class="stat-title">Total Tamu</div>
        <div class="stat-value">{{stats.total}}</div>
      </div>
      <div class="card">
        <div class="stat-title">Hadir</div>
        <div class="stat-value">{{stats.hadir}}</div>
      </div>
      <div class="card">
        <div class="stat-title">Tidak Hadir</div>
        <div class="stat-value">{{stats.tidak}}</div>
      </div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr><th class="col-name">Nama</th><th class="col-phone">HP</th><th class="col-status">Hadir</th></tr>
        </thead>
        <tbody>
          <tr v-for="g in filtered" :key="g.id">
            <td>{{g.name}}</td>
            <td>{{formatPhone(g.phone)}}</td>
            <td>
              <span :class="['badge', statusClass(g.attendance)]">
                {{displayStatus(g.attendance)}}
              </span>
            </td>
          </tr>
          <tr v-if="!filtered.length">
            <td colspan="3">
              <EmptyState title="Belum ada tamu" subtitle="Import daftar tamu lewat menu Import"/>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import Topbar from '../components/Topbar.vue'
import EmptyState from '../components/EmptyState.vue'

const guests = ref([])
const q = ref('')

const stats = ref({ total: 0, hadir: 0, tidak: 0 })

function computeStats(list){
  stats.value.total = list.length
  stats.value.hadir = list.filter(x => String(x.attendance).toLowerCase().includes('yes')).length
  stats.value.tidak = list.filter(x => String(x.attendance).toLowerCase().includes('no')).length
}

function statusClass(s){
  if(!s) return 'badge-pending'
  const st = String(s).toLowerCase()
  if(st.includes('yes')) return 'badge-success'
  if(st.includes('no')) return 'badge-danger'
  return 'badge-pending'
}
function displayStatus(s){
  if(!s) return '-'
  if(String(s).toLowerCase().includes('yes')) return 'Hadir'
  if(String(s).toLowerCase().includes('no')) return 'Tidak Hadir'
  return s
}
function formatPhone(p){ if(!p) return '-'; return String(p).trim() }

const filtered = computed(()=> {
  if(!q.value) return guests.value
  const term = q.value.toLowerCase()
  return guests.value.filter(g => (g.name||'').toLowerCase().includes(term) || (g.phone||'').toLowerCase().includes(term))
})

async function loadGuests(){
console.log('load ghuest')
  try{
    const res = await axios.get('https://putri.ohito7.com/api/rsvp')
    const data = Array.isArray(res.data) ? res.data : (res.data.data || res.data.guests || [])
    guests.value = data
    computeStats(guests.value)
  }catch(e){
    console.error(e)
    guests.value = []
    computeStats([])
  }
}

function onSearch(val){ q.value = val }

function onExport(){
  if(!guests.value.length) return
  const headers = ['Nama','HP','Status', 'Guest']
  const rows = guests.value.map(g => [
    g.name,
    formatPhone(g.phone),
    displayStatus(g.attendance),
    displayStatus(g.guests)
  ])
  const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n")
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.setAttribute("href", url)
  link.setAttribute("download", "rsvp.csv")
  link.click()
}

onMounted(()=> loadGuests())
</script>
