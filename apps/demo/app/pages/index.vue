<script setup lang="ts">
import { Sheet, type BottomSheetInstance } from '@douxcode/vue-spring-bottom-sheet'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

const examples = [
  {
    id: 'snap-points',
    title: 'Snap points',
    heading: 'Snap points',
    description: 'Drag between snap points, then scroll at full height.',
    icon: 'height',
  },
  {
    id: 'content-height',
    title: 'Use Content Height',
    heading: 'Content height',
    description: 'Sheet that has a dynamic content height.',
    icon: 'height',
  },
  {
    id: 'custom-styles',
    title: 'Custom Styles',
    heading: 'Custom styles',
    description: 'Sheet that has non-traditional bottom sheet styles.',
    icon: 'brush',
  },
  {
    id: 'scrollable',
    title: 'Scrollable',
    heading: 'Scrollable',
    description: 'Sheet that has scrollable content inside it.',
    icon: 'scroll',
  },
  {
    id: 'custom-scroller',
    title: 'Custom Scroller',
    heading: 'Custom Scroller',
    description: 'Sheet that has a custom scroller.',
    icon: 'scroll',
  },
  {
    id: 'avoid-keyboard',
    title: 'Avoid keyboard',
    heading: 'Avoid keyboard',
    description: 'A scrollable form that follows the visible viewport on mobile.',
    icon: 'keyboard',
  },
  {
    id: 'disable-drag',
    title: 'Disable drag',
    heading: 'Disable drag',
    description: 'Disable content drag for horizontal scrolling inside the sheet.',
    icon: 'lock',
  },
  {
    id: 'apple-music',
    title: 'Apple Music',
    heading: 'Apple Music',
    description: 'An album browser and an expandable player.',
    icon: 'music',
  },
  {
    id: 'apple-maps',
    title: 'Apple Maps',
    heading: 'Apple Maps',
    description: 'Search a map with a floating suggestions sheet.',
    icon: 'map',
  },
  {
    id: 'slack-message',
    title: 'Slack Message',
    heading: 'New Message',
    description: 'Search for a channel or conversation.',
    icon: 'message',
  },
  {
    id: 'a11y',
    title: 'Accessible Sheet',
    heading: 'Accessible Sheet',
    description: 'Focus stays inside the sheet and returns to the trigger on close.',
    icon: 'person',
  },
  {
    id: 'reduced-motion',
    title: 'Reduced Motion',
    heading: 'Reduced Motion',
    description: 'Sheet transitions are disabled for this example.',
    icon: 'motion',
  },
  {
    id: 'full-screen',
    title: 'Full screen',
    heading: 'FullScreen',
    description: 'Sheet that fills the entire screen.',
    icon: 'phone',
  },
] as const

