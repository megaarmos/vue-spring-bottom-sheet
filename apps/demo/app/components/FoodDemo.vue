<script setup lang="ts">
import { Sheet } from '@douxcode/vue-spring-bottom-sheet'
import { containFocus } from '~/utils/containFocus'

const { isOpen, sheetTitle, openSheet } = useDemoSheet()
const sizes = [
  { name: 'Classic', inches: 12, price: 14 },
  { name: 'Large', inches: 16, price: 19 },
] as const
const extras = [
  { name: 'Extra mozzarella', price: 3 },
  { name: 'Roasted mushrooms', price: 2 },
  { name: 'Hot honey', price: 1 },
]
const pizza = ref<(typeof sizes)[number]>(sizes[0])
const toppings = ref<string[]>([])
const quantity = ref(1)
const total = computed(
  () =>
    quantity.value *
    extras.reduce<number>(
      (price, item) => (toppings.value.includes(item.name) ? price + item.price : price),
      pizza.value.price,
    ),
)
const bag = ref<{ label: string; total: number }[]>([])
const bagSummary = ref<HTMLElement>()
const money = (amount: number) => '$' + amount.toFixed(2)

function addPizza() {
  bag.value.push({
    label: [quantity.value + ' x ' + pizza.value.name, ...toppings.value].join(', '),
    total: total.value,
  })
  isOpen.value = false
  nextTick(() => bagSummary.value?.scrollIntoView({ block: 'nearest' }))
}
function customize(event: MouseEvent) {
  quantity.value = 1
  pizza.value = sizes[0]
  toppings.value = []
  openSheet(event)
}
</script>
<template>
  <main :inert="isOpen" class="pizzeria">
    <div class="menu">
      <img
        alt="Margherita pizza topped with mozzarella and fresh basil"
        src="/examples/pizza.webp"
      />
      <NuxtLink to="/" class="back-link"><DemoIcon name="back" />Back</NuxtLink>
      <section>
        <strong class="kicker">Forno &middot; Neapolitan pizza</strong>
        <h1>Margherita</h1>
        <p>
          San Marzano tomatoes, fior di latte, fresh basil and a drizzle of olive oil on a
          wood-fired crust.
        </p>
        <button class="primary" aria-haspopup="dialog" @click="customize">
          Customize pizza <span>From $14.00</span>
        </button>
        <div v-if="bag.length" ref="bagSummary" class="bag">
          <h2 role="status">
            Your bag &middot; {{ money(bag.reduce((sum, item) => sum + item.total, 0)) }}
          </h2>
          <div class="row" v-for="(item, index) in bag" :key="index">
            <span>{{ item.label }}</span> {{ money(item.total) }}
            <button
              class="icon-button"
              :aria-label="'Remove ' + item.label"
              @click="bag.splice(index, 1)"
            >
              <DemoIcon name="close" />
            </button>
          </div>
        </div>
        <small>Demo only &middot; No orders are sent.</small>
      </section>
    </div>
  </main>

  <ClientOnly>
    <Sheet
      v-model="isOpen"
      class="order"
      aria-labelledby="order-title"
      @open="sheetTitle?.focus({ preventScroll: true })"
    >
      <Sheet.Container @keydown="containFocus">
        <Sheet.Header>
          <div class="row">
            <img alt="" src="/examples/pizza.webp" />
            <div>
              <h2 id="order-title" ref="sheetTitle" tabindex="-1">Margherita</h2>
              <strong>{{ money(pizza.price) }}</strong>
            </div>
            <button class="icon-button" aria-label="Close" @click="isOpen = false">
              <DemoIcon name="close" />
            </button>
          </div>
        </Sheet.Header>
        <Sheet.Content>
          <fieldset>
            <legend>Choose a size</legend>
            <label v-for="option in sizes" :key="option.name" class="row">
              <input v-model="pizza" type="radio" name="size" :value="option" />
              <span>{{ option.name }} &middot; {{ option.inches }}&Prime;</span>
              {{ money(option.price) }}
            </label>
          </fieldset>
          <fieldset>
            <legend>Make it yours</legend>
            <label v-for="item in extras" :key="item.name" class="row">
              <input v-model="toppings" type="checkbox" :value="item.name" />
              <span>{{ item.name }}</span> +{{ money(item.price) }}
            </label>
          </fieldset>
        </Sheet.Content>
        <Sheet.Footer class="order-controls">
          <div class="counter">
            <button aria-label="Decrease quantity" :disabled="quantity === 1" @click="quantity--">
              <DemoIcon name="minus" />
            </button>
            {{ quantity }}
            <button aria-label="Increase quantity" @click="quantity++">
              <DemoIcon name="plus" />
            </button>
          </div>
          <button class="primary" @click="addPizza">
            Add to bag <span aria-live="polite">{{ money(total) }}</span>
          </button>
        </Sheet.Footer>
      </Sheet.Container>
      <Sheet.Backdrop />
    </Sheet>
  </ClientOnly>
