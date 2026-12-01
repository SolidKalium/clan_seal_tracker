<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import ClanEmblem from './ClanEmblem.vue';
import { catalog, catalogGroups } from './catalog';
import { plural } from './format';
import FriendIcon from './FriendIcon.vue';
import type { PlayerList } from './playerLists';
import { useTracker } from './useTracker';

const {
  account,
  ownClan,
  loginNotice,
  playerList,
  clanSelection,
  clanPickerOpen,
  roster,
  displayedPlayers,
  busy,
  preferencesReady,
  railCollapsed,
  isPhone,
  menuOpen,
  isHome,
  routeId,
  groupedPage,
  sealsById,
  pageMode,
  changePlayerList,
  signIn,
  signOut,
  clearCache,
  openTooltip,
  closeTooltip,
} = useTracker();
const switchHelp =
  'To sign in here with a different account, sign out of Bungie.net first. Otherwise Bungie signs you back in as its current account without asking.';
const guardianCount = computed(() => displayedPlayers.value.length);
const openSections = ref<string[]>([]);
watch(
  () => catalog.find((p) => p.id === routeId.value)?.category,
  (category) => {
    openSections.value = [category ?? 'Raid seals'];
  },
  { immediate: true },
);
const closeButton = ref<HTMLButtonElement>();
watch(menuOpen, async (open) => {
  if (!open) return;
  await nextTick();
  closeButton.value?.focus();
});
function toggleSection(category: string) {
  openSections.value = openSections.value.includes(category)
    ? openSections.value.filter((value) => value !== category)
    : [...openSections.value, category];
}
</script>