const route = useRoute()
const selected = computed(() => examples.find((example) => example.id === route.query.example))
const id = computed(() => selected.value?.id)
const dark = computed(() => ['apple-music', 'apple-maps', 'slack-message'].includes(id.value ?? ''))
const isOpen = ref(false)
const closeButton = ref<HTMLButtonElement | null>(null)
const recipientInput = ref<HTMLInputElement | null>(null)
const launcher = ref<HTMLElement | null>(null)
const boxes = ref(1)
const playing = ref(false)
const songIndex = ref(0)
const position = ref(0)
const volume = ref(65)
const search = ref('')
const placeSearch = ref('')
const sheet = ref<BottomSheetInstance | null>(null)
const mapSnap = ref(1)
const mapSnapPoints = [0, 80, 0.5, 1]
const demoSnapPoints = [0, 0.25, 0.5, 1]
const notice = ref('')
const scrollPosition = ref('top')
const customText = ref('')
const viewportHeight = ref<number>()
const viewportTop = ref(0)
const showFloating = ref(false)
const songs = [
  'Gamification investor seed money',
  'Gen-z iPad',
  'Bandwidth influencer',
  'Paradigm shift',
  'Buzz entrepreneur',
  'Android disruptive',
  'Marketing rockstar',
  'Focus',
  'Gen-z return',
  'Accelerator ownership',
  'Termsheet iteration incubator',
  'Pivot seed',
]
const people = [
  'john',
  'hannah',
  'trevor',
  'greg',
  'mary',
  'gigi',
  'kendal',
  'mark',
  'fiona',
  'herman',
  'juno',
  'beatrice',
]
const recipients = computed(() =>
  people.filter((person) => person.includes(search.value.toLowerCase().trim())),
)
const places = [
  { name: 'Helsinki Central Station', address: 'Kaivokatu 1, 00100 Helsinki' },
  { name: 'Senate Square', address: 'Senaatintori, 00170 Helsinki' },
  { name: 'Suomenlinna', address: '00190 Helsinki' },
  { name: 'Market Square', address: 'Kauppatori, 00170 Helsinki' },
  { name: 'Temppeliaukio Church', address: 'Lutherinkatu 3, 00100 Helsinki' },
  { name: 'Kamppi Center', address: 'Urho Kekkosen katu 1, 00100 Helsinki' },
  { name: 'Finnish National Opera', address: 'Helsinginkatu 58, 00260 Helsinki' },
  { name: 'Ateneum Art Museum', address: 'Kaivokatu 2, 00100 Helsinki' },
  { name: 'Esplanadi Park', address: 'Pohjoisesplanadi, 00170 Helsinki' },
  { name: 'Hietaniemi Beach', address: 'Hietaranta, 00100 Helsinki' },
  { name: 'Stockmann Helsinki Center', address: 'Aleksanterinkatu 52, 00100 Helsinki' },
  { name: 'Kiasma Museum', address: 'Mannerheiminaukio 2, 00100 Helsinki' },
  { name: 'Kaivopuisto Park', address: 'Kaivopuisto, 00140 Helsinki' },
  { name: 'Helsinki Cathedral', address: 'Unioninkatu 29, 00170 Helsinki' },
  { name: 'Old Market Hall', address: 'Etelaranta 1, 00130 Helsinki' },
]
const suggestions = computed(() =>
  places.filter((place) =>
    `${place.name} ${place.address}`.toLowerCase().includes(placeSearch.value.toLowerCase()),
  ),
)
const fields = [
  { name: 'firstName', label: 'First name', type: 'text', autocomplete: 'given-name' },
  { name: 'lastName', label: 'Last name', type: 'text', autocomplete: 'family-name' },
  { name: 'profession', label: 'Profession', type: 'text', autocomplete: 'organization-title' },
  { name: 'email', label: 'Email', type: 'email', autocomplete: 'email' },
  { name: 'phone', label: 'Phone number', type: 'tel', autocomplete: 'tel' },
  { name: 'company', label: 'Company', type: 'text', autocomplete: 'organization' },
  { name: 'website', label: 'Website', type: 'url', autocomplete: 'url' },
  { name: 'message', label: 'Message', type: 'text', autocomplete: 'off' },
]
const paragraph =
  'Lorem, ipsum dolor sit amet consectetur adipisicing elit. Recusandae sint cupiditate eum quibusdam consequuntur quae! Rem error alias placeat aliquid qui facere dicta veniam tenetur suscipit? Quibusdam eos est similique excepturi officiis sequi maxime sunt blanditiis nulla aperiam rem cum totam eligendi eius voluptatem, dolores repellendus! Iste accusantium vero, sint ipsam dicta saepe laudantium blanditiis et corporis aliquid deleniti quae vitae nostrum, repellat illo explicabo accusamus odit pariatur ex. Placeat dolorum in laboriosam repudiandae maiores aut incidunt eos sequi consectetur, autem nihil.'

useHead({
  title: computed(() =>
    selected.value
      ? `${selected.value.title} | Vue Spring Bottom Sheet`
      : 'Vue Spring Bottom Sheet Playground',
  ),
})

