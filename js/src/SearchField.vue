<script setup lang="ts">
import { useId } from 'vue';

// A table toolbar's search box. The label names what it searches and is
// also its placeholder.
defineProps<{
  label: string;
  // What the field searches, shown with the magnifier. Without one, the
  // icon is a plain magnifier.
  subject?: 'players';
}>();
const query = defineModel<string>({ required: true });
const cutout = useId();
</script>

<template>
  <label class="search control-field"
    ><svg
      v-if="subject === 'players'"
      class="search-icon"
      aria-hidden="true"
      viewBox="0 0 24 24"
    >
      <!-- The figure, with the magnifier's outline cut out of its corner. -->
      <mask :id="cutout">
        <rect width="24" height="24" fill="#fff" />
        <circle cx="16.5" cy="15.5" r="6" />
      </mask>
      <g fill="currentColor" :mask="`url(#${cutout})`">
        <circle cx="8.5" cy="7" r="3.5" />
        <path
          d="M2 18v-1a6.5 6.5 0 0 1 13 0v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z"
        />
      </g>
      <g
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
      >
        <circle cx="16.5" cy="15.5" r="3.7" />
        <path d="m19.3 18.3 2.7 2.7" />
      </g></svg
    ><svg
      v-else
      class="search-icon"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" /></svg
    ><input
      v-model="query"
      :aria-label="label"
      :placeholder="`${label}…`"
      type="search"
  /></label>
</template>
