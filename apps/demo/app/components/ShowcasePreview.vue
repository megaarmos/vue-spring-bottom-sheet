<script setup lang="ts">
import type { showcases } from '~/utils/examples'
defineProps<{ id: (typeof showcases)[number]['id'] }>()
</script>
<template>
  <div aria-hidden="true" class="preview" :class="id">
    <div v-if="id === 'apple-music'" class="record">
      <img alt="" src="/examples/afterglow.svg" />
    </div>
    <div v-if="id === 'team-message'" class="channels-preview">
      <b># &nbsp; weekend-builds</b><b># &nbsp; coffee-and-commits</b>
    </div>
    <DemoIcon v-if="id === 'city-map'" class="location" name="pin" />
    <div class="mini-sheet">
      <div v-if="id === 'apple-music'">
        <div><strong>Golden Hour</strong><small>Nova Lane</small></div>
        <DemoIcon name="previous" /><DemoIcon name="pause" /><DemoIcon name="next" />
      </div>
      <div v-else-if="id === 'travel-planner'">
        <div>
          <strong>Lago di Braies</strong><small><DemoIcon name="pin" /> Dolomites, Italy</small>
        </div>
        <span class="circle"><DemoIcon name="heart" /></span>
      </div>
      <div v-else-if="id === 'food-order'">
        <div><strong>Margherita</strong><small>$14.00</small></div>
        <span class="amount"><DemoIcon name="minus" />1<DemoIcon name="plus" /></span>
      </div>
      <div v-else-if="id === 'cinema'">
        <div><strong>Orbit</strong><small>19:45 &middot; Dolby Atmos</small></div>
        <span>2 seats</span>
      </div>
      <div v-else-if="id === 'city-map'" class="places">
        <DemoIcon name="search" />Search places
      </div>
      <div v-else>
        <div><strong>New message</strong><small>To: &nbsp; @hannah</small></div>
        <DemoIcon name="close" />
      </div>
    </div>
  </div>
</template>
<style scoped>
.preview {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  aspect-ratio: 1.78;
  container-type: inline-size;
  background: center / cover;
  color: #16181c;
}
.travel-planner {
  background-image: url('/examples/lake.webp');
  background-position: 50% 68%;
}
.food-order {
  background-image: url('/examples/pizza.webp');
  background-position: 50% 67%;
}
.mini-sheet {
  position: absolute;
  bottom: 0;
  left: 9%;
  width: 82%;
  padding: 2.4cqw 5cqw 4.4cqw;
  border-radius: 6cqw 6cqw 0 0;
  box-shadow: 0 -2px 16px #1114;
  background: #fff;
  transition: transform 0.36s cubic-bezier(0.2, 0.8, 0.3, 1);
}
.mini-sheet:before {
  content: '';
  display: block;
  margin: 0 auto 2.7cqw;
  height: 1cqw;
  width: 10cqw;
  background: currentColor;
  opacity: 0.19;
  border-radius: 20px;
}
.mini-sheet > div,
small,
span {
  display: flex;
  align-items: center;
  gap: 1cqw;
}
.mini-sheet > div {
  gap: 4cqw;
  font-size: 4cqw;
  font-weight: 600;
}
.mini-sheet > div > div {
  margin-right: auto;
}
strong {
  font-size: 5cqw;
  letter-spacing: -0.035em;
  line-height: 1.2;
}
small {
  margin-top: 0.8cqw;
  font-size: 3.5cqw;
  font-weight: 500;
  color: #666e78;
}
svg {
  width: 5cqw;
  height: 5cqw;
}
small svg {
  width: 3.5cqw;
  height: 3.5cqw;
}
.circle {
  padding: 2.4cqw;
  border-radius: 50%;
  background: #f1f4f5;
}
.amount {
  gap: 2.5cqw;
  background: #fff0e6;
  color: #ca4616;
  padding: 1.8cqw 2.6cqw;
  border-radius: 20px;
}
.amount svg {
  width: 4cqw;
  height: 4cqw;
  stroke-width: 2.6;
}
.food-order small {
  color: #cf4915;
  font-weight: 700;
  font-size: 4cqw;
}
.apple-music {
  background:
    radial-gradient(ellipse at 15% 85%, #ffc0b6, transparent 65%),
    linear-gradient(145deg, #998ad0, #cea1db 50%, #ffbeb1);
}
.record {
  position: absolute;
  inset: 5.6cqw auto auto 25%;
  width: 37%;
  filter: drop-shadow(0 2cqw 2.8cqw #23102c4d);
}
.record img {
  display: block;
  width: 100%;
  border-radius: 1.6cqw;
  position: relative;
  box-shadow: 1px 1px 5px #0006;
}
.record:before {
  content: '';
  position: absolute;
  inset: 2% -38% 2% 42%;
  border-radius: 50%;
  background:
    radial-gradient(circle, #fc9279 18%, transparent 19%),
    repeating-radial-gradient(circle, #17141f55 0 0.22cqw, #ffffff0f 0.26cqw 0.4cqw),
    conic-gradient(
      #10101c,
      #474050 16%,
      #100e19 23%,
      #15131b 32%,
      #4a4555 42%,
      #12101e 48%,
      #060514 75%,
      #524557 95%,
      #111
    );
  border: 0.5cqw solid #211b28;
}
.apple-music .mini-sheet,
.cinema .mini-sheet,
.team-message .mini-sheet {
  background: #201e2bee;
  color: white;
  backdrop-filter: blur(16px);
}
.apple-music small,
.cinema small,
.team-message small {
  color: #cecbd3;
}
.apple-music svg {
  fill: currentColor;
  stroke-width: 2.6;
}
.apple-music svg:nth-of-type(2) {
  stroke-width: 5;
  stroke-linecap: butt;
  width: 6cqw;
  height: 6cqw;
}
.city-map {
  background-image: url('/examples/map-fictional.webp');
}
.location {
  position: absolute;
  top: 14%;
  left: 45%;
  color: white;
  fill: #ff5151;
  width: 12cqw;
  height: 12cqw;
  filter: drop-shadow(0 2px 4px #3335);
}
.places {
  border-radius: 3cqw;
  background: #eff0f3;
  color: #676c72;
  padding: 3cqw;
}
.cinema {
  background-image: url('/examples/orbit.webp');
  background-position: 50% 20%;
}
.team-message {
  background: linear-gradient(130deg, #5c3171, #291b40);
}
.channels-preview {
  color: #fff;
  display: grid;
  gap: 4cqw;
  padding: 9cqw;
  font-size: 5cqw;
}
@media (hover: hover) {
  a:hover .mini-sheet {
    transform: translateY(-1.5cqw);
  }
}
</style>