function openSheet(event: MouseEvent) {
  if (event.currentTarget instanceof HTMLElement) launcher.value = event.currentTarget
  isOpen.value = true
}
function finish(message: string) {
  notice.value = message
  isOpen.value = false
}
function changeSong(delta: number) {
  songIndex.value = (songIndex.value + delta + songs.length) % songs.length
  position.value = 0
}
function selectSong(index: number) {
  songIndex.value = index
  position.value = 0
}
function shuffle() {
  changeSong(1 + Math.floor(Math.random() * (songs.length - 1)))
  playing.value = true
}
function opened() {
  scrollPosition.value = 'top'
  if (id.value === 'slack-message') recipientInput.value?.focus()
  else closeButton.value?.focus()
}
function snapMap(index: number) {
  sheet.value?.snapTo(Math.max(1, Math.min(index, 3)))
}
function cycleMapSnap() {
  snapMap(mapSnap.value === 3 ? 1 : mapSnap.value + 1)
}
function snapped(index: number) {
  if (id.value === 'apple-maps') mapSnap.value = index
}
function containFocus(event: KeyboardEvent) {
  if (
    id.value === 'apple-maps' ||
    event.key !== 'Tab' ||
    !(event.currentTarget instanceof HTMLElement)
  )
    return
  const controls = [
    ...event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not(:disabled), input, a[href], textarea, select, [tabindex="0"]',
    ),
  ].filter((element) => element.getClientRects().length > 0)
  const first = controls[0]
  const last = controls[controls.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
}
function updateScroll(event: Event) {
  if (!(event.target instanceof HTMLElement)) return
  const element = event.target
  scrollPosition.value =
    element.scrollTop <= 0
      ? 'top'
      : element.scrollTop + element.clientHeight >= element.scrollHeight - 1
        ? 'bottom'
        : 'middle'
}
function updateViewport() {
  viewportHeight.value = window.visualViewport?.height
  viewportTop.value = window.visualViewport?.offsetTop ?? 0
}
function updatePageScroll() {
  showFloating.value = window.scrollY > 200
}
watch(
  selected,
  () => {
    isOpen.value = id.value === 'apple-maps'
    playing.value = false
    notice.value = ''
    search.value = ''
    placeSearch.value = ''
    mapSnap.value = 1
    launcher.value = null
    showFloating.value = false
  },
  { immediate: true },
)
watch(isOpen, async (open) => {
  if (!open) {
    await nextTick()
    launcher.value?.focus()
  }
})
// Lock only while a modal is open; the Maps sheet remains non-modal.
watch([isOpen, id], ([open, example], _, onCleanup) => {
  if (!import.meta.client || !open || example === 'apple-maps') return
  const previous = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  onCleanup(() => {
    document.body.style.overflow = previous
  })
})
onMounted(() => {
  updateViewport()
  window.addEventListener('scroll', updatePageScroll, { passive: true })
  window.visualViewport?.addEventListener('resize', updateViewport)
  window.visualViewport?.addEventListener('scroll', updateViewport)
})
onUnmounted(() => {
  window.removeEventListener('scroll', updatePageScroll)
  window.visualViewport?.removeEventListener('resize', updateViewport)
  window.visualViewport?.removeEventListener('scroll', updateViewport)
})
</script>

