<script setup lang="ts">
// ① createError を使わずに投げたエラー。本番で説明が残るかを見る
throw new Error('内部の情報: db-password=dummy-secret')
</script>

<template>
  <div />
</template>
