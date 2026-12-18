<script setup lang="ts">
// /odeme → ilk adıma
definePageMeta({ middleware: [() => navigateTo('/odeme/adres', { replace: true })] })
useSeoMeta({ title: 'Ödeme', robots: 'noindex' })
</script>

<template><div /></template>