<template>
  <aside
    id="sidebar"
    class="sidebar"
    :class="{ 'is-open': menuOpen }"
    aria-label="Clan navigation"
    @keydown.esc="menuOpen = false"
  >
    <button
      v-if="isPhone"
      ref="closeButton"
      class="menu-close"
      aria-label="Close menu"
      @click="menuOpen = false"
    >
      ×
    </button>
    <div
      class="sidebar-identity-icons"
      :class="{ 'is-combined': playerList === 'combined' }"
    >
      <FriendIcon
        v-if="railCollapsed && playerList !== 'clan'"
        class="sidebar-friend-icon"
        aria-label="Friends"
      />
      <span
        v-if="railCollapsed && playerList === 'combined'"
        class="sidebar-identity-plus"
        aria-hidden="true"
        ><svg viewBox="0 0 18 18">
          <path
            d="M9 2.5v13M2.5 9h13"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          /></svg
      ></span>
      <div class="sidebar-clan-identity">
        <ClanEmblem
          v-if="playerList !== 'friends'"
          class="sidebar-clan-icon"
          :emblem="roster?.emblem"
          :name="roster?.name ?? 'Clan'"
        />
        <div class="sidebar-identity-name">
          <p v-if="!railCollapsed" class="eyebrow identity-eyebrow">
            <span v-if="playerList !== 'friends'">CLAN</span
            ><span v-if="playerList === 'combined'" class="identity-label-plus"
              >+</span
            ><template v-if="playerList !== 'clan'"
              ><FriendIcon
                class="identity-friend-icon"
                aria-hidden="true"
              /><span>FRIENDS</span></template
            >
          </p>
          <h2
            class="clan-name"
            :data-clan-id="
              playerList === 'clan'
                ? clanSelection.selected.id
                : playerList === 'combined'
                  ? ownClan?.id
                  : undefined
            "
            :class="{ 'clan-name-short': (roster?.name.length ?? 0) <= 16 }"
          >
            <template v-if="playerList === 'friends' && account"
              ><span class="friend-owner">{{ account.name.trimEnd() }}’s</span
              >{{ ' ' }}<span class="friend-list-label">friends</span></template
            ><template v-else>{{
              roster?.name ??
              (playerList === 'clan'
                ? clanSelection.selected.name
                : playerList === 'combined'
                  ? (ownClan?.name ?? 'My clan and friends')
                  : 'My friends')
            }}</template>
          </h2>
        </div>
      </div>
    </div>
    <div class="sidebar-actions">
      <button
        v-if="playerList !== 'friends'"
        class="clan-picker-button"
        :class="{ 'clan-picker-collapsed': railCollapsed }"
        aria-label="Choose clan"
        :disabled="!preferencesReady"
        @click="clanPickerOpen = true"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" /></svg
        ><span v-if="!railCollapsed">Choose clan</span>
      </button>
      <div class="login-controls" :class="{ 'login-collapsed': railCollapsed }">
        <template v-if="account"
          ><span
            v-if="!railCollapsed"
            class="login-name"
            :data-bungie-membership-id="account.membershipId"
            :data-membership-id="account.primary?.membershipId"
            :data-membership-type="account.primary?.membershipType"
            ><span class="login-display-name">{{ account.name }}</span
            ><span v-if="account.nameCode" class="login-name-code"
              >#{{ account.nameCode }}</span
            ></span
          ><button
            v-if="!railCollapsed"
            type="button"
            aria-label="Sign out"
            @click="signOut()"
          >
            <span aria-hidden="true">↪</span
            ><span v-if="!railCollapsed">Sign out</span>
          </button></template
        >
        <span v-else class="login-signin">
          <button
            type="button"
            aria-label="Sign in with Bungie"
            :class="{ 'login-attention': loginNotice }"
            :title="loginNotice || undefined"
            :disabled="!preferencesReady"
            @click="signIn"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 22v-3a8 8 0 0 1 16 0v3" /></svg
            ><span v-if="!railCollapsed">Sign in with Bungie</span>
          </button>
          <!-- Bungie signs in its current account without asking, so explain
               how to switch accounts. -->
          <button
            v-if="!railCollapsed"
            type="button"
            class="tooltip-only login-help"
            aria-label="About signing in with a different account"
            @mouseenter="
              openTooltip($event, { kind: 'note', text: switchHelp })
            "
            @mouseleave="closeTooltip"
            @focus="openTooltip($event, { kind: 'note', text: switchHelp })"
            @blur="closeTooltip"
            @keydown.esc="closeTooltip"
          >
            ?
          </button>
        </span>
      </div>
    </div>
    <p v-if="loginNotice && !railCollapsed" class="login-notice" role="status">
      {{ loginNotice }}
    </p>
    <label
      v-if="account"
      v-show="!railCollapsed"
      class="player-list-control select-control control-field"
      ><span>Players shown</span
      ><select
        aria-label="Players shown"
        :value="playerList"
        :disabled="!preferencesReady"
        @change="
          changePlayerList(
            ($event.target as HTMLSelectElement).value as PlayerList,
          )
        "
      >
        <option value="clan">Selected clan</option>
        <option value="friends" :disabled="!account">My friends</option>
        <option value="combined" :disabled="!account">
          My clan and friends
        </option>
      </select></label
    >
    <div v-show="!railCollapsed" id="clan-menu" class="sidebar-content">
      <p class="muted small">
        {{
          roster
            ? `${guardianCount} ${plural('guardian', guardianCount)}`
            : busy
              ? 'Connecting to Bungie'
              : 'Check the connection notice'
        }}
      </p>
      <nav class="sidebar-pages" aria-label="Pages">
        <a href="#/" class="nav-home" :class="{ active: isHome }"
          >Overview <span>↗</span></a
        >
        <div
          v-for="group in catalogGroups"
          :key="group.name"
          class="sidebar-section"
        >
          <button
            :id="`${group.id}-toggle`"
            class="eyebrow section-toggle"
            :aria-expanded="openSections.includes(group.category)"
            :aria-controls="group.id"
            @click="toggleSection(group.category)"
          >
            <span>{{ group.name }}</span
            ><svg
              viewBox="0 0 20 20"
              aria-hidden="true"
              :class="{ expanded: openSections.includes(group.category) }"
            >
              <path
                d="m7 4 6 6-6 6"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
          <div
            v-show="openSections.includes(group.category)"
            :id="group.id"
            class="seal-nav"
            role="group"
            :aria-labelledby="`${group.id}-toggle`"
          >
            <a
              v-for="page in group.pages"
              :key="page.id"
              :href="`#/${pageMode(page)}/${page.id}`"
              :class="{
                active: routeId === page.id || groupedPage?.id === page.id,
              }"
              :aria-current="
                routeId === page.id || groupedPage?.id === page.id
                  ? 'page'
                  : undefined
              "
              ><span
                >{{ page.name
                }}<small v-if="sealsById[page.id]?.legacy" class="legacy-label"
                  >Legacy</small
                ></span
              ><svg
                class="nav-chevron"
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
              >
                <path
                  d="m7 4 6 6-6 6"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                /></svg
            ></a>
          </div>
        </div>
      </nav>
      <div class="sidebar-bottom">
        <span class="small">Stored in this browser</span
        ><button class="text-button" :disabled="busy" @click="clearCache">
          Clear API cache
        </button>
      </div>
    </div>
  </aside>
</template>
