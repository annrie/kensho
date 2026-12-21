<script setup lang="ts">
import type { NuxtError } from '#app'

// エラーページに届いた値を、そのまま画面に出す
const props = defineProps<{ error: NuxtError }>()
const shown = computed(() => JSON.stringify({
  statusCode: props.error?.statusCode,
  statusMessage: props.error?.statusMessage,
  message: props.error?.message,
  data: props.error?.data,
}, null, 2))
</script>

<template>
  <pre id="err">{{ shown }}</pre>
</template>
