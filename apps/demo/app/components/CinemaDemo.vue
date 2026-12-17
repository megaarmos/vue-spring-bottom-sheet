<script setup lang="ts">
import { Sheet } from '@douxcode/vue-spring-bottom-sheet'
import { computed, nextTick, ref } from 'vue'
import { containFocus } from '~/utils/containFocus'

interface Showtime {
  id: string
  time: string
  format: string
}
interface Seat {
  id: string
  label: string
  number: number
  price: number
  unavailable: boolean
  aisle: boolean
}

const showtimes = [
  { id: '1230', time: '12:30', format: 'Standard' },
  { id: '1610', time: '16:10', format: 'IMAX' },
  { id: '1945', time: '19:45', format: 'Dolby Atmos' },
  { id: '2230', time: '22:30', format: 'Standard' },
] as const
const rows = ['A', 'B', 'C', 'D', 'E', 'F']
const unavailable = new Set(['A8', 'B4', 'B5', 'C7', 'D2', 'D9', 'E3', 'E8', 'E9', 'F5'])
const priceFor = (rowIndex: number) => (rowIndex < 2 ? 12 : rowIndex < 4 ? 16 : 20)
const seatRows = rows.map((row, rowIndex) => ({
  row,
  seats: Array.from({ length: 10 }, (_, index): Seat => {
    const number = index + 1
    const id = `${row}${number}`
    return {
      id,
      label: `Seat ${id}, row ${row}`,
      number,
      price: priceFor(rowIndex),
      unavailable: unavailable.has(id),
      aisle: number === 6,
    }
  }),
}))
const allSeats = seatRows.flatMap(({ seats }) => seats)

const showtime = ref<Showtime>(showtimes[2])
const selectedSeats = ref<string[]>([])
const { isOpen, sheetTitle, openSheet } = useDemoSheet()
const ticket = ref<{ showtime: Showtime; seats: string[]; total: number } | null>(null)
const ticketSummary = ref<HTMLElement>()

const selectedSeatList = computed(() =>
  allSeats.filter((seat) => selectedSeats.value.includes(seat.id)),
)
const total = computed(() => selectedSeatList.value.reduce((sum, seat) => sum + seat.price, 0))

function changeShowtime() {
  selectedSeats.value = []
  ticket.value = null
}
function toggleSeat(id: string) {
  selectedSeats.value = selectedSeats.value.includes(id)
    ? selectedSeats.value.filter((seat) => seat !== id)
    : [...selectedSeats.value, id]
}
function confirmSeats() {
  if (!selectedSeatList.value.length) return
  ticket.value = {
    showtime: showtime.value,
    seats: selectedSeatList.value.map((seat) => seat.id),
    total: total.value,
  }
  selectedSeats.value = []
  isOpen.value = false
  nextTick(() => ticketSummary.value?.scrollIntoView({ block: 'nearest' }))
}
</script>

