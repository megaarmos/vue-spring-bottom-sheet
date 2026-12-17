<script setup lang="ts">
defineProps<{ name: string }>()
const paths: Record<string, string> = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  external: 'M5 19 19 5M6 5h13v13',
  moon: 'M21 13A9.2 9.2 0 1 1 11 3a7.4 7.4 0 0 0 10 10Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  star: 'm12 2 3.1 6.3L22 9.4l-5 4.8 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.4l6.9-1.1Z',
  snap: 'M3 4h3m4 0h4m4 0h3M3 20h18M3 16v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4m-11-2h4',
  resize: 'M6 3h12M6 21h12M12 7v10m-3-7 3-3 3 3m-6 4 3 3 3-3',
  palette:
    'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.5 2 2 0 0 1 1-3.5h3a3 3 0 0 0 3-3c0-4-4-8-9-8Zm-5 9h.3M9 8h.3M14 7h.3M17 10h.3',
  check: 'm4 12 5 5L20 6',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18',
  height: 'M5 3v18M19 3v18M8 6l4-3 4 3M12 3v18m-4-3 4 3 4-3',
  brush: 'm14 3 7 7-9 9-7-7 9-9ZM5 12l-3 5v5h5l5-3M10 7l7 7',
  scroll:
    'M7 3h12a2 2 0 0 1 2 2v2h-4M7 3a2 2 0 0 0-2 2v14a2 2 0 0 1-2 2h14a2 2 0 0 0 2-2V5M3 21a2 2 0 0 1-2-2v-2h4M9 8h6M9 12h6M9 16h4',
  keyboard: 'M2 5h20v14H2V5Zm3 4h1m3 0h1m3 0h1m3 0h2M5 12h1m3 0h1m3 0h1m3 0h2M6 16h12',
  lock: 'M5 10h14v11H5V10Zm3 0V6a4 4 0 0 1 8 0v4m-4 5v2',
  music: 'M9 18V5l12-3v13M9 9l12-3M9 18a3 3 0 1 1-3-3h3m12 0a3 3 0 1 1-3-3h3',
  map: 'm2 5 6-3 8 3 6-3v17l-6 3-8-3-6 3V5Zm6-3v17m8-14v17',
  message: 'M8 3v11M3 8h11m2-5v11m-5-6h11M8 13v8m-5-5h11m2-3v8m-5-5h11',
  person: 'M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm-8 3 8 2 8-2m-8 2v5m0 0-5 5m5-5 5 5',
  motion:
    'm8 22 3-7-3-3 2-6 5 2 3 5m-7-5-4 5-4 1m8 1 5 8M13 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  phone: 'M6 2h12v20H6V2Zm4 3h4m-3 14h2',
  shadow: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 0v20m0-13 5-5m-5 11 8-8m-8 14 10-10',
  layers: 'm2 7 10-5 10 5-10 5-10-5Zm0 5 10 5 10-5M2 17l10 5 10-5',
  close: 'M5 5l14 14M5 19 19 5',
  heart:
    'M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
  back: 'm15 5-7 7 7 7',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 4 7 7',
  edit: 'M14 3h7v7m0-7L10 14M11 4H3v17h17v-8',
  play: 'm8 4 12 8-12 8V4Z',
  pause: 'M7 4v16M17 4v16',
  next: 'm3 5 8 7-8 7V5Zm9 0 8 7-8 7V5Zm9 0v14',
  previous: 'm21 5-8 7 8 7V5Zm-9 0-8 7 8 7V5ZM3 5v14',
  shuffle: 'M3 5h3c5 0 7 14 12 14h3m-4-4 4 4-4 4M3 19h3c2 0 4-3 6-7m2-5c1-1 2-2 4-2h3m-4-4 4 4-4 4',
  volume: 'M4 10H1v4h3l5 5V5l-5 5Zm9-3a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16',
  list: 'M8 5h14M8 12h14M8 19h14M2 5h1m-1 7h1m-1 7h1',
  pin: 'M19 9c0 6-7 13-7 13S5 15 5 9a7 7 0 1 1 14 0Zm-4 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
}
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="paths[name]" />
  </svg>
</template>