<template>
  <main :class="['playground', { 'is-dark': dark }]" :inert="isOpen && id !== 'apple-maps'">
    <template v-if="!selected">
      <h1 class="sr-only">Vue Spring Bottom Sheet Playground</h1>
      <ul class="example-grid" aria-label="Bottom sheet examples">
        <li v-for="example in examples" :key="example.id">
          <NuxtLink class="example-tile" :to="{ query: { example: example.id } }">
            <DemoIcon :name="example.icon" /><span>{{ example.title }}</span>
          </NuxtLink>
        </li>
      </ul>
      <footer class="gallery-footer">
        Vue examples adapted from
        <a href="https://temzasse.github.io/react-modal-sheet/#/">React Modal Sheet</a>.<br />Shadow
        DOM is not implemented in this demo.
      </footer>
    </template>

    <div v-else-if="id === 'apple-music'" class="album-page">
      <NuxtLink class="back-link" to="/"><DemoIcon name="back" />Back</NuxtLink>
      <header class="album-header">
        <img
          src="/examples/album.jpg"
          alt="Canyon landscape album artwork"
          width="160"
          height="160"
        />
        <div>
          <h1>Gamification Burn Rate</h1>
          <p class="accent">Niche Market</p>
          <p class="muted">Indie Techno &middot; 2020</p>
          <span class="album-more" aria-hidden="true">&bull;&bull;&bull;</span>
        </div>
      </header>
      <div class="album-controls">
        <button @click="playing = !playing">
          <DemoIcon :name="playing ? 'pause' : 'play'" />{{ playing ? 'Pause' : 'Play' }}
        </button>
        <button @click="shuffle"><DemoIcon name="shuffle" />Shuffle</button>
      </div>
      <ol class="song-list">
        <li v-for="(song, index) in songs" :key="song">
          <button
            :aria-current="songIndex === index ? 'true' : undefined"
            @click="selectSong(index)"
          >
            <span>{{ index + 1 }}</span
            >{{ song }}
          </button>
        </li>
      </ol>
      <p class="playback-note" role="status">Interactive player demo &middot; no audio playback</p>
      <button class="mini-player" aria-label="Open music player" @click="openSheet">
        <img src="/examples/album.jpg" alt="" width="40" height="40" /><span>{{
          songs[songIndex]
        }}</span
        ><DemoIcon :name="playing ? 'pause' : 'play'" /><DemoIcon name="next" />
      </button>
    </div>

    <div v-else-if="id === 'slack-message'" class="workspace">
      <header class="workspace-header">
        <span class="workspace-logo" aria-hidden="true"><DemoIcon name="message" /></span>
        <h1>A11y Workspace</h1>
        <DemoIcon name="search" />
      </header>
      <NuxtLink class="back-link" to="/"><DemoIcon name="back" />Back</NuxtLink>
      <p v-if="notice" class="workspace-notice" role="status">{{ notice }}</p>
      <button class="compose-button" aria-label="New message" @click="openSheet">
        <DemoIcon name="edit" />
      </button>
    </div>

    <div v-else-if="id === 'apple-maps'" class="map-page">
      <NuxtLink v-if="!isOpen" class="back-link map-back" to="/"
        ><DemoIcon name="back" />Back</NuxtLink
      >
      <button v-if="!isOpen" class="map-open" @click="openSheet">
        <DemoIcon name="search" />Search places
      </button>
      <p class="map-caption">Illustrative map &middot; Helsinki suggestions</p>
    </div>

    <section v-else class="example-page">
      <NuxtLink class="back-link" to="/"><DemoIcon name="back" />Back</NuxtLink>
      <h1>{{ selected.heading }}</h1>
      <p class="example-description">{{ selected.description }}</p>
      <button class="button" @click="openSheet">Open sheet</button>
      <p class="page-notice" role="status">{{ notice }}</p>
      <article class="placeholder-article">
        <strong>Example content to make the page scrollable...</strong>
        <p v-for="item in 5" :key="item">{{ paragraph }}</p>
      </article>
      <button v-if="showFloating" class="button floating-open" @click="openSheet">
        Open sheet
      </button>
      <footer class="example-footer">
        Built with Vue Spring Bottom Sheet.<br /><a
          href="https://temzasse.github.io/react-modal-sheet/#/"
          >View the React examples</a
        >
      </footer>
    </section>
  </main>

  <ClientOnly v-if="selected">
    <Sheet
      ref="sheet"
      v-model="isOpen"
      :class="[
        'demo-overlay',
        { 'no-motion': id === 'reduced-motion', 'map-overlay': id === 'apple-maps' },
      ]"
      :aria-modal="id !== 'apple-maps'"
      aria-labelledby="sheet-title"
      :dismissible="id !== 'apple-maps'"
      :snap-points="
        id === 'apple-maps' ? mapSnapPoints : id === 'snap-points' ? demoSnapPoints : undefined
      "
      :initial-snap="id === 'apple-maps' ? 1 : 2"
      :expand-on-content-drag="id === 'apple-maps' || id === 'snap-points'"
      :style="
        id === 'avoid-keyboard' && viewportHeight
          ? { height: `${viewportHeight}px`, top: `${viewportTop}px`, bottom: 'auto' }
          : undefined
      "
      @open="opened"
      @snap="snapped"
    >
      <NuxtLink
        v-if="id === 'apple-maps'"
        class="back-link map-back"
        to="/"
        :tabindex="mapSnap === 3 ? -1 : 0"
        :style="{ pointerEvents: mapSnap === 3 ? 'none' : 'auto' }"
        ><DemoIcon name="back" />Back</NuxtLink
      >
      <Sheet.Container :class="['example-sheet', `sheet-${id}`]" @keydown="containFocus">
        <Sheet.Header :class="{ 'photo-header': id === 'custom-styles' }">
          <template v-if="id === 'apple-maps'" #handle>
            <button
              class="map-drag-handle"
              aria-label="Resize map sheet"
              aria-controls="map-results"
              :aria-expanded="mapSnap > 1"
              @click="cycleMapSnap"
              @keydown.up.prevent="snapMap(mapSnap + 1)"
              @keydown.down.prevent="snapMap(mapSnap - 1)"
              @keydown.home.prevent="snapMap(1)"
              @keydown.end.prevent="snapMap(3)"
            >
              <span />
            </button>
          </template>
          <div
            :class="[
              'sheet-heading',
              {
                'compact-heading': !['slack-message', 'apple-maps', 'custom-styles'].includes(
                  id ?? '',
                ),
              },
            ]"
          >
            <h2
              id="sheet-title"
              :class="{ 'sr-only': !['slack-message', 'apple-maps'].includes(id ?? '') }"
            >
              {{ selected.heading }}
            </h2>
            <button
              v-if="id !== 'apple-maps'"
              ref="closeButton"
              class="icon-button sheet-close"
              aria-label="Close sheet"
              @click="isOpen = false"
            >
              <DemoIcon name="close" />
            </button>
          </div>
          <div v-if="id === 'apple-maps'" class="map-search">
            <DemoIcon name="search" /><input
              v-model="placeSearch"
              aria-label="Search places"
              placeholder="Search places"
              @focus="snapMap(3)"
            /><span class="profile-badge" aria-hidden="true">J</span>
          </div>
          <div v-if="id === 'snap-points'" class="box-controls">
            <button class="button" @click="sheet?.snapTo(1)">25%</button>
            <button class="button" @click="sheet?.snapTo(2)">50%</button>
            <button class="button" @click="sheet?.snapTo(3)">Full height</button>
          </div>
        </Sheet.Header>
        <Sheet.Content
          :id="id === 'apple-maps' ? 'map-results' : undefined"
          :inert="id === 'apple-maps' && mapSnap === 1"
          :tabindex="
            [
              'scrollable',
              'full-screen',
              'reduced-motion',
              'content-height',
              'snap-points',
            ].includes(id ?? '')
              ? 0
              : undefined
          "
        >
          <div v-if="id === 'content-height'" class="box-list dynamic-boxes">
            <div class="box-controls">
              <button class="button" @click="isOpen = false">Close</button
              ><button class="button" @click="boxes++">Add box</button
              ><button
                class="button"
                :disabled="boxes === 0"
                @click="boxes = Math.max(0, boxes - 1)"
              >
                Remove box
              </button>
            </div>
            <div v-for="box in boxes" :key="box" class="numbered-box">{{ box - 1 }}</div>
          </div>
          <div
            v-else-if="
              ['scrollable', 'full-screen', 'reduced-motion', 'snap-points'].includes(id ?? '')
            "
            class="box-list"
          >
            <div v-for="box in 50" :key="box" class="numbered-box">{{ box }}</div>
          </div>
          <form
            v-else-if="id === 'custom-styles'"
            class="custom-form"
            @submit.prevent="finish(customText ? `Confirmed: ${customText}` : 'Confirmed.')"
          >
            <h2>Custom styles</h2>
            <p>
              This sheet has totally custom styles and its height is dynamic based on the size of
              its content.
            </p>
            <input v-model="customText" aria-label="Input field" placeholder="Input field" />
            <div class="custom-buttons">
              <button type="button" class="button button-secondary" @click="isOpen = false">
                Cancel</button
              ><button class="button" type="submit">Confirm</button>
            </div>
          </form>
          <div v-else-if="id === 'custom-scroller'" class="custom-scroller">
            <header><input aria-label="Focus me" placeholder="Focus me" /></header>
            <div
              class="inner-scroller"
              tabindex="0"
              aria-label="Numbered boxes"
              @scroll="updateScroll"
            >
              <div class="scroll-position">Scroll position: {{ scrollPosition }}</div>
              <div class="box-list">
                <div v-for="box in 10" :key="box" class="numbered-box">{{ box }}</div>
              </div>
            </div>
            <button class="scroller-close" @click="isOpen = false">Close</button>
          </div>
          <form
            v-else-if="id === 'avoid-keyboard'"
            class="keyboard-form"
            @submit.prevent="finish('Form submitted! Demo values are not sent to a server.')"
          >
            <input
              v-for="field in fields"
              :key="field.name"
              :aria-label="field.label"
              :name="field.name"
              :placeholder="field.label"
              :type="field.type"
              :autocomplete="field.autocomplete"
              :enterkeyhint="field.name === 'message' ? 'done' : 'next'"
            /><button class="button">Submit</button>
          </form>
          <div v-else-if="id === 'disable-drag'" class="horizontal-demo">
            <p>Swipe horizontally to scroll. Drag the handle to dismiss.</p>
            <div class="horizontal-boxes" tabindex="0" aria-label="Horizontal numbered boxes">
              <div v-for="box in 20" :key="box" class="numbered-box">{{ box - 1 }}</div>
            </div>
          </div>
          <div v-else-if="id === 'apple-music'" class="player">
            <img
              class="player-artwork"
              src="/examples/album.jpg"
              alt="Canyon landscape album artwork"
              width="300"
              height="300"
            />
            <div class="player-song">
              <div>
                <h2>{{ songs[songIndex] }}</h2>
                <p class="accent">Niche Market</p>
              </div>
              <span class="album-more" aria-hidden="true">&bull;&bull;&bull;</span>
            </div>
            <label class="timeline"
              ><span class="sr-only">Track position</span
              ><input v-model.number="position" type="range" min="0" max="240" /><span
                class="track-times"
                ><span
                  >{{ Math.floor(position / 60) }}:{{
                    String(position % 60).padStart(2, '0')
                  }}</span
                ><span
                  >-{{ Math.floor((240 - position) / 60) }}:{{
                    String((240 - position) % 60).padStart(2, '0')
                  }}</span
                ></span
              ></label
            >
            <div class="player-controls">
              <button class="icon-button" aria-label="Previous song" @click="changeSong(-1)">
                <DemoIcon name="previous" /></button
              ><button
                class="icon-button"
                :aria-label="playing ? 'Pause' : 'Play'"
                :aria-pressed="playing"
                @click="playing = !playing"
              >
                <DemoIcon :name="playing ? 'pause' : 'play'" /></button
              ><button class="icon-button" aria-label="Next song" @click="changeSong(1)">
                <DemoIcon name="next" />
              </button>
            </div>
            <label class="volume-control"
              ><DemoIcon name="volume" /><span class="sr-only">Volume</span
              ><input v-model.number="volume" type="range" min="0" max="100" /><span
                >{{ volume }}%</span
              ></label
            >
            <p class="playback-note" role="status">
              {{ playing ? 'Playing' : 'Paused' }} &middot; interactive demo, no audio
            </p>
          </div>
          <div v-else-if="id === 'slack-message'" class="new-message">
            <label class="recipient-search"
              ><span>To:</span
              ><input
                ref="recipientInput"
                v-model="search"
                placeholder="Search for a channel or conversation"
            /></label>
            <ul class="people-list">
              <li v-for="person in recipients" :key="person">
                <button @click="finish(`New conversation with ${person}.`)">
                  <span
                    class="person-avatar"
                    :style="{
                      backgroundColor: ['#67576c', '#48675b', '#81624c'][
                        people.indexOf(person) % 3
                      ],
                    }"
                    >{{ person.slice(0, 1).toUpperCase() }}</span
                  ><strong>{{ person }}</strong
                  ><span
                    :class="['person-status', { online: people.indexOf(person) % 2 === 0 }]"
                    :aria-label="people.indexOf(person) % 2 === 0 ? 'Online' : 'Offline'"
                  ></span
                  ><span class="muted">{{ person }}</span>
                </button>
              </li>
            </ul>
            <p v-if="!recipients.length" class="empty-state" role="status">
              No conversations found.
            </p>
          </div>
          <div v-else-if="id === 'apple-maps'" class="map-results">
            <div class="map-results-heading">
              <h3>Suggestions</h3>
            </div>
            <ul>
              <li v-for="(place, index) in suggestions" :key="place.name">
                <button @click="notice = place.name">
                  <span
                    class="place-icon"
                    :style="{
                      backgroundColor: ['#ffe6e6', '#f5f5f5', '#f4e6a1', '#ffe4d6'][index % 4],
                    }"
                    ><DemoIcon name="pin" /></span
                  ><span
                    ><strong>{{ place.name }}</strong
                    ><span>{{ place.address }}</span></span
                  >
                </button>
              </li>
            </ul>
            <p v-if="!suggestions.length" class="empty-state">No matching places.</p>
            <p class="map-selection" role="status">{{ notice }}</p>
          </div>
          <form v-else class="accessible-form" @submit.prevent="finish('Preferences saved.')">
            <p>
              Tab through the controls. Press Escape to close and return focus to the open button.
            </p>
            <label>Display name<input name="displayName" autocomplete="nickname" required /></label
            ><label class="checkbox-label"
              ><input type="checkbox" name="notifications" />Enable notifications</label
            ><button class="button">Save preferences</button>
          </form>
        </Sheet.Content>
      </Sheet.Container>
      <Sheet.Backdrop v-if="id !== 'apple-maps'" />
    </Sheet>
  </ClientOnly>
</template>
