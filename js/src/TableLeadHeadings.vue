<script setup lang="ts">
// The "Guardian" and progress headings at the start of the progress table.
// They span every header row, so they go in whichever row is first.
defineProps<{
  rowspan: number;
  // The progress column's label; omitted when the view has no progress column.
  summaryLabel?: string;
}>();
const emit = defineEmits<{ summary: [event: Event]; close: [] }>();
</script>

<template>
  <th scope="col" class="player-column" :rowspan="rowspan">Guardian</th>
  <th
    v-if="summaryLabel !== undefined"
    scope="col"
    class="progress-column"
    :rowspan="rowspan"
  >
    <button
      class="tooltip-only heading-button summary-heading"
      tabindex="-1"
      @mouseenter="emit('summary', $event)"
      @mouseleave="emit('close')"
      @focus="emit('summary', $event)"
      @blur="emit('close')"
      @keydown.esc="emit('close')"
    >
      {{ summaryLabel }}
    </button>
  </th>
</template>