<template>
  <main class="cinema" :inert="isOpen">
    <div class="inner">
      <section class="hero">
        <img
          class="hero-art"
          src="/examples/orbit.webp"
          alt="A sunlit ringed exoplanet above deep space with a lone spacecraft near its outer rings"
        />
        <NuxtLink class="back-link back" data-testid="cinema-back" to="/"
          ><DemoIcon name="back" />Back</NuxtLink
        >
        <div class="hero-copy">
          <p class="eyebrow">Now showing · Sci-fi adventure</p>
          <h1>Orbit</h1>
          <p class="tagline">A lone pilot. One failing ship. A planet that remembers her name.</p>
        </div>
      </section>

      <div class="body">
        <ul class="meta" aria-label="Film details">
          <li>PG-13</li>
          <li>2h 18m</li>
          <li class="rating"><DemoIcon name="star" />8.7</li>
          <li>Subtitled</li>
        </ul>
        <p class="synopsis">
          Stranded above a ringed world, pilot Mara Venn races a decaying orbit to send one last
          signal home — before the planet's storms reach her ship.
        </p>

        <section class="showtimes-section" aria-labelledby="showtime-heading">
          <div class="section-head">
            <h2 id="showtime-heading">Showtimes</h2>
            <p class="hint">Today · Screen 4</p>
          </div>
          <div class="times" role="radiogroup" aria-labelledby="showtime-heading">
            <label v-for="item in showtimes" :key="item.id" class="time">
              <input
                v-model="showtime"
                type="radio"
                name="cinema-showtime"
                :value="item"
                :data-testid="`showtime-${item.id}`"
                class="sr-only"
                @change="changeShowtime"
              />
              <span class="time-top">
                <strong>{{ item.time }}</strong>
                <span class="time-dot" aria-hidden="true" />
              </span>
              <span class="time-format">{{ item.format }}</span>
            </label>
          </div>
        </section>

        <button
          class="choose"
          data-testid="cinema-choose-seats"
          aria-haspopup="dialog"
          :aria-expanded="isOpen"
          @click="openSheet"
        >
          <span>Choose seats</span>
          <span class="choose-when">{{ showtime.time }} · {{ showtime.format }}</span>
        </button>
        <p class="demo-note">Demo only — no booking or payment is made.</p>

        <section
          v-if="ticket"
          ref="ticketSummary"
          class="ticket"
          data-testid="cinema-ticket"
          role="status"
        >
          <div class="ticket-main">
            <img class="ticket-thumb" src="/examples/orbit.webp" alt="" />
            <div>
              <p class="ticket-kicker">Booked (demo)</p>
              <h2>Orbit — {{ ticket.showtime.time }}</h2>
              <p>{{ ticket.showtime.format }} · Screen 4</p>
            </div>
          </div>
          <dl class="ticket-meta">
            <div>
              <dt>Seats</dt>
              <dd>{{ ticket.seats.join(', ') }}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd class="ticket-total" data-testid="cinema-ticket-total">${{ ticket.total }}</dd>
            </div>
          </dl>
          <div class="ticket-tear" aria-hidden="true">
            <span class="ticket-notch left" />
            <span class="ticket-perf" />
            <span class="ticket-notch right" />
          </div>
          <div class="ticket-stub">
            <div class="barcode" aria-hidden="true" />
            <p class="ticket-note">Nothing was charged. This ticket exists only on this page.</p>
          </div>
        </section>
      </div>
    </div>
  </main>

  <ClientOnly>
    <Sheet
      v-model="isOpen"
      aria-labelledby="cinema-sheet-title"
      @open="sheetTitle?.focus({ preventScroll: true })"
    >
      <Sheet.Container class="cinema-sheet" @keydown="containFocus">
        <Sheet.Header>
          <div class="sheet-head">
            <img class="sheet-thumb" src="/examples/orbit.webp" alt="" />
            <div class="sheet-title">
              <h2 id="cinema-sheet-title" ref="sheetTitle" tabindex="-1">Choose seats</h2>
              <p>Orbit · {{ showtime.time }} · {{ showtime.format }} · Screen 4</p>
            </div>
            <button
              class="close"
              type="button"
              data-testid="cinema-close-sheet"
              aria-label="Close seat picker"
              @click="isOpen = false"
            >
              <DemoIcon name="close" />
            </button>
          </div>
        </Sheet.Header>
        <Sheet.Content>
          <div class="stage">
            <div class="screen" aria-hidden="true">
              <span class="screen-arc" />
              <span class="screen-label">Screen</span>
            </div>
            <div class="seats" role="group" aria-label="Seat map">
              <div
                v-for="({ row, seats }, rowIndex) in seatRows"
                :key="row"
                class="seat-row"
                :class="{ 'tier-gap': rowIndex === 2 || rowIndex === 4 }"
              >
                <span class="row-label" aria-hidden="true">{{ row }}</span>
                <button
                  v-for="seat in seats"
                  :key="seat.id"
                  type="button"
                  :class="[
                    'seat',
                    rowIndex < 2 ? 'tier-front' : rowIndex < 4 ? 'tier-mid' : 'tier-vip',
                    { aisle: seat.aisle },
                  ]"
                  :data-testid="`seat-${seat.id}`"
                  :disabled="seat.unavailable"
                  :aria-pressed="selectedSeats.includes(seat.id)"
                  :aria-label="`${seat.label}, $${seat.price}, ${seat.unavailable ? 'unavailable' : selectedSeats.includes(seat.id) ? 'selected' : 'available'}`"
                  @click="toggleSeat(seat.id)"
                >
                  {{ seat.number }}
                </button>
              </div>
            </div>
          </div>
          <ul class="legend" aria-label="Seat legend">
            <li><span class="sw available" aria-hidden="true" />Available</li>
            <li><span class="sw chosen" aria-hidden="true" />Selected</li>
            <li><span class="sw taken" aria-hidden="true" />Unavailable</li>
          </ul>
          <p class="prices">Rows A–B $12 · C–D $16 · E–F $20</p>
        </Sheet.Content>
        <Sheet.Footer>
          <div class="summary" aria-live="polite">
            <span v-if="selectedSeatList.length" class="selection">
              {{ selectedSeatList.length }} selected ·
              {{ selectedSeatList.map((s) => s.id).join(', ') }}
            </span>
            <span v-else>Select at least one seat</span>
            <strong data-testid="cinema-total">${{ total }}</strong>
          </div>
          <button
            class="confirm"
            type="button"
            data-testid="cinema-confirm"
            :disabled="!selectedSeatList.length"
            @click="confirmSeats"
          >
            Confirm seats
          </button>
        </Sheet.Footer>
      </Sheet.Container>
      <Sheet.Backdrop />
    </Sheet>
  </ClientOnly>
