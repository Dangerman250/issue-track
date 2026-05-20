<template>
  <tr @click="$emit('click')" style="cursor:pointer">
    <td><span class="issue-id">#{{ issue.id }}</span></td>
    <td><span class="issue-title">{{ issue.title }}</span></td>
    <td><span :class="'status status-' + statusClass">{{ issue.status }}</span></td>
    <td><span :class="'priority prio-' + issue.priority.toLowerCase()">{{ issue.priority }}</span></td>
    <td>{{ issue.assignee }}</td>
    <td><span v-for="t in issue.tags" :key="t" class="tag">{{ t }}</span></td>
    <td><span class="issue-date">{{ issue.created }}</span></td>
    <td @click.stop>
      <button class="btn btn-ghost del-btn" @click="$emit('delete')">🗑</button>
    </td>
  </tr>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({ issue: Object })
defineEmits(['click', 'delete'])
const statusClass = computed(() => props.issue.status.replace(' ', '-').toLowerCase())
</script>

<style scoped>
.issue-id { font-family: 'DM Mono', monospace; color: var(--text3); font-size: 0.78rem; }
.issue-title { font-weight: 500; }
.issue-date { font-size: 0.8rem; color: var(--text3); font-family: 'DM Mono', monospace; }
.del-btn { padding: 5px 10px; font-size: 0.78rem; }
</style>
