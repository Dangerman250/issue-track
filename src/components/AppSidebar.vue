<template>
  <aside class="sidebar" :class="{ open: isOpen }">
    <!-- Logo -->
    <div class="sidebar-logo">
      <div class="logo-mark">🐛</div>
      <span>bugnest</span>
    </div>

    <!-- Nav sections -->
    <div class="sidebar-nav">
      <div class="sidebar-section">
        <div class="section-label">main</div>
        <router-link class="sidebar-item" to="/app/dashboard" active-class="active">
          <div class="si-icon">📊</div>
          <span>dashboard</span>
        </router-link>
        <router-link class="sidebar-item" to="/app/issues" active-class="active">
          <div class="si-icon">🐞</div>
          <span>issues</span>
          <span v-if="issuesStore.openCount" class="sidebar-badge">{{ issuesStore.openCount }}</span>
        </router-link>
        <router-link class="sidebar-item" to="/app/create" active-class="active">
          <div class="si-icon">➕</div>
          <span>report bug</span>
        </router-link>
        <router-link class="sidebar-item" to="/app/projects" active-class="active">
          <div class="si-icon">🗂</div>
          <span>projects</span>
          <span v-if="projectsStore.criticalCount" class="sidebar-badge" style="background:var(--accent2)">{{ projectsStore.criticalCount }}</span>
        </router-link>
      </div>

      <div class="sidebar-section">
        <div class="section-label">workspace</div>
        <router-link class="sidebar-item" to="/app/team" active-class="active">
          <div class="si-icon">👥</div>
          <span>team</span>
        </router-link>
        <router-link class="sidebar-item" to="/app/activity" active-class="active">
          <div class="si-icon">⚡</div>
          <span>activity</span>
        </router-link>
      </div>

      <div class="sidebar-section">
        <div class="section-label">account</div>
        <router-link class="sidebar-item" to="/app/profile" active-class="active">
          <div class="si-icon">👤</div>
          <span>my profile</span>
        </router-link>
        <div class="sidebar-item danger" @click="handleLogout">
          <div class="si-icon danger-icon">🚪</div>
          <span>sign out</span>
        </div>
      </div>
    </div>

    <!-- User profile card at bottom -->
    <div class="sidebar-footer">
      <router-link to="/app/profile" class="user-profile-card">
        <div class="user-avatar-wrap">
          <div class="user-avatar">
            <img v-if="auth.user?.avatarUrl" :src="auth.user.avatarUrl" alt="profile" />
            <span v-else>{{ auth.initials }}</span>
          </div>
          <div class="user-status-dot"></div>
        </div>
        <div class="user-info">
          <div class="user-name">{{ auth.fullName }}</div>
          <div class="user-role">
            <span class="role-dot" :class="roleClass"></span>
            {{ auth.user?.role }}
          </div>
        </div>
        <div class="user-chevron">›</div>
      </router-link>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useIssuesStore } from '../stores/issues'
import { useProjectsStore } from '../stores/projects'
import { useToastStore } from '../stores/toast'
import { useRouter } from 'vue-router'

defineProps({ isOpen: Boolean })

const auth = useAuthStore()
const issuesStore = useIssuesStore()
const projectsStore = useProjectsStore()
const toast = useToastStore()
const router = useRouter()

const roleClass = computed(() => {
  const r = auth.user?.role?.toLowerCase()
  if (r === 'admin') return 'role-admin'
  if (r === 'developer' || r === 'senior developer') return 'role-dev'
  if (r === 'tester') return 'role-tester'
  return 'role-other'
})

function handleLogout() {
  auth.logout()
  toast.info('signed out successfully')
  router.push('/')
}
</script>

<style scoped>
.sidebar {
  width: var(--sidebar-w);
  background: var(--bg2);
  border-right: 1px solid var(--border);
  display: flex; flex-direction: column;
  position: fixed; top: 0; left: 0; bottom: 0; z-index: 100;
  transition: transform var(--transition);
  box-shadow: 4px 0 24px rgba(0,0,0,0.4);
}

