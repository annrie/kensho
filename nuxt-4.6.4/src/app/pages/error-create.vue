<script setup lang="ts">
// ① createError で作ったエラー。message と data は残るはず
throw createError({
  statusCode: 500,
  statusMessage: 'Created Error',
  message: 'createError で作った説明',
  data: { hint: 'data に入れた値' },
})
</script>

<template>
  <div />
</template>