</template>

<style scoped>
.cinema {
  --surface: #070a14;
  --surface-elevated: #0e1424;
  --line: rgb(255 255 255 / 0.12);
  --muted: #9aa7c7;
  --copy: #cbd5ee;
  --orange: #fb923c;
  min-height: 100dvh;
  color: #f3f6ff;
  color-scheme: dark;
  background:
    radial-gradient(ellipse 90% 45% at 50% 0%, rgb(251 146 60 / 0.14), transparent 70%), #03050a;
  font-family: 'DM Sans', sans-serif;
}
.cinema :focus-visible,
:global(.cinema-sheet :focus-visible) {
  outline: 2px solid #fbbf24;
  outline-offset: 2px;
}
.inner {
  width: min(100%, 520px);
  min-height: 100dvh;
  margin: 0 auto;
  background: var(--surface);
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.07);
}
.hero {
  position: relative;
  overflow: hidden;
  min-height: clamp(335px, 44dvh, 385px);
  display: flex;
  align-items: flex-end;
  background: #070a14;
}
.hero-art {
  position: absolute;
  inset: 0 0 auto;
  width: 100%;
  min-height: 265px;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  object-position: 56% 24%;
  pointer-events: none;
  user-select: none;
}
.hero::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 96px;
  z-index: 1;
  background: linear-gradient(180deg, rgb(4 6 13 / 0.62), transparent);
  pointer-events: none;
}
.hero::after {
  content: '';
  position: absolute;
  inset: 140px 0 0;
  z-index: 1;
  background: linear-gradient(
    180deg,
    rgb(7 10 20 / 0) 0%,
    rgb(7 10 20 / 0.65) 48%,
    var(--surface) 74%
  );
  pointer-events: none;
}
.back {
  position: absolute;
  z-index: 3;
  top: max(14px, env(safe-area-inset-top));
  left: 14px;
  display: inline-flex;
  align-items: center;
  min-height: 38px;
  padding: 0 14px 0 10px;
  border: 1px solid rgb(255 255 255 / 0.16);
  border-radius: 999px;
  background: rgb(7 10 20 / 0.56);
  backdrop-filter: blur(12px);
  color: #f3f6ff;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease;
}
.back:hover {
  background: rgb(16 22 40 / 0.78);
  border-color: rgb(255 255 255 / 0.28);
}
.hero-copy {
  position: relative;
  z-index: 2;
  width: 100%;
  padding: 204px 20px 18px;
}
.eyebrow {
  margin: 0 0 6px;
  color: #fdba74;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}
.hero h1 {
  margin: 0;
  font-size: clamp(46px, 14vw, 62px);
  font-weight: 760;
  line-height: 0.96;
  letter-spacing: -0.04em;
  text-shadow: 0 6px 24px rgb(0 0 0 / 0.65);
}
.tagline {
  max-width: 34ch;
  margin: 10px 0 0;
  color: var(--copy);
  font-size: 15px;
  line-height: 1.45;
}
.body {
  padding: 2px 20px max(28px, env(safe-area-inset-bottom));
}
.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  margin: 0;
  list-style: none;
}
.meta li {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: rgb(255 255 255 / 0.04);
  color: var(--copy);
  font-size: 12.5px;
  font-weight: 600;
}
.rating svg {
  width: 13px;
  height: 13px;
  color: #fbbf24;
  fill: #fbbf24;
}
.synopsis {
  margin: 16px 0 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.6;
}
.showtimes-section {
  margin-top: 26px;
  padding-top: 22px;
  border-top: 1px solid rgb(255 255 255 / 0.08);
}
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.section-head h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.hint {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}
.times {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.time {
  position: relative;
  display: grid;
  gap: 4px;
  padding: 13px 14px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-elevated);
  color: #e2e8f0;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease,
    transform 0.12s ease;
}
.time:hover {
  border-color: rgb(255 255 255 / 0.24);
  background: #131b30;
}
.time-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.time-top strong {
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}
.time-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1.5px solid rgb(255 255 255 / 0.25);
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease;
}
.time-format {
  font-size: 12.5px;
  color: var(--muted);
}
.time:has(input:checked) {
  border-color: var(--orange);
  background: linear-gradient(155deg, rgb(251 146 60 / 0.18), rgb(234 88 12 / 0.08));
  color: #fff;
  box-shadow: 0 0 0 1px rgb(251 146 60 / 0.55) inset;
}
.time:has(input:checked) .time-dot {
  border-color: var(--orange);
  background: var(--orange);
  box-shadow: inset 0 0 0 3px #18110c;
}
.time:has(input:checked) .time-format {
  color: #fdba74;
}
.time:has(input:focus-visible) {
  outline: 2px solid #fbbf24;
  outline-offset: 2px;
}
.choose,
.confirm {
  border: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, #fdba74 0%, #fb923c 45%, #ea580c 100%);
  color: #1c1109;
  font-weight: 800;
  cursor: pointer;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.4),
    0 12px 28px -8px rgb(234 88 12 / 0.5);
  transition:
    filter 0.18s ease,
    transform 0.12s ease;
}
.choose:hover,
.confirm:enabled:hover {
  filter: brightness(1.06);
}
.choose:active,
.confirm:enabled:active {
  transform: scale(0.99);
}
.choose {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 54px;
  padding: 0 20px;
  margin-top: 22px;
  font-size: 16px;
}
.choose-when {
  padding: 5px 10px;
  border-radius: 999px;
  background: rgb(28 17 9 / 0.14);
  font-size: 12.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.demo-note {
  margin: 12px 0 0;
  color: var(--muted);
  font-size: 12px;
  text-align: center;
}
.ticket {
  position: relative;
  margin-top: 24px;
  border: 1px solid rgb(251 146 60 / 0.35);
  border-radius: 18px;
  background: linear-gradient(170deg, rgb(251 146 60 / 0.12), rgb(14 20 36 / 0.96) 52%);
  overflow: hidden;
}
.ticket-main {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px 14px;
}
.ticket-thumb {
  width: 54px;
  height: 54px;
  border-radius: 11px;
  object-fit: cover;
  object-position: 55% 32%;
  border: 1px solid rgb(255 255 255 / 0.15);
  flex: none;
}
.ticket-kicker {
  margin: 0;
  color: var(--orange);
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.ticket-main h2 {
  margin: 2px 0;
  font-size: 19px;
  letter-spacing: -0.02em;
}
.ticket-main p:last-child {
  margin: 0;
  color: var(--copy);
  font-size: 13.5px;
}
.ticket-meta {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px 20px;
  margin: 0;
  padding: 0 18px 14px;
}
.ticket-meta dt {
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.ticket-meta dd {
  margin: 3px 0 0;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
}
.ticket-total {
  font-size: 18px !important;
  color: #fdba74 !important;
  font-variant-numeric: tabular-nums;
}
.ticket-tear {
  position: relative;
  display: flex;
  align-items: center;
  height: 18px;
}
.ticket-perf {
  width: 100%;
  border-top: 1.5px dashed rgb(251 146 60 / 0.35);
}
.ticket-notch {
  position: absolute;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--surface);
  border: 1px solid rgb(251 146 60 / 0.35);
}
.ticket-notch.left {
  left: -10px;
}
.ticket-notch.right {
  right: -10px;
}
.ticket-stub {
  padding: 10px 18px 16px;
}
.barcode {
  height: 24px;
  margin-bottom: 10px;
  opacity: 0.72;
  border-radius: 3px;
  background: repeating-linear-gradient(
    90deg,
    #f3f6ff 0 2px,
    transparent 2px 5px,
    #f3f6ff 5px 6px,
    transparent 6px 8px,
    #f3f6ff 8px 11px,
    transparent 11px 14px,
    #f3f6ff 14px 15px,
    transparent 15px 19px
  );
}
.ticket-note {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
}
.sheet-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.sheet-thumb {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  object-fit: cover;
  object-position: 55% 32%;
  border: 1px solid rgb(255 255 255 / 0.14);
  flex: none;
}
.sheet-title {
  margin-right: auto;
  min-width: 0;
}
.sheet-head h2 {
  margin: 0;
  font-size: 18px;
  letter-spacing: -0.02em;
}
.sheet-head h2:focus {
  outline: none;
}
.sheet-head p {
  margin: 3px 0 0;
  color: #9aa7c7;
  font-size: 12.5px;
}
.close {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid rgb(255 255 255 / 0.14);
  border-radius: 50%;
  background: rgb(255 255 255 / 0.06);
  color: #eef2ff;
  cursor: pointer;
  transition: background-color 0.15s ease;
}
.close:hover {
  background: rgb(255 255 255 / 0.14);
}
.close svg {
  width: 18px;
  height: 18px;
}
.stage {
  padding: 6px 0 4px;
}
.screen {
  position: relative;
  width: 84%;
  margin: 0 auto 16px;
  padding-top: 10px;
  text-align: center;
}
.screen-arc {
  display: block;
  height: 22px;
  border-top: 3px solid #93c5fd;
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
  background: linear-gradient(180deg, rgb(147 197 253 / 0.2), transparent 88%);
  filter: drop-shadow(0 -2px 8px rgb(125 211 252 / 0.45));
}
.screen-label {
  display: block;
  margin-top: -10px;
  color: #93c5fd;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.36em;
  text-transform: uppercase;
}
.seat-row {
  display: grid;
  grid-template-columns: 16px repeat(5, minmax(0, 1fr)) 8px repeat(5, minmax(0, 1fr));
  gap: clamp(4px, 1vw, 6px);
  align-items: center;
  margin-bottom: 7px;
}
.seat-row.tier-gap {
  margin-top: 12px;
}
.row-label {
  color: #8b99bd;
  font-size: 10.5px;
  font-weight: 700;
  text-align: center;
}
.seat {
  min-width: 0;
  width: 100%;
  min-height: 31px;
  padding: 0;
  aspect-ratio: 1;
  border: 1px solid #30416e;
  border-radius: 8px 8px 4px 4px;
  background: #151e38;
  box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.32);
  color: #cbd5ee;
  font-size: 10px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition:
    border-color 0.14s ease,
    background-color 0.14s ease,
    box-shadow 0.14s ease,
    filter 0.12s ease;
}
.seat.tier-mid {
  border-color: #3c5087;
  background: #182342;
}
.seat.tier-vip {
  border-color: #545991;
  background: #1d2446;
}
.seat:enabled:hover:not([aria-pressed='true']) {
  border-color: #fb923c;
  background: #233058;
  color: #fff;
}
.seat:enabled:active:not([aria-pressed='true']) {
  background: #1b2748;
}
.seat.aisle {
  grid-column: 8;
}
.seat[aria-pressed='true'] {
  border-color: #fed7aa;
  background: linear-gradient(155deg, #fdba74, #ea580c);
  box-shadow:
    inset 0 -3px 0 rgb(124 45 18 / 0.35),
    inset 0 1px 0 rgb(255 255 255 / 0.35);
  color: #1c1109;
}
.seat[aria-pressed='true']:enabled:hover {
  filter: brightness(1.07);
}
.seat[aria-pressed='true']:enabled:active {
  filter: brightness(0.96);
}
/* Inset ring: an offset outline would swell past the seat radius and overlap neighbours in the packed grid. */
.seat:focus-visible {
  outline: 2px solid #fbbf24;
  outline-offset: -2px;
}
.seat[aria-pressed='true']:focus-visible {
  box-shadow:
    inset 0 0 0 2px #451a03,
    inset 0 -3px 0 rgb(124 45 18 / 0.35),
    inset 0 1px 0 rgb(255 255 255 / 0.35);
}
.seat:disabled {
  border-color: #1c2542;
  background: repeating-linear-gradient(-45deg, #0d1324, #0d1324 3px, #11182d 3px, #11182d 6px);
  box-shadow: none;
  color: #465479;
  opacity: 1;
  cursor: not-allowed;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  padding: 0;
  margin: 14px 0 0;
  list-style: none;
  color: #9aa7c7;
  font-size: 12px;
}
.legend li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.sw {
  width: 15px;
  height: 15px;
  border: 1px solid #3c5087;
  border-radius: 5px 5px 2px 2px;
  background: #182342;
}
.sw.chosen {
  border-color: #fed7aa;
  background: linear-gradient(155deg, #fdba74, #ea580c);
}
.sw.taken {
  border-color: #1c2542;
  background: repeating-linear-gradient(-45deg, #0d1324, #0d1324 2px, #11182d 2px, #11182d 4px);
}
.prices {
  margin: 8px 0 4px;
  color: #9aa7c7;
  font-size: 12px;
}
.summary {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  color: #cbd5ee;
  font-size: 14px;
}
.selection {
  max-height: 3.6em;
  overflow-y: auto;
}
.summary strong {
  color: #fff;
  font-size: 20px;
  font-variant-numeric: tabular-nums;
}
.confirm {
  width: 100%;
  min-height: 50px;
  font-size: 16px;
}
.confirm:disabled {
  background: #19223d;
  box-shadow: none;
  color: #93a5cc;
  cursor: not-allowed;
}
:global(.cinema-sheet) {
  --vsbs-bg: #080d1a;
  --vsbs-text: #f3f6ff;
  --vsbs-handle-bg: rgb(255 255 255 / 0.32);
  --vsbs-backdrop-bg: rgb(2 4 10 / 0.72);
  --vsbs-max-width: 520px;
  --vsbs-border-radius: 24px;
  color-scheme: dark;
}
:global(.cinema-sheet .vue-spring-bottom-sheet__header) {
  padding: 0 18px 12px;
}
:global(.cinema-sheet .vue-spring-bottom-sheet__content) {
  padding: 0 18px 12px;
}
:global(.cinema-sheet .vue-spring-bottom-sheet__footer) {
  padding: 12px 18px max(16px, env(safe-area-inset-bottom));
  border-top: 1px solid rgb(255 255 255 / 0.09);
  background: #080d1a;
}
</style>
