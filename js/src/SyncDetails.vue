<script setup lang="ts">
import { computed } from 'vue';
import { age } from './format';
import { nameOf } from './members';
import type { PlayerList } from './playerLists';
import type { PlayerData, ProfilePass, Roster } from './types';

const props = defineProps<{
  color: string;
  playerList: PlayerList;
  roster?: Roster;
  manifestCheckedAt?: number;
  clanCheckedAt?: number;
  lastProfilePass?: ProfilePass;
  issues: string[];
  players: Record<string, PlayerData>;
}>();
const shownNames = 5;
// Unavailable profiles grouped by error, so one outage is listed once.
const failed = computed(() => {
  const groups = new Map<string, string[]>();
  for (const player of Object.values(props.players))
    if (player.status === 'unavailable') {
      const error = player.error || 'The profile request failed.';
      groups.set(error, [...(groups.get(error) ?? []), nameOf(player)]);
    }
  return [...groups].map(([error, names]) => ({
    error,
    names: names.sort((a, b) => a.localeCompare(b)),
  }));
});
const failedTotal = computed(() =>
  failed.value.reduce((total, group) => total + group.names.length, 0),
);
const nameList = (names: string[]) =>
  names.slice(0, shownNames).join(', ') +
  (names.length > shownNames ? ` and ${names.length - shownNames} more` : '');
const syncLegend = [
  {
    color: 'green',
    label: 'Records synced',
    description: 'Available records are up to date.',
  },
  {
    color: 'amber',
    label: 'Updating or needs attention',
    description:
      'Records are updating, stale, private, or stored only for this session.',
  },
  {
    color: 'red',
    label: 'Some records unavailable',
    description:
      'Some requests failed; see Problems above. Refresh data retries them, or use a player’s retry button.',
  },
];
</script>

<template>
  <div class="record-details sync-details">
    <h3>Sync status</h3>
    <div
      v-if="issues.length || failed.length"
      class="sync-history sync-problems"
    >
      <h4>Problems</h4>
      <p v-for="issue in issues" :key="issue">{{ issue }}</p>
      <template v-if="failed.length">
        <p>
          <strong
            >{{ failedTotal }}
            {{ failedTotal === 1 ? 'profile' : 'profiles' }} unavailable</strong
          >
        </p>
        <p v-for="group in failed" :key="group.error">
          {{ group.error
          }}<span class="sync-detail-line">{{ nameList(group.names) }}</span>
        </p>
      </template>
    </div>
    <div class="sync-history">
      <h4>Latest checks</h4>
      <p>
        Game definitions:
        <strong>{{
          manifestCheckedAt ? age(manifestCheckedAt) : 'not yet checked'
        }}</strong>
      </p>
      <p>
        {{ playerList === 'friends' ? 'Friends list' : 'Clan roster' }}:
        <strong>{{
          clanCheckedAt ? age(clanCheckedAt) : 'not yet checked'
        }}</strong
        ><span v-if="roster && clanCheckedAt" class="sync-detail-line"
          >{{
            roster.members.filter((member) => member.isOnline).length
          }}
          members online</span
        >
      </p>
      <p v-if="lastProfilePass">
        Profiles:
        <strong>{{ age(lastProfilePass.completedAt) }}</strong>
        <span class="sync-detail-line"
          >{{ lastProfilePass.loaded }}
          {{ lastProfilePass.loaded === 1 ? 'profile' : 'profiles' }}
          refreshed</span
        >
        <span class="sync-detail-line"
          >{{ lastProfilePass.reused }}
          {{ lastProfilePass.reused === 1 ? 'profile' : 'profiles' }}
          already up to date</span
        >
        <span class="sync-detail-line"
          >{{ lastProfilePass.private }}
          {{ lastProfilePass.private === 1 ? 'profile is' : 'profiles are' }}
          private</span
        >
        <span v-if="lastProfilePass.unavailable" class="sync-detail-line"
          >{{ lastProfilePass.unavailable }}
          {{
            lastProfilePass.unavailable === 1
              ? 'profile check'
              : 'profile checks'
          }}
          failed</span
        >
      </p>
    </div>
    <ul class="sync-legend">
      <li
        v-for="status in syncLegend"
        :key="status.color"
        :class="[`sync-${status.color}`, { current: color === status.color }]"
      >
        <span class="status-dot" aria-hidden="true"></span>
        <div>
          <span class="sync-legend-label">{{ status.label }}</span>
          <p>{{ status.description }}</p>
        </div>
      </li>
    </ul>
  </div>
</template>
