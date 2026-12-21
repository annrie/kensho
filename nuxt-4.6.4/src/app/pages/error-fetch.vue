<script setup lang="ts">
// ① API が createError で返したエラーを、ページでは $fetch の失敗のまま投げる
await $fetch('/api/boom')
</script>

<template>
  <div />
</template>
