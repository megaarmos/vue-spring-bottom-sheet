<script setup lang="ts">
import sheetStyles from '@douxcode/vue-spring-bottom-sheet/style.css?inline'
import { Sheet } from '@douxcode/vue-spring-bottom-sheet'
import { onMounted, ref } from 'vue'
import { containFocus } from '~/utils/containFocus'

const isOpen = defineModel<boolean>({ required: true })
const host = ref<HTMLElement | null>(null)
const shadowRoot = ref<ShadowRoot | null>(null)
const heading = ref<HTMLHeadingElement | null>(null)

const localStyles = `
:host {
  --vsbs-bg: #fff;
  --vsbs-text: #171717;
  --vsbs-backdrop-bg: rgb(15 18 22 / 48%);
  --vsbs-handle-bg: #c4c4c4;
  --vsbs-shadow: 0 -12px 36px rgb(0 0 0 / 16%);
  --vsbs-border-radius: 18px;
  --vsbs-max-width: 560px;
  --vsbs-z-index: 9999;
  color: #171717;
  color-scheme: light;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

button {
  font: inherit;
}

button:focus-visible,
[tabindex='0']:focus-visible,
h2:focus-visible {
  outline: 3px solid #1769aa;
  outline-offset: 3px;
}

.shadow-sheet-container {
  height: min(78dvh, 680px);
  max-height: calc(100dvh - 20px);
}

.shadow-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 4px;
}

.shadow-sheet-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.shadow-sheet-close {
  flex: 0 0 auto;
  min-height: 40px;
  padding: 0 15px;
  border: 1px solid #d8d8d8;
  border-radius: 999px;
  background: #fff;
  color: #171717;
  cursor: pointer;
}

.shadow-sheet-close:hover {
  background: #f3f3f3;
}

.shadow-box-list {
  display: grid;
  gap: 12px;
}

.shadow-box {
  display: grid;
  min-height: 148px;
  place-items: center;
  border: 1px solid #e5e5e5;
  border-radius: 14px;
  background: #f3f3f3;
  color: #202020;
  font-size: 28px;
  font-weight: 650;
  user-select: none;
}

@media (max-width: 600px) {
  .shadow-sheet-container {
    height: 82dvh;
    max-height: calc(100dvh - env(safe-area-inset-top) - 8px);
  }
}
`

onMounted(() => {
  if (!host.value) throw new Error('Shadow sheet host was not mounted.')
  shadowRoot.value = host.value.attachShadow({ mode: 'open' })
})
</script>

<template>
  <div ref="host" class="shadow-sheet-host" />

  <Teleport v-if="shadowRoot" :to="shadowRoot">
    <component :is="'style'">{{ sheetStyles }}{{ localStyles }}</component>
    <Sheet
      v-model="isOpen"
      :teleport-to="false"
      aria-labelledby="shadow-sheet-title"
      @open="heading?.focus({ preventScroll: true })"
    >
      <Sheet.Container class="shadow-sheet-container" @keydown="containFocus">
        <Sheet.Header>
          <div class="shadow-sheet-header">
            <h2 id="shadow-sheet-title" ref="heading" tabindex="-1">Shadow DOM</h2>
            <button class="shadow-sheet-close" type="button" @click="isOpen = false">Close</button>
          </div>
        </Sheet.Header>
        <Sheet.Content tabindex="0" aria-label="Scrollable list of 50 numbered boxes">
          <div class="shadow-box-list">
            <div v-for="box in 50" :key="box" class="shadow-box">{{ box }}</div>
          </div>
        </Sheet.Content>
      </Sheet.Container>
      <Sheet.Backdrop />
    </Sheet>
  </Teleport>
</template>
