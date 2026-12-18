<script setup lang="ts">
// Hesap şablonu: varsayılan site iskeleti + solda hesap menüsü (iç içe layout)
const route = useRoute()
const { user, logout } = useAuth()
</script>

<template>
  <NuxtLayout name="default">
    <div class="container lacc">
      <OrganismsAccountSidebar :user="user" :active="route.path" @logout="logout" />
      <section class="lacc__content"><slot /></section>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.lacc { display: grid; grid-template-columns: 260px 1fr; gap: 24px; padding-top: 24px; padding-bottom: 24px; }
.lacc__content { min-width: 0; }
@media (max-width: 860px) { .lacc { grid-template-columns: 1fr; } }
</style>
