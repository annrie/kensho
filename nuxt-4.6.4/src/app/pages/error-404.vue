<script setup lang="ts">
// ① nuxtation の記事のページと同じ書き方の 404
throw createError({
  statusCode: 404,
  statusMessage: 'ブログ記事が見つかりません',
})
</script>

<template>
  <div />
</template>
