<template>
  <div class="page">
    <!-- Page header -->
    <div class="page-header">
      <div>
        <div class="page-title">🗂 Projects</div>
        <div class="page-sub">Add projects and let BugNest auto-scan for issues</div>
      </div>
      <button class="btn btn-primary" @click="showModal = true">
        <span style="font-size:1.1em">+</span> New Project
      </button>
    </div>

    <!-- Stats row -->
    <div class="proj-stats">
      <div class="pstat" v-for="s in statsCards" :key="s.label" :style="{ '--c': s.color }">
        <div class="pstat-icon">{{ s.icon }}</div>
        <div class="pstat-n">{{ s.n }}</div>
        <div class="pstat-l">{{ s.label }}</div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-if="projectsStore.projects.length === 0" class="empty-proj">
      <div class="empty-lottie">
        <div class="radar-wrap">
          <div class="radar-ring r1"></div>
          <div class="radar-ring r2"></div>
          <div class="radar-ring r3"></div>
          <div class="radar-center">🔍</div>
        </div>
      </div>
      <div class="empty-title">No projects yet</div>
      <div class="empty-desc">Add your first project and BugNest will automatically scan it for issues.</div>
      <button class="btn btn-primary" style="margin-top:20px" @click="showModal = true">+ Add First Project</button>
    </div>

    <!-- Projects grid -->
    <div class="proj-grid" v-else>
      <div
        v-for="(proj, idx) in projectsStore.projects"
        :key="proj.id"
        class="proj-card"
        :class="{ 'is-scanning': projectsStore.scanning === proj.id }"
        :style="{ '--delay': idx * 0.08 + 's' }"
      >
        <!-- Scan shimmer overlay -->
        <div v-if="projectsStore.scanning === proj.id" class="scan-overlay">
          <div class="scan-beam"></div>
          <div class="scan-text">
            <span class="scan-dot"></span>
            Scanning for issues…
          </div>
        </div>

        <!-- Card header -->
        <div class="proj-card-header">
          <div class="proj-icon" :style="{ background: typeColor(proj.type) }">
            {{ typeIcon(proj.type) }}
          </div>
          <div class="proj-meta">
            <div class="proj-name">{{ proj.name }}</div>
            <div class="proj-type-badge">{{ proj.type }}</div>
          </div>
          <div class="proj-actions">
            <button class="icon-btn rescan-btn" title="Re-scan" @click.stop="rescan(proj)" :disabled="projectsStore.scanning === proj.id">
              <span class="rescan-icon" :class="{ spinning: projectsStore.scanning === proj.id }">↻</span>
            </button>
            <button class="icon-btn del-btn" title="Delete" @click.stop="deleteProject(proj.id)">✕</button>
          </div>
        </div>

        <div class="proj-desc">{{ proj.description || 'No description.' }}</div>

        <!-- Tech stack pills -->
        <div class="tech-stack" v-if="proj.tech">
          <span v-for="t in proj.tech.split(',').map(x=>x.trim()).filter(Boolean)" :key="t" class="tech-pill">{{ t }}</span>
        </div>

        <!-- Scan results -->
        <div class="scan-results" v-if="!projectsStore.scanning || projectsStore.scanning !== proj.id">
          <div class="scan-summary" v-if="proj.detectedIssues?.length">
            <div class="sev-count" v-for="sev in severitySummary(proj)" :key="sev.label" :style="{ color: sev.color }">
              <span class="sev-dot" :style="{ background: sev.color }"></span>
              {{ sev.count }} {{ sev.label }}
            </div>
          </div>
          <div class="no-issues" v-else-if="proj.status === 'active'">
            <span>✅ No issues detected</span>
          </div>

          <!-- Issues list (expandable) -->
          <div v-if="proj.detectedIssues?.length" class="issue-list">
            <div
              v-for="issue in proj.detectedIssues"
              :key="issue.id"
              class="scan-issue"
              :class="['sev-' + issue.severity.toLowerCase(), { resolved: issue.status === 'resolved' }]"
            >
              <div class="scan-issue-header">
                <span class="sev-badge" :class="'sev-badge-' + issue.severity.toLowerCase()">{{ issue.severity }}</span>
                <span class="scan-issue-title">{{ issue.title }}</span>
                <button
                  v-if="issue.status !== 'resolved'"
                  class="resolve-btn"
                  @click="resolve(proj.id, issue.id)"
                  title="Mark resolved"
                >✓</button>
                <span v-else class="resolved-tag">resolved</span>
              </div>
              <div class="scan-issue-desc">{{ issue.description }}</div>
              <div class="scan-issue-tags">
                <span v-for="t in issue.tags" :key="t" class="tag">{{ t }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="proj-footer">
          <span class="proj-env">{{ proj.env }}</span>
          <span class="proj-date">{{ proj.createdAt }}</span>
        </div>
      </div>
    </div>

    <!-- ADD PROJECT MODAL -->
    <Teleport to="body">
      <div v-if="showModal" class="modal-backdrop" @click.self="showModal = false">
        <div class="modal-box" @click.stop>
          <div class="modal-header">
            <div class="modal-title">🗂 Add New Project</div>
            <button class="icon-btn" @click="showModal = false">✕</button>
          </div>

          <div class="modal-body">
            <div class="form-group">
              <label>Project Name *</label>
              <input v-model="form.name" type="text" placeholder="e.g. Customer Portal, Mobile API…" />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Project Type</label>
                <select v-model="form.type">
                  <option>Web App</option>
                  <option>API</option>
                  <option>Mobile App</option>
                  <option>CLI Tool</option>
                  <option>Library</option>
                  <option>Data Pipeline</option>
                </select>
              </div>
              <div class="form-group">
                <label>Environment</label>
                <select v-model="form.env">
                  <option>Development</option>
                  <option>Staging</option>
                  <option>Production</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Tech Stack <span style="color:var(--text3);font-weight:400">(comma separated)</span></label>
              <input v-model="form.tech" type="text" placeholder="Vue, Node.js, PostgreSQL, Docker…" />
            </div>

            <div class="form-group">
              <label>Description</label>
              <textarea v-model="form.description" placeholder="Briefly describe the project…" style="min-height:70px"></textarea>
            </div>

            <!-- Checklist for auto-scan -->
            <div class="checklist-section">
              <div class="checklist-title">🔍 Auto-Scan Checklist</div>
              <div class="checklist-sub">BugNest will scan based on your answers below</div>
              <div class="checklist-grid">
                <label class="check-item" v-for="item in checklistItems" :key="item.key">
                  <input type="checkbox" v-model="form[item.key]" />
                  <div class="check-body">
                    <div class="check-label">{{ item.label }}</div>
                    <div class="check-desc">{{ item.desc }}</div>
                  </div>
                </label>
              </div>
              <!-- Special items (unchecked = bad) -->
              <div class="checklist-grid" style="margin-top:10px">
                <label class="check-item warn-item" v-for="item in warnItems" :key="item.key">
                  <input type="checkbox" v-model="form[item.key]" />
                  <div class="check-body">
                    <div class="check-label">⚠️ {{ item.label }}</div>
                    <div class="check-desc">{{ item.desc }}</div>
                  </div>
                </label>
              </div>
            </div>

            <div v-if="formError" class="error-box" style="margin-top:14px">⚠️ {{ formError }}</div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-ghost" @click="showModal = false">Cancel</button>
            <button class="btn btn-primary" :disabled="projectsStore.loading" @click="submit">
              {{ projectsStore.loading ? 'Creating…' : '🚀 Create & Scan' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useProjectsStore } from '../stores/projects'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'

const projectsStore = useProjectsStore()
const auth = useAuthStore()
const toast = useToastStore()

const showModal = ref(false)
const formError = ref('')

const form = reactive({
  name: '', type: 'Web App', env: 'Development', tech: '', description: '',
  hasTests: false, hasCi: false, depsOutdated: false,
  hasEnvConfig: false, hasErrorTracking: false,
  hasAuth: false, hasDatabase: false, hasDbBackups: false,
  hasLogging: false, hasRateLimit: false, debugInProd: false,
})

const checklistItems = [
  { key: 'hasTests',        label: 'Has test suite',        desc: 'Unit / integration tests configured' },
  { key: 'hasCi',          label: 'CI/CD pipeline',         desc: 'Automated build & deploy on push' },
  { key: 'hasEnvConfig',   label: 'Env config (.env)',      desc: 'Secrets managed via env variables' },
  { key: 'hasErrorTracking',label: 'Error tracking',        desc: 'Sentry or similar integrated' },
  { key: 'hasAuth',        label: 'Authentication',         desc: 'Auth layer in place (JWT, OAuth…)' },
  { key: 'hasDatabase',    label: 'Uses a database',        desc: 'Connects to a DB / persistent store' },
  { key: 'hasDbBackups',   label: 'DB backups enabled',     desc: 'Regular database backup policy set' },
  { key: 'hasLogging',     label: 'Structured logging',     desc: 'Logs are collected and structured' },
  { key: 'hasRateLimit',   label: 'Rate limiting',          desc: 'API endpoints throttled against abuse' },
]

const warnItems = [
  { key: 'depsOutdated',  label: 'Dependencies are outdated', desc: 'Check if you have stale packages' },
  { key: 'debugInProd',   label: 'Debug mode in production',  desc: 'Debug flags left on in prod env' },
]

const statsCards = computed(() => [
  { icon: '🗂', label: 'Projects', n: projectsStore.total, color: '#3f4452' },
  { icon: '🐛', label: 'Detected Issues', n: projectsStore.totalIssues, color: '#888888' },
  { icon: '🔴', label: 'Critical', n: projectsStore.criticalCount, color: '#ffffff' },
])

function typeIcon(type) {
  return { 'Web App':'🌐', 'API':'⚡', 'Mobile App':'📱', 'CLI Tool':'💻', 'Library':'📦', 'Data Pipeline':'🔄' }[type] || '🗂'
}
function typeColor(type) {
  return { 'Web App':'#6c63ff22', 'API':'#aaaaaa22', 'Mobile App':'#88888822', 'CLI Tool':'#3f445222', 'Library':'#5b96f722', 'Data Pipeline':'#ffffff22' }[type] || '#3f445222'
}

function severitySummary(proj) {
  const counts = {}
  const colors = { Critical:'#ffffff', High:'#888888', Medium:'#3f4452', Low:'#aaaaaa' }
  proj.detectedIssues?.forEach(i => { if (i.status !== 'resolved') counts[i.severity] = (counts[i.severity]||0)+1 })
  return Object.entries(counts).map(([label, count]) => ({ label, count, color: colors[label] || '#888' }))
}

async function submit() {
  formError.value = ''
  if (!form.name.trim()) { formError.value = 'Project name is required.'; return }
  showModal.value = false
  const proj = await projectsStore.add({ ...form }, auth.fullName)
  if (proj) toast.success(`"${form.name}" added and scanned!`)
  Object.assign(form, { name:'', type:'Web App', env:'Development', tech:'', description:'',
    hasTests:false, hasCi:false, depsOutdated:false, hasEnvConfig:false,
    hasErrorTracking:false, hasAuth:false, hasDatabase:false, hasDbBackups:false,
    hasLogging:false, hasRateLimit:false, debugInProd:false })
}

function resolve(projectId, issueId) {
  projectsStore.resolveIssue(projectId, issueId)
  toast.success('Issue marked as resolved')
}

async function rescan(proj) {
  if (projectsStore.scanning) return
  toast.info(`Re-scanning "${proj.name}"…`)
  await projectsStore.scanProject(proj.id, auth.fullName)
  toast.success('Scan complete!')
}

function deleteProject(id) {
  if (!confirm('Delete this project and all its detected issues?')) return
  projectsStore.remove(id)
  toast.info('Project deleted')
}
</script>

<style scoped>
/* Stats row */
.proj-stats {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 24px;
}
.pstat {
  background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg);
  padding: 18px 20px; display: flex; align-items: center; gap: 14px;
  box-shadow: var(--shadow-sm);
  animation: fadeUp 0.5s ease both var(--delay, 0s);
}
.pstat-icon { font-size: 22px; }
.pstat-n { font-family: 'Outfit', sans-serif; font-weight: 800; font-size: 1.7rem; color: var(--c); line-height: 1; }
.pstat-l { font-size: 0.75rem; color: var(--text2); margin-top: 3px; font-weight: 500; }

/* Empty state */
.empty-proj { text-align: center; padding: 60px 20px; }
.radar-wrap { position: relative; width: 90px; height: 90px; margin: 0 auto 24px; display: flex; align-items: center; justify-content: center; }
.radar-ring {
  position: absolute; border-radius: 50%; border: 2px solid var(--accent);
  opacity: 0; animation: radarPulse 2.4s ease-out infinite;
}
.r1 { width: 90px; height: 90px; animation-delay: 0s; }
.r2 { width: 60px; height: 60px; animation-delay: 0.5s; }
.r3 { width: 32px; height: 32px; animation-delay: 1s; }
.radar-center { font-size: 26px; z-index: 1; }
@keyframes radarPulse {
  0% { transform: scale(0.3); opacity: 0.9; }
  100% { transform: scale(1.3); opacity: 0; }
}
.empty-title { font-size: 1.2rem; font-weight: 700; color: var(--text); margin-bottom: 8px; }
.empty-desc { font-size: 0.88rem; color: var(--text3); max-width: 360px; margin: 0 auto; line-height: 1.6; }

/* Projects grid */
.proj-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 20px;
}
.proj-card {
  background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg);
  padding: 20px; position: relative; overflow: hidden;
  box-shadow: var(--shadow-sm); transition: box-shadow var(--transition), transform var(--transition);
  animation: fadeUp 0.5s ease both var(--delay, 0s);
}
.proj-card:hover { box-shadow: var(--shadow); transform: translateY(-2px); }
.proj-card.is-scanning { border-color: var(--accent); }

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Scan overlay */
.scan-overlay {
  position: absolute; inset: 0; background: rgba(63,68,82,0.04);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  z-index: 10; border-radius: var(--radius-lg); overflow: hidden;
}
.scan-beam {
  position: absolute; top: 0; left: 0; right: 0; height: 3px;
  background: linear-gradient(90deg, transparent, var(--accent), transparent);
  animation: scanBeam 1.4s linear infinite;
}
@keyframes scanBeam {
  0% { top: 0; opacity: 1; }
  100% { top: 100%; opacity: 0.3; }
}
.scan-text {
  display: flex; align-items: center; gap: 10px;
  background: var(--surface); border: 1px solid var(--border);
  border-radius: 99px; padding: 8px 18px; font-size: 0.82rem;
  font-weight: 600; color: var(--accent); box-shadow: var(--shadow);
}
.scan-dot {
  width: 8px; height: 8px; border-radius: 50%; background: var(--accent);
  animation: blink 1s ease-in-out infinite;
}
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.2} }