.sidebar-logo {
  padding: 22px 18px 18px;
  font-family: 'Outfit', sans-serif; font-weight: 800; font-size: 1.25rem;
  display: flex; align-items: center; gap: 10px;
  border-bottom: 1px solid var(--border);
  letter-spacing: -0.03em; color: var(--text);
}
.logo-mark {
  width: 34px; height: 34px;
  background: var(--surface3);
  border-radius: 9px;
  display: flex; align-items: center; justify-content: center;
  font-size: 16px;
  box-shadow: 0 0 0 1px var(--border2);
}

.sidebar-nav { flex: 1; overflow-y: auto; padding: 10px 0; }
.sidebar-section { margin-bottom: 6px; }
.section-label {
  padding: 14px 18px 6px;
  font-size: 0.62rem; font-weight: 700; letter-spacing: 0.12em;
  color: var(--text3); text-transform: uppercase;
  font-family: 'JetBrains Mono', monospace;
}

.sidebar-item {
  display: flex; align-items: center; gap: 10px;
  padding: 9px 10px 9px 14px; margin: 2px 8px;
  border-radius: 9px; cursor: pointer;
  color: var(--text2); font-size: 0.84rem;
  transition: all var(--transition); text-decoration: none;
  font-weight: 500;
}
.sidebar-item span { flex: 1; }
.sidebar-item:hover { background: var(--surface2); color: var(--text); }
.sidebar-item.active {
  background: var(--accent-light);
  color: var(--text);
  font-weight: 600;
}
.sidebar-item.active .si-icon {
  background: var(--accent);
  box-shadow: 0 0 0 1px var(--border2);
}
.sidebar-item.danger { color: var(--danger); }
.sidebar-item.danger:hover { background: var(--danger-light); }

.si-icon {
  width: 28px; height: 28px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 7px;
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; flex-shrink: 0;
  transition: all var(--transition);
}

.sidebar-badge {
  background: var(--accent); color: #fff;
  font-size: 0.62rem; font-weight: 700;
  padding: 2px 7px; border-radius: 50px;
  font-family: 'JetBrains Mono', monospace;
  box-shadow: none;
}

.sidebar-footer { padding: 12px; border-top: 1px solid var(--border); }
.user-profile-card {
  display: flex; align-items: center; gap: 11px;
  padding: 11px 12px; border-radius: 10px;
  background: var(--surface); border: 1px solid var(--border2);
  cursor: pointer; text-decoration: none; color: inherit;
  transition: all var(--transition);
  box-shadow: var(--shadow-sm);
}
.user-profile-card:hover {
  border-color: var(--accent);
  background: var(--surface2);
  box-shadow: none;
  transform: translateY(-1px);
}
.user-avatar-wrap { position: relative; flex-shrink: 0; }
.user-avatar {
  width: 38px; height: 38px; border-radius: 50%;
  background: var(--surface3);
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 0.88rem; color: #fff; overflow: hidden;
  border: 2px solid var(--border2);
  box-shadow: 0 0 0 2px var(--accent-glow);
}
.user-avatar img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
.user-status-dot {
  position: absolute; bottom: 0; right: 0;
  width: 10px; height: 10px; border-radius: 50%;
  background: var(--success);
  border: 2px solid var(--bg2);
  box-shadow: 0 0 6px var(--success);
}
.user-info { flex: 1; min-width: 0; }
.user-name {
  font-size: 0.83rem; font-weight: 700; color: var(--text);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  letter-spacing: -0.01em;
}
.user-role {
  font-size: 0.71rem; color: var(--text3); margin-top: 2px;
  display: flex; align-items: center; gap: 5px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.role-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
.role-admin  { background: var(--danger); box-shadow: 0 0 4px var(--danger); }
.role-dev    { background: var(--accent); box-shadow: 0 0 4px var(--accent); }
.role-tester { background: var(--success); box-shadow: 0 0 4px var(--success); }
.role-other  { background: var(--warning); }
.user-chevron {
  font-size: 1.1rem; color: var(--text3); font-weight: 300;
  transition: transform var(--transition);
}
.user-profile-card:hover .user-chevron { transform: translateX(2px); color: var(--accent); }

@media (max-width: 720px) {
  .sidebar { transform: translateX(-100%); }
  .sidebar.open { transform: translateX(0); }
}
</style>
