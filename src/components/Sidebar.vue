<template>
  <aside class="sidebar">
    <div class="brand">Putri • Undangan</div>

    <nav style="margin-top:8px">
      <router-link to="/" class="nav-item" :class="{active: $route.path === '/'}">
        <span>🏠</span> <span style="flex:1">Dashboard</span>
      </router-link>

      <router-link to="/import" class="nav-item" :class="{active: $route.path === '/import'}">
        <span>📥</span> <span style="flex:1">Import Tamu</span>
      </router-link>

      <router-link to="/blast" class="nav-item" :class="{active: $route.path === '/blast'}">
        <span>📣</span> <span style="flex:1">Blast WhatsApp</span>
      </router-link>
    </nav>

    <div style="margin-top:auto;color:rgba(255,255,255,0.6);font-size:13px">
      API: <div style="margin-top:6px;font-weight:700;color:#fff">https://putri.ohito7.com/api</div>
    </div>
  </aside>
</template>

<script setup>
</script>

<style scoped>
.nav-item{display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px}
</style>