/* Card header */
.proj-card-header { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 10px; }
.proj-icon {
  width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center; font-size: 18px;
}
.proj-meta { flex: 1; min-width: 0; }
.proj-name { font-weight: 700; font-size: 0.95rem; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.proj-type-badge { font-size: 0.7rem; color: var(--text3); font-weight: 500; margin-top: 2px; font-family: 'JetBrains Mono', monospace; }
.proj-actions { display: flex; gap: 6px; flex-shrink: 0; }
.icon-btn {
  width: 28px; height: 28px; border: none; border-radius: 6px; cursor: pointer;
  background: var(--surface2); color: var(--text2); font-size: 0.8rem;
  display: flex; align-items: center; justify-content: center;
  transition: all var(--transition);
}
.icon-btn:hover { background: var(--border); color: var(--text); }
.icon-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.rescan-btn:hover { background: var(--accent-light); color: var(--accent); }
.del-btn:hover { background: var(--accent2-light); color: var(--accent2); }
.rescan-icon { display: inline-block; font-size: 1rem; }
.rescan-icon.spinning { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.proj-desc { font-size: 0.82rem; color: var(--text2); line-height: 1.55; margin-bottom: 10px; }

/* Tech stack */
.tech-stack { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 14px; }
.tech-pill {
  font-size: 0.68rem; background: var(--surface2); border: 1px solid var(--border);
  border-radius: 99px; padding: 2px 9px; color: var(--text2); font-family: 'JetBrains Mono', monospace;
}

/* Scan results */
.scan-summary { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; }
.sev-count { display: flex; align-items: center; gap: 5px; font-size: 0.78rem; font-weight: 700; font-family: 'JetBrains Mono', monospace; }
.sev-dot { width: 7px; height: 7px; border-radius: 50%; }
.no-issues { font-size: 0.82rem; color: var(--accent3); font-weight: 600; margin-bottom: 8px; }

/* Issue list */
.issue-list { display: flex; flex-direction: column; gap: 8px; }
.scan-issue {
  border-radius: 9px; border: 1px solid var(--border); padding: 10px 12px;
  animation: slideIn 0.35s ease both;
  transition: opacity 0.3s;
}
.scan-issue.resolved { opacity: 0.45; }
@keyframes slideIn { from { opacity:0; transform:translateX(-8px); } to { opacity:1; transform:none; } }

.scan-issue.sev-critical { border-left: 3px solid #ffffff; background: #fff5f5; }
.scan-issue.sev-high { border-left: 3px solid #888888; background: #fff8f3; }
.scan-issue.sev-medium { border-left: 3px solid #3f4452; background: var(--surface2); }
.scan-issue.sev-low { border-left: 3px solid #aaaaaa; background: #f2fdf8; }

.scan-issue-header { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 6px; }
.sev-badge { font-size: 0.62rem; font-weight: 700; padding: 2px 7px; border-radius: 99px; flex-shrink: 0; margin-top: 1px; font-family: 'JetBrains Mono', monospace; }
.sev-badge-critical { background: #ffefef; color: #ffffff; }
.sev-badge-high { background: #fff3e0; color: #d96a17; }
.sev-badge-medium { background: var(--accent-light); color: var(--accent); }
.sev-badge-low { background: var(--accent3-light); color: var(--accent3); }
.scan-issue-title { font-size: 0.8rem; font-weight: 600; color: var(--text); flex: 1; line-height: 1.4; }
.resolve-btn {
  background: var(--accent3-light); border: none; border-radius: 5px; padding: 2px 8px;
  font-size: 0.72rem; font-weight: 700; color: var(--accent3); cursor: pointer; flex-shrink: 0;
  transition: all var(--transition);
}
.resolve-btn:hover { background: var(--accent3); color: #fff; }
.resolved-tag { font-size: 0.65rem; color: var(--accent3); font-weight: 600; font-family: 'JetBrains Mono', monospace; flex-shrink: 0; }
.scan-issue-desc { font-size: 0.75rem; color: var(--text2); line-height: 1.5; margin-bottom: 6px; }
.scan-issue-tags { display: flex; flex-wrap: wrap; gap: 4px; }

/* Footer */
.proj-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border); }
.proj-env { font-size: 0.7rem; font-family: 'JetBrains Mono', monospace; color: var(--text3); background: var(--surface2); padding: 2px 8px; border-radius: 5px; }
.proj-date { font-size: 0.7rem; color: var(--text3); font-family: 'JetBrains Mono', monospace; }

/* MODAL */
.modal-backdrop {
  position: fixed; inset: 0; background: rgba(0,0,0,0.45);
  display: flex; align-items: center; justify-content: center;
  z-index: 999; padding: 20px;
  animation: fadeIn 0.15s ease;
}
@keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
.modal-box {
  background: var(--surface); border-radius: var(--radius-lg);
  width: 100%; max-width: 620px; max-height: 90vh;
  display: flex; flex-direction: column;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
  animation: modalIn 0.22s cubic-bezier(0.34,1.56,0.64,1);
}
@keyframes modalIn { from { opacity:0; transform:scale(0.92) translateY(16px); } to { opacity:1; transform:none; } }
.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 18px 22px 14px; border-bottom: 1px solid var(--border);
}
.modal-title { font-weight: 700; font-size: 1rem; color: var(--text); }
.modal-body { flex: 1; overflow-y: auto; padding: 20px 22px; }
.modal-footer {
  display: flex; justify-content: flex-end; gap: 10px;
  padding: 14px 22px; border-top: 1px solid var(--border);
}

/* Checklist */
.checklist-section { background: var(--bg); border: 1px solid var(--border); border-radius: 10px; padding: 16px; margin-top: 4px; }
.checklist-title { font-weight: 700; font-size: 0.85rem; color: var(--text); margin-bottom: 3px; }
.checklist-sub { font-size: 0.75rem; color: var(--text3); margin-bottom: 12px; }
.checklist-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
@media (max-width: 500px) { .checklist-grid { grid-template-columns: 1fr; } }
.check-item {
  display: flex; align-items: flex-start; gap: 10px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 8px;
  padding: 10px 12px; cursor: pointer; transition: all var(--transition);
}
.check-item:hover { border-color: var(--accent); background: var(--accent-light); }
.check-item input[type=checkbox] { margin-top: 2px; flex-shrink: 0; accent-color: var(--accent); }
.warn-item:hover { border-color: var(--accent2); background: var(--accent2-light); }
.warn-item input[type=checkbox] { accent-color: var(--accent2); }
.check-label { font-size: 0.8rem; font-weight: 600; color: var(--text); }
.check-desc { font-size: 0.72rem; color: var(--text3); margin-top: 2px; line-height: 1.4; }

.error-box { background: #ff475718; border: 1px solid #ff475755; border-radius: 9px; padding: 12px 14px; font-size: .85rem; color: var(--accent2); }
</style>
