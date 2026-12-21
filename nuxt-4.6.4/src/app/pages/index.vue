<template>
  <ul>
    <li><a href="/error-plain">new Error を投げる</a></li>
    <li><a href="/error-create">createError を投げる</a></li>
    <li><a href="/error-404">createError で 404</a></li>
    <li><a href="/error-fetch">$fetch の失敗をそのまま投げる</a></li>
    <li><a href="/error-fetch-wrap">$fetch の失敗を createError(e) で包む</a></li>
    <li><a href="/error-fetch-pick">$fetch の失敗から値を選んで createError</a></li>
  </ul>
</template>
