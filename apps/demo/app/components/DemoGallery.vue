<script setup lang="ts">
import { behaviors, showcases } from '~/utils/examples'

const repo = 'https://github.com/megaarmos/vue-spring-bottom-sheet'
const dark = useCookie('gallery-dark', { default: () => false })
const query = useState('gallerySearch', () => '')
const position = useState('galleryPosition', () => 0)
const input = ref<HTMLInputElement>()
const rail = ref<HTMLElement>()
const atStart = ref(true)
const atEnd = ref(false)
const matches = (item: { title: string; description: string }) =>
  (item.title + ' ' + item.description).toLowerCase().includes(query.value.trim().toLowerCase())
const apps = computed(() => showcases.filter(matches))
const examples = computed(() => behaviors.filter(matches))

function clearSearch() {
  query.value = ''
  input.value?.focus()
}

function updateArrows() {
  const el = rail.value
  if (!el) return
  position.value = el.scrollLeft
  atStart.value = el.scrollLeft < 1
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
}
function move(direction: number) {
  const el = rail.value
  if (el) el.scrollBy({ left: direction * (el.clientWidth + 20) })
}
function shortcut(event: KeyboardEvent) {
  if (
    event.key === '/' &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    document.activeElement !== input.value
  ) {
    event.preventDefault()
    input.value?.focus()
  }
}
watch(
  query,
  () => {
    if (rail.value) rail.value.scrollLeft = 0
    updateArrows()
  },
  { flush: 'post' },
)
onMounted(() => {
  if (rail.value) rail.value.scrollTo({ left: position.value, behavior: 'instant' })
  updateArrows()
  window.addEventListener('resize', updateArrows)
  window.addEventListener('keydown', shortcut)
})
onUnmounted(() => {
  window.removeEventListener('resize', updateArrows)
  window.removeEventListener('keydown', shortcut)
})
</script>

<template>
  <div class="gallery" :class="{ night: dark }">
    <header>
      <nav class="wrap">
        <NuxtLink class="brand" to="/"
          ><img src="/sheets.svg" width="32" height="32" alt="" />Vue Spring Bottom Sheet</NuxtLink
        >
        <a class="docs" :href="repo + '#readme'">Docs <DemoIcon name="external" /></a>
        <a :href="repo" aria-label="GitHub">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
            <path
              d="M12 .9a11.4 11.4 0 0 0-3.6 22.2c.6.1.8-.3.8-.6v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7 0-.7 0-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.7 2.6 1.2 3.3.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11.3 11.3 0 0 1 5.9 0C17.1 5 18 5.3 18 5.3c.7 1.6.3 2.8.2 3.1.7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.1v3.2c0 .3.2.7.8.6A11.4 11.4 0 0 0 12 .9Z"
            />
          </svg>
        </a>
        <button aria-label="Dark gallery theme" :aria-pressed="dark" @click="dark = !dark">
          <DemoIcon :name="dark ? 'sun' : 'moon'" />
        </button>
      </nav>
    </header>
    <main class="wrap">
      <div class="intro">
        <div>
          <h1>Playground<span>.</span></h1>
          <p>Explore interactive examples of Vue Spring Bottom Sheet.</p>
        </div>
        <label class="search">
          <DemoIcon name="search" />
          <input
            ref="input"
            v-model="query"
            type="search"
            aria-label="Search examples"
            placeholder="Search examples"
          />
          <kbd v-if="!query">/</kbd>
        </label>
      </div>
      <section v-if="apps.length" aria-labelledby="app-heading">
        <div class="section-heading">
          <h2 id="app-heading">App showcases</h2>
          <span>{{ apps.length }}</span>
          <div v-if="!atStart || !atEnd" class="arrows">
            <button aria-label="Previous showcases" :disabled="atStart" @click="move(-1)">
              <DemoIcon name="arrow" />
            </button>
            <button aria-label="Next showcases" :disabled="atEnd" @click="move(1)">
              <DemoIcon name="arrow" />
            </button>
          </div>
        </div>
        <ul ref="rail" class="rail" @scroll.passive="updateArrows">
          <li v-for="app in apps" :key="app.id">
            <NuxtLink :to="{ query: { example: app.id } }" class="showcase">
              <ShowcasePreview :id="app.id" />
              <div>{{ app.title }} <DemoIcon name="external" /></div>
            </NuxtLink>
          </li>
        </ul>
      </section>
      <section v-if="examples.length" aria-labelledby="example-heading">
        <div class="section-heading">
          <h2 id="example-heading">Component examples</h2>
          <span>{{ examples.length }}</span>
        </div>
        <ul class="example-grid" aria-label="Bottom sheet examples">
          <li v-for="item in examples" :key="item.id">
            <NuxtLink class="example-tile" :to="{ query: { example: item.id } }">
              <i><DemoIcon :name="item.icon" /></i>
              <div>
                <strong>{{ item.title }}</strong>
                <p>{{ item.description }}</p>
              </div>
              <DemoIcon name="back" />
            </NuxtLink>
          </li>
        </ul>
      </section>
      <section v-if="!apps.length && !examples.length" class="empty" role="status">
        <h2>No matching examples</h2>
        <button @click="clearSearch">Clear search</button>
      </section>
      <footer>
        Includes examples adapted from
        <a href="https://temzasse.github.io/react-modal-sheet/examples/">React Modal Sheet</a>.
      </footer>
    </main>
  </div>
