<script setup lang="ts">
import { Sheet, type BottomSheetInstance } from '@douxcode/vue-spring-bottom-sheet'

const sheet = ref<BottomSheetInstance>()
const snap = ref(1)
const saved = ref(false)
const boathouse = ref(false)
const planned = ref<string[]>([])
const stops = [
  {
    time: '08:00',
    name: 'Walk the lakeside trail',
    detail: 'Follow the eastern shore to the first lookout.',
    duration: 90,
  },
  {
    time: '10:00',
    name: 'Row across the lake',
    detail: 'Pick up a wooden boat at the boathouse.',
    duration: 45,
  },
  {
    time: '11:30',
    name: 'Picnic on the shore',
    detail: 'Stop at the little beach beneath the pines.',
    duration: 60,
  },
  {
    time: '13:00',
    name: 'Photograph the peaks',
    detail: 'Head for the viewpoint opposite the hotel.',
    duration: 30,
  },
  {
    time: '14:00',
    name: 'Visit the chapel',
    detail: 'Take the forest path to the small stone chapel.',
    duration: 30,
  },
  {
    time: '15:00',
    name: 'Coffee on the terrace',
    detail: 'Finish the loop with apple strudel and espresso.',
    duration: 45,
  },
]
const duration = computed(() =>
  stops.reduce((sum, stop) => sum + (planned.value.includes(stop.name) ? stop.duration : 0), 0),
)
</script>

<template>
  <main class="trip">
    <img src="/examples/lake.webp" alt="Boats on Lago di Braies" />
    <img
      src="/examples/boathouse.webp"
      alt="Lakeside boathouse"
      :class="{ visible: boathouse }"
      :aria-hidden="!boathouse"
    />
    <nav>
      <NuxtLink class="back-link" to="/"><DemoIcon name="back" />Back</NuxtLink>
      <button @click="boathouse = !boathouse" aria-label="Change lake photo">
        {{ boathouse ? 2 : 1 }} / 2 <DemoIcon name="arrow" />
      </button>
    </nav>
  </main>
  <ClientOnly>
    <Sheet
      ref="sheet"
      class="trip-overlay"
      :model-value="true"
      :dismissible="false"
      :aria-modal="false"
      aria-labelledby="trip-title"
      :snap-points="[122, 0.66, 1]"
      :initial-snap="1"
      @snap="snap = $event"
    >
      <Sheet.Container class="trip-sheet">
        <Sheet.Header>
          <template #handle>
            <button
              class="handle"
              aria-label="Resize itinerary"
              :aria-expanded="snap === 2"
              @click="sheet?.snapTo((snap + 1) % 3)"
              @keydown.up.prevent="sheet?.snapTo(Math.min(2, snap + 1))"
              @keydown.down.prevent="sheet?.snapTo(Math.max(0, snap - 1))"
            >
              <span />
            </button>
          </template>
          <div class="place">
            <div>
              <h1 id="trip-title">Lago di Braies</h1>
              <p><DemoIcon name="pin" />Dolomites, Italy</p>
            </div>
            <button
              class="icon-button"
              aria-label="Save destination"
              :aria-pressed="saved"
              @click="saved = !saved"
            >
              <DemoIcon name="heart" />
            </button>
          </div>
        </Sheet.Header>
        <Sheet.Content :inert="snap === 0">
          <p class="intro">
            Spend a day by the lake. Choose from six stops along the shore and build your own
            itinerary.
          </p>
          <h2>Choose your stops</h2>
          <label v-for="stop in stops" :key="stop.name">
            <time>{{ stop.time }}</time>
            <span
              ><strong>{{ stop.name }}</strong
              ><small>{{ stop.detail }} &middot; {{ stop.duration }} min</small></span
            >
            <input type="checkbox" v-model="planned" :value="stop.name" :aria-label="stop.name" />
          </label>
        </Sheet.Content>
        <Sheet.Footer v-if="snap !== 0">
          <button class="plan" @click="sheet?.snapTo(snap === 2 ? 1 : 2)">
            {{ snap === 2 ? 'Collapse itinerary' : 'Plan your day' }}
            <span v-if="planned.length" aria-live="polite"
              >{{ planned.length }} {{ planned.length === 1 ? 'stop' : 'stops' }} &middot;
              {{ duration }} min</span
            >
            <DemoIcon v-else name="arrow" />
          </button>
        </Sheet.Footer>
      </Sheet.Container>
    </Sheet>
  </ClientOnly>