</template>
<style scoped>
.pizzeria,
:global(.order) {
  font-family: 'DM Sans', sans-serif;
  --tomato: #ba390d;
  --vsbs-max-width: 540px;
  --vsbs-text: #311d17;
  --vsbs-border-radius: 28px;
}
.pizzeria {
  color: #311d17;
  background: #f5f0e9;
  min-height: 100dvh;
}
.menu {
  position: relative;
  background: white;
  min-height: 100dvh;
  max-width: 540px;
  margin: auto;
}
.menu img {
  width: 100%;
  height: clamp(225px, 48dvh, 500px);
  object-fit: cover;
  display: block;
}
.back-link {
  position: absolute;
  top: max(16px, env(safe-area-inset-top));
  left: 16px;
  background: #fffc;
  border-radius: 30px;
  padding: 10px 14px;
}
section {
  position: relative;
  margin-top: -26px;
  padding: 30px 24px;
  background: white;
  border-radius: 26px 26px 0 0;
}
strong {
  color: var(--tomato);
}
.kicker {
  text-transform: uppercase;
  font-size: 12px;
  letter-spacing: 0.12em;
}
h1 {
  margin: 8px 0;
  font-size: clamp(36px, 9vw, 48px);
  letter-spacing: -0.06em;
}
p,
small {
  color: #745e54;
  line-height: 1.55;
}
p {
  margin: 0 0 26px;
}
small {
  display: block;
  margin-top: 20px;
  text-align: center;
}
.bag {
  margin-top: 24px;
}
h2 {
  margin: 0;
  font-size: 23px;
  letter-spacing: -0.04em;
}
.row,
.order-controls,
.primary,
.counter {
  display: flex;
  align-items: center;
  gap: 12px;
}
.row span,
.row > div {
  margin-right: auto;
}
.row img {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  object-fit: cover;
}
.row button,
.counter {
  background: #fff0e6;
  color: var(--tomato);
  border-radius: 36px;
}
fieldset {
  min-width: 0;
  margin: 22px 0 0;
  border: none;
  padding: 0;
}
legend {
  font-size: 18px;
  font-weight: 750;
  padding: 0 0 8px;
}
label {
  min-height: 48px;
  cursor: pointer;
}
label + label {
  border-top: 1px solid #f2e9e5;
}
input {
  accent-color: var(--tomato);
  width: 20px;
  height: 20px;
  margin: 0;
}
.primary {
  width: 100%;
  background: var(--tomato);
  color: white;
  font-weight: 700;
  border-radius: 32px;
  min-height: 52px;
  justify-content: space-between;
  padding: 12px 20px;
}
.primary span {
  font-size: 14px;
}
.order-controls {
  border-top: 1px solid #f2e9e5;
}
.counter {
  font-weight: 700;
  gap: 2px;
}
.counter button {
  height: 46px;
  width: 40px;
  color: inherit;
  background: none;
  display: grid;
  place-items: center;
}
.counter svg {
  width: 20px;
  height: 20px;
}
@media (max-width: 400px) {
  .order-controls {
    padding-inline: 12px;
    gap: 8px;
  }
  .primary {
    font-size: 15px;
    padding-inline: 14px;
    gap: 4px;
    flex-wrap: wrap;
    justify-content: space-around;
  }
}
</style>
