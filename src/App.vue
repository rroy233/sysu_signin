<script setup>
import { NConfigProvider, NMessageProvider, NGlobalStyle, zhCN, dateZhCN } from 'naive-ui'
import Home from './views/Home.vue'

const themeOverrides = {
  common: {
    primaryColor: '#005f33',
    primaryColorHover: '#007a42',
    primaryColorPressed: '#004d2a',
    primaryColorSuppl: '#005f33'
  }
}
</script>

<template>
  <n-config-provider :theme-overrides="themeOverrides" :locale="zhCN" :date-locale="dateZhCN">
    <n-global-style />
    <n-message-provider>
      <Home />
    </n-message-provider>
  </n-config-provider>
</template>

<style>
/* Global styles are handled in style.css */
</style>