</template>
<style scoped>
.trip,
:global(.trip-overlay) {
  font-family: 'DM Sans', sans-serif;
}
.trip {
  position: relative;
  height: 100dvh;
  background: #195952;
}
.trip img {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 64%;
  transition: opacity 0.45s;
}
.trip img + img:not(.visible) {
  opacity: 0;
}
nav,
.place,
.plan {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
nav {
  position: relative;
  max-width: 920px;
  margin: auto;
  padding: max(18px, env(safe-area-inset-top)) 18px 0;
}
nav a,
nav button {
  background: #112d30a8;
  color: white;
  border-radius: 24px;
  backdrop-filter: blur(10px);
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 10px 16px;
}
svg {
  width: 18px;
  height: 18px;
}
:global(.trip-overlay) {
  top: 80px;
  pointer-events: none;
  --vsbs-max-width: 540px;
  --vsbs-border-radius: 30px;
  --vsbs-text: #142a2b;
}
.trip-sheet {
  pointer-events: auto;
}
/* The itinerary stays visible and scrollable at every snap, not only when expanded. */
.trip-sheet :deep(.vue-spring-bottom-sheet__content) {
  overflow-y: auto !important;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #c4d3d1 transparent;
}
.handle {
  display: grid;
  place-items: center;
  background: none;
  padding: 0;
  width: 80px;
  height: 22px;
  margin: -6px auto;
  cursor: grab;
}
.handle span {
  background: #bcc7c6;
  width: 42px;
  height: 5px;
  border-radius: 8px;
}
.place p,
.intro,
small {
  color: #586b6c;
  line-height: 1.5;
}
h1,
h2,
p {
  margin: 0;
}
h1 {
  font-size: clamp(26px, 6vw, 32px);
  letter-spacing: -0.05em;
}
h2 {
  font-size: 22px;
  letter-spacing: -0.035em;
}
.place p {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 3px;
}
.place button {
  background: #eff5f4;
}
.place button[aria-pressed='true'] svg {
  fill: currentColor;
  color: #df4747;
}
.intro {
  margin: 6px 0 20px;
  text-wrap: pretty;
}
@media (max-width: 360px) {
  .intro {
    font-size: 14px;
  }
}
label {
  padding: 18px 0;
  display: flex;
  align-items: baseline;
  gap: 14px;
  cursor: pointer;
}
label + label {
  border-top: 1px solid #dfebea;
}
time {
  font-weight: 700;
  font-size: 14px;
  color: #087468;
}
small {
  display: block;
  font-size: 14px;
  margin-top: 4px;
}
input {
  flex: none;
  margin: auto 0 auto auto;
  width: 22px;
  height: 22px;
  accent-color: #087468;
}
.plan {
  padding: 15px 18px;
  border-radius: 16px;
  background: #08665f;
  color: #fff;
  font-weight: 650;
  width: 100%;
  gap: 8px;
}
.plan span {
  font-size: 14px;
  font-weight: 450;
}
@media (max-height: 430px) {
  .place p,
  .intro {
    display: none;
  }
  h1 {
    font-size: 24px;
  }
  .plan {
    padding-block: 10px;
  }
  :global(.trip-overlay .vue-spring-bottom-sheet__footer) {
    padding-block: 6px max(8px, env(safe-area-inset-bottom));
  }
}
</style>
