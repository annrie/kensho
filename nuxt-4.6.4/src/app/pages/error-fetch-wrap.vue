<script setup lang="ts">
// ① $fetch の失敗を、受け取ったまま createError で包んで投げ直す
try {
  await $fetch('/api/boom')
}
catch (e) {
  throw createError(e as Error)
}
</script>

<template>
  <div />
</template>