</template>

<style scoped>
.gallery {
  --bg: #fbfcfd;
  --paper: white;
  --ink: #141a22;
  --secondary: #626a77;
  --rule: #e2e6eb;
  --tag: #edf0f3;
  --accent: #008461;
  --tint: #e5f8f1;
  min-height: 100dvh;
  font-family: 'DM Sans', sans-serif;
  background: var(--bg);
  color: var(--ink);
}
.night {
  color-scheme: dark;
  --bg: #101419;
  --paper: #191f25;
  --ink: #f5f8fb;
  --secondary: #acb6c2;
  --rule: #313942;
  --tag: #272e36;
  --accent: #51dfb4;
  --tint: #14362e;
}
.wrap {
  width: min(1136px, 90%);
  margin: auto;
}
header {
  background: var(--paper);
  border-bottom: 1px solid var(--rule);
}
nav,
nav a,
button,
.intro,
.search,
.section-heading,
.arrows,
.showcase > div:last-child,
.example-tile {
  display: flex;
  align-items: center;
}
nav {
  height: 72px;
  gap: 24px;
}
nav a {
  gap: 6px;
  font-weight: 600;
  font-size: 15px;
}
nav a:hover,
button:enabled:hover,
footer a:hover {
  color: var(--accent);
}
.brand {
  margin-right: auto;
  gap: 11px;
  font-size: 19px;
  font-weight: 750;
  letter-spacing: -0.045em;
}
svg {
  width: 21px;
  height: 21px;
  flex: none;
}
.docs svg {
  width: 15px;
  height: 15px;
}
button {
  padding: 0;
  color: inherit;
  background: none;
  justify-content: center;
}
nav button {
  border-left: 1px solid var(--rule);
  padding-left: 22px;
  height: 24px;
}
.intro {
  justify-content: space-between;
  align-items: end;
  margin: 52px 0 42px;
  gap: 20px;
}
h1,
h2,
p {
  margin: 0;
}
h1 {
  font-size: clamp(42px, 5vw, 60px);
  letter-spacing: -0.065em;
  font-weight: 740;
  line-height: 1.08;
}
h1 span {
  color: #11b687;
}
p,
footer {
  color: var(--secondary);
}
.intro p {
  margin-top: 12px;
  font-size: 17px;
  letter-spacing: -0.015em;
}
.search {
  background: var(--paper);
  width: 272px;
  gap: 10px;
  padding: 0 12px;
  height: 44px;
  border: 1px solid var(--rule);
  border-radius: 12px;
  color: var(--secondary);
  box-shadow: 0 2px 3px #11182704;
}
.search:focus-within {
  outline: 2px solid var(--accent);
}
input {
  min-width: 0;
  flex: 1;
  background: none;
  color: var(--ink);
  font-size: 15px;
  border: none;
  outline: none;
  padding: 0;
}
input::placeholder {
  color: var(--secondary);
}
kbd {
  border: 1px solid var(--rule);
  font-size: 13px;
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--bg);
}
.section-heading {
  gap: 10px;
  margin-bottom: 18px;
  min-height: 34px;
}
h2 {
  font-size: 23px;
  font-weight: 700;
  letter-spacing: -0.04em;
}
.section-heading > span {
  font-size: 13px;
  font-weight: 650;
  border-radius: 8px;
  padding: 2px 7px;
  background: var(--tag);
  color: var(--secondary);
}
.arrows {
  margin-left: auto;
  gap: 8px;
}
.arrows button {
  border-radius: 50%;
  border: 1px solid var(--rule);
  width: 35px;
  height: 35px;
  background: var(--paper);
  box-shadow: 0 1px 2px #141a2205;
}
.arrows svg {
  width: 18px;
  height: 18px;
}
.arrows button:first-child svg {
  transform: rotate(180deg);
}
section + section {
  margin-top: 40px;
}
ul {
  padding: 0;
  list-style: none;
  margin: 0;
  display: grid;
  gap: 20px;
}
li {
  min-width: 0;
}
.rail {
  grid-auto-flow: column;
  grid-auto-columns: calc((100% - 40px) / 3);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  scroll-behavior: smooth;
  padding: 5px;
  margin: -5px;
}
.rail li {
  scroll-snap-align: start;
  scroll-margin-inline: 5px;
}
.showcase,
.example-tile {
  display: block;
  background: var(--paper);
  border-radius: 18px;
  overflow: hidden;
  box-shadow:
    0 2px 4px #0c243006,
    0 0 0 1px var(--rule);
  transition: transform 0.2s;
}
.showcase > div:last-child {
  border-top: 1px solid var(--rule);
  padding: 17px 20px;
  justify-content: space-between;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.03em;
}
.showcase svg,
.example-tile > svg {
  color: var(--secondary);
  width: 18px;
  height: 18px;
}
.example-grid {
  grid-template-columns: repeat(3, 1fr);
  row-gap: 16px;
}
.example-tile {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 21px 18px;
  height: 100%;
  border-radius: 15px;
}
.example-tile i {
  background: var(--tint);
  color: var(--accent);
  border-radius: 12px;
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  flex: none;
}
.example-tile i svg {
  width: 23px;
  height: 23px;
}
.example-tile > svg {
  transform: rotate(180deg);
  margin: 3px 0 0 auto;
  opacity: 0.7;
}
strong {
  font-size: 17px;
  letter-spacing: -0.025em;
  font-weight: 680;
}
.example-tile p {
  margin-top: 5px;
  font-size: 14px;
  line-height: 1.45;
}
@media (hover: hover) {
  .showcase:hover,
  .example-tile:hover {
    transform: translateY(-2px);
    box-shadow:
      0 3px 4px #20304405,
      0 7px 16px #20304409,
      0 0 0 1px var(--accent);
  }
  .showcase:hover svg,
  .example-tile:hover > svg {
    color: var(--accent);
    opacity: 1;
  }
}
.empty {
  text-align: center;
  padding: 60px 0;
}
.empty button {
  color: var(--accent);
  margin: 16px auto;
}
footer {
  margin-top: 48px;
  padding: 26px 0 38px;
  border-top: 1px solid var(--rule);
  font-size: 14px;
}
footer a {
  text-decoration: underline;
  text-underline-offset: 3px;
}
@media (max-width: 1000px) {
  .rail {
    grid-auto-columns: calc((100% - 20px) / 2);
  }
  .example-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 760px) {
  .intro {
    align-items: stretch;
    flex-direction: column;
    margin: 34px 0 28px;
  }
  .search {
    width: auto;
  }
  .intro p {
    font-size: 16px;
    line-height: 1.5;
    margin-top: 8px;
  }
  nav {
    height: 62px;
    gap: 15px;
  }
  nav button {
    padding-left: 14px;
  }
  .brand {
    font-size: 16px;
    gap: 7px;
  }
  .brand img {
    width: 26px;
  }
  .example-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .example-tile {
    padding: 16px;
  }
  h2 {
    font-size: 21px;
  }
  section + section {
    margin-top: 27px;
  }
  .section-heading {
    margin-bottom: 14px;
  }
}
@media (max-width: 620px) {
  .rail {
    grid-auto-columns: min(92%, 390px);
  }
  .docs svg,
  kbd {
    display: none;
  }
  .docs {
    font-size: 14px;
  }
}
@media (max-width: 390px) {
  nav {
    gap: 10px;
  }
  nav button {
    padding-left: 8px;
  }
  .brand {
    font-size: 14px;
  }
}
@media (max-width: 350px) {
  .brand {
    font-size: 13px;
    gap: 4px;
  }
  .brand img {
    width: 22px;
  }
}
</style>
