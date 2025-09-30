<template>
  <div class="main container-wide">
    <Topbar title="Import Tamu" @refresh="noop" @search="noop" />
    <div class="card" style="margin-top:18px">
      <h3 style="margin:0 0 8px">Unggah CSV / XLSX</h3>
      <div class="subtle">Format: name,phone,attendance,guests,message (kolom boleh berlebih)</div>

      <div style="display:flex;gap:12px;align-items:center;margin-top:12px">
        <input ref="fileInput" type="file" accept=".csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" @change="onFileChange" class="file-input" />
        <button class="btn" :disabled="!file" @click="previewFile">Preview</button>
        <button class="btn ghost" @click="downloadTemplate">Download Template</button>
      </div>

      <div v-if="previewRows.length" style="margin-top:18px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div><strong>Preview ({{previewRows.length}} baris)</strong></div>
          <div style="display:flex;gap:8px">
            <button class="btn ghost" @click="clearPreview">Clear</button>
            <button class="btn" :disabled="uploading" @click="uploadAll">Upload ke API</button>
          </div>
        </div>

        <div style="margin-top:12px" class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>HP</th>
                <th>Valid</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in previewRows" :key="i">
                <td>{{ r.name }}</td>
                <td>{{ r.phone }}</td>
                <td>
                  <span :style="{color: r.__valid ? '#16a34a' : '#ef4444', fontWeight:600}">
                    {{ r.__valid ? 'OK' : r.__error }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="uploading" style="margin-top:12px">
          <div style="margin-bottom:6px">Uploading: {{ uploadedCount }} / {{ totalToUpload }}</div>
          <div style="height:10px;background:#eee;border-radius:6px;overflow:hidden">
            <div :style="{width: (uploadedCount/totalToUpload*100) + '%', height:'100%', background:'#F97316'}"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import axios from 'axios'
import Topbar from '../components/Topbar.vue'

const fileInput = ref(null)
const file = ref(null)
const previewRows = ref([])
const uploading = ref(false)
const uploadedCount = ref(0)
const totalToUpload = ref(0)

const noop = () => {}

function onFileChange(e){
  file.value = e.target.files && e.target.files[0] ? e.target.files[0] : null
  previewRows.value = []
}

function downloadTemplate(){
  const csv = [
    ['name','phone'],
    ['Budi Santoso','08123456789'],
    ['Siti Aminah','08139876543']
  ].map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'template_rsvp.csv'
  a.click()
  URL.revokeObjectURL(url)
  if(window.showToast) window.showToast('Template diunduh', 'success')
}

function previewFile(){
  if(!file.value) { if(window.showToast) window.showToast('Pilih file terlebih dahulu','error'); return }
  const name = file.value.name.toLowerCase()
  if(name.endsWith('.csv')){
    parseCSV(file.value)
  } else {
    parseXLSX(file.value)
  }
}

// parse CSV via PapaParse
function parseCSV(f){
  Papa.parse(f, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      const rows = results.data || []
      buildPreview(rows)
    },
    error: (err) => {
      console.error(err)
      if(window.showToast) window.showToast('Gagal parse CSV','error')
    }
  })
}

