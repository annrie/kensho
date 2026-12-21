<script setup lang="ts">
import type { FetchError } from 'ofetch'

// ① $fetch の失敗から、見せてよい値だけを選んで createError を投げ直す
try {
  await $fetch('/api/boom')
}
catch (e) {
  const err = e as FetchError<{ message?: string }>
  throw createError({
    statusCode: err.statusCode,
    message: err.data?.message,
  })
}
</script>

<template>
  <div />
</template>