// parse XLSX via SheetJS
function parseXLSX(f){
  const reader = new FileReader()
  reader.onload = (evt) => {
    const data = evt.target.result
    const wb = XLSX.read(data, { type: 'binary' })
    // gunakan sheet pertama
    const ws = wb.Sheets[wb.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json(ws, { defval: '' })
    buildPreview(rows)
  }
  reader.readAsBinaryString(f)
}

// normalize & validate
function normalizeRow(raw){
  // cari kolom name/ full_name / nama
  const name = raw.name || raw.nama || raw.full_name || raw['Full Name'] || ''
  const phone = (raw.phone || raw.hp || raw.phone_number || '').toString().trim()
  const attendance = (raw.attendance || raw.hadir || raw.status || '').toString().trim()
  const guestsCount = raw.guests || raw.jumlah || raw.pax || raw.guest || ''
  const message = raw.message || raw.pesan || raw.note || ''
  return { name: name.trim(), phone: phone, attendance: attendance, guests: guestsCount, message }
}

function validateRow(row){
  if(!row.name) return { ok:false, err:'Nama kosong' }
  if(!row.phone) return { ok:false, err:'No Hp kosong' }
  // phone numeric check: allow + and spaces and dashes, but ensure at least 5 digits
  const digits = row.phone.replace(/\D/g,'')
  if(digits.length < 5) return { ok:false, err:'No Hp invalid' }
  return { ok:true }
}

function buildPreview(rows){
  previewRows.value = rows.map(r => {
    const norm = normalizeRow(r)
    const v = validateRow(norm)
    return { ...norm, __valid: v.ok, __error: v.ok ? '' : v.err }
  })
  // give user quick feedback
  if(window.showToast) window.showToast(`${previewRows.value.length} baris siap dipreview`, 'success')
}

// clear preview
function clearPreview(){
  previewRows.value = []
  file.value = null
  fileInput.value.value = null
  if(window.showToast) window.showToast('Preview dibersihkan','info')
}

// upload to API - batched
async function uploadAll(){
  const validRows = previewRows.value.filter(r => r.__valid)
  if(!validRows.length){
    if(window.showToast) window.showToast('Tidak ada baris valid untuk diupload','error')
    return
  }

  // try bulk endpoint first (server might support /rsvp/bulk)
  const bulkUrl = 'https://putri.ohito7.com/api/rsvp/bulk'
  uploading.value = true
  uploadedCount.value = 0
  totalToUpload.value = validRows.length

  try {
    // attempt bulk POST
    const bulkBody = validRows.map(r => ({
      name: r.name,
      phone: r.phone,
      attendance: r.attendance,
      guests: r.guests,
      message: r.message
    }))

    // If server supports single-call bulk
    try {
      const res = await axios.post(bulkUrl, { guests: bulkBody }, { timeout: 60000 })
      // assume success if 2xx
      if(res.status >= 200 && res.status < 300){
        uploadedCount.value = totalToUpload.value
        if(window.showToast) window.showToast('Semua tamu berhasil diupload (bulk)', 'success')
        // refresh dashboard (emit event globally)
        window.dispatchEvent(new Event('rsvp:changed'))
        uploading.value = false
        return
      }
    } catch (errBulk) {
      // bulk endpoint may not exist — fallback to per-record
      console.warn('bulk upload failed, fallback to per-record', errBulk)
    }

    // fallback: upload in batches (e.g. 25 per batch) with concurrency
    const batchSize = 25
    for(let i=0;i<validRows.length;i+=batchSize){
      const batch = validRows.slice(i, i+batchSize)
      // send parallel requests for batch
      await Promise.all(batch.map(async (r)=>{
        try {
          // post each to single RSVP endpoint
          await axios.post('https://putri.ohito7.com/api/rsvp', {
            name: r.name,
            phone: r.phone,
            attendance: r.attendance,
            guests: r.guests,
            message: r.message
          }, { timeout: 20000 })
        } catch(e){
          console.warn('row upload failed', r, e)
          // mark as failed - we won't stop the whole process
        } finally {
          uploadedCount.value++
        }
      }))
    }

    if(window.showToast) window.showToast('Upload selesai (per-record)', 'success')
    window.dispatchEvent(new Event('rsvp:changed'))
  } catch(e){
    console.error(e)
    if(window.showToast) window.showToast('Terjadi error saat upload', 'error')
  } finally {
    uploading.value = false
  }
}
</script>

<style scoped>
.file-input{padding:10px;border-radius:8px;border:1px dashed rgba(15,23,42,0.06);background:#fff}
.btn{display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:10px;background:#F97316;color:#fff;border:0;cursor:pointer}
.btn.ghost{background:transparent;border:1px solid rgba(15,23,42,0.06);color:var(--muted)}
.table-wrap{margin-top:12px;background:#fff;padding:12px;border-radius:10px;box-shadow:0 8px 24px rgba(2,6,23,0.04);overflow:auto}
table{width:100%;border-collapse:collapse}
thead th{padding:12px;text-align:left;color:var(--muted)}
tbody td{padding:12px;border-top:1px solid rgba(0,0,0,0.03)}
</style>
