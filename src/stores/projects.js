import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { addActivity } from '../services/api'

const delay = (ms = 400) => new Promise(res => setTimeout(res, ms))

// Bug scan rules — each rule checks a project's metadata and returns detected issues
const SCAN_RULES = [
  {
    id: 'no-tests',
    check: (p) => !p.hasTests,
    severity: 'High',
    title: (p) => `No test suite configured in "${p.name}"`,
    description: 'Project has no automated tests. Bugs may go undetected before deployment.',
    tags: ['testing', 'quality'],
  },
  {
    id: 'no-ci',
    check: (p) => !p.hasCi,
    severity: 'Medium',
    title: (p) => `Missing CI/CD pipeline in "${p.name}"`,
    description: 'No continuous integration configured. Code is not automatically validated on each push.',
    tags: ['devops', 'ci'],
  },
  {
    id: 'outdated-deps',
    check: (p) => p.depsOutdated,
    severity: 'High',
    title: (p) => `Outdated dependencies detected in "${p.name}"`,
    description: 'One or more packages are behind their latest stable version. This may introduce security vulnerabilities.',
    tags: ['security', 'dependencies'],
  },
  {
    id: 'no-env-config',
    check: (p) => !p.hasEnvConfig,
    severity: 'Critical',
    title: (p) => `No environment configuration in "${p.name}"`,
    description: 'Project lacks environment variable management (.env / secrets). Credentials may be hardcoded.',
    tags: ['security', 'config'],
  },
  {
    id: 'no-error-tracking',
    check: (p) => !p.hasErrorTracking,
    severity: 'Medium',
    title: (p) => `No error tracking in "${p.name}"`,
    description: 'No runtime error monitoring integrated (e.g. Sentry). Production errors will go unnoticed.',
    tags: ['monitoring', 'reliability'],
  },
  {
    id: 'no-auth',
    check: (p) => p.type === 'Web App' && !p.hasAuth,
    severity: 'Critical',
    title: (p) => `Missing authentication layer in "${p.name}"`,
    description: 'Web application has no authentication configured. All routes may be publicly accessible.',
    tags: ['auth', 'security'],
  },
  {
    id: 'no-db-backups',
    check: (p) => p.hasDatabase && !p.hasDbBackups,
    severity: 'High',
    title: (p) => `No database backup strategy in "${p.name}"`,
    description: 'A database is used but no backup policy is configured. Data loss risk is high.',
    tags: ['database', 'reliability'],
  },
  {
    id: 'no-logging',
    check: (p) => !p.hasLogging,
    severity: 'Low',
    title: (p) => `No structured logging in "${p.name}"`,
    description: 'Project does not use structured logging. Debugging production issues will be difficult.',
    tags: ['observability', 'logging'],
  },
  {
    id: 'no-rate-limit',
    check: (p) => p.type === 'API' && !p.hasRateLimit,
    severity: 'High',
    title: (p) => `No rate limiting on "${p.name}" API`,
    description: 'API endpoints have no rate limiting. Service is vulnerable to abuse and DoS attacks.',
    tags: ['security', 'api'],
  },
  {
    id: 'prod-debug-on',
    check: (p) => p.debugInProd,
    severity: 'Critical',
    title: (p) => `Debug mode enabled in production for "${p.name}"`,
    description: 'Debug flags are active in the production environment. This exposes stack traces and internal data.',
    tags: ['security', 'config'],
  },
]

function getDB(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
function setDB(key, val) { localStorage.setItem(key, JSON.stringify(val)) }

export const useProjectsStore = defineStore('projects', () => {
  const projects = ref(getDB('bn_projects', []))
  const loading = ref(false)
  const scanning = ref(null) // project id being scanned

  const total = computed(() => projects.value.length)
  const totalIssues = computed(() => projects.value.reduce((s, p) => s + (p.detectedIssues?.length || 0), 0))
  const criticalCount = computed(() => projects.value.reduce((s, p) =>
    s + (p.detectedIssues?.filter(i => i.severity === 'Critical').length || 0), 0))

  function save() { setDB('bn_projects', projects.value) }

  async function add(data, author) {
    loading.value = true
    await delay(600)
    const newProject = {
      id: `PRJ-${Date.now()}`,
      name: data.name,
      type: data.type,
      description: data.description,
      tech: data.tech,
      env: data.env || 'Development',
      // checklist flags
      hasTests: data.hasTests,
      hasCi: data.hasCi,
      depsOutdated: data.depsOutdated,
      hasEnvConfig: data.hasEnvConfig,
      hasErrorTracking: data.hasErrorTracking,
      hasAuth: data.hasAuth,
      hasDatabase: data.hasDatabase,
      hasDbBackups: data.hasDbBackups,
      hasLogging: data.hasLogging,
      hasRateLimit: data.hasRateLimit,
      debugInProd: data.debugInProd,
      status: 'scanning',
      detectedIssues: [],
      createdAt: new Date().toISOString().slice(0, 10),
      author,
    }
    projects.value.unshift(newProject)
    save()
    addActivity(author, `added project "${data.name}"`, '#6c63ff')
    loading.value = false

    // Auto scan
    await scanProject(newProject.id, author)
    return newProject
  }

  async function scanProject(id, author) {
    scanning.value = id
    const idx = projects.value.findIndex(p => p.id === id)
    if (idx === -1) { scanning.value = null; return }

    const p = projects.value[idx]
    // Simulate scanning delay (feels real)
    await delay(1800)

    const detected = SCAN_RULES
      .filter(rule => rule.check(p))
      .map((rule, i) => ({
        id: `${id}-SCAN-${i + 1}`,
        severity: rule.severity,
        title: rule.title(p),
        description: rule.description,
        tags: rule.tags,
        status: 'open',
        detectedAt: new Date().toISOString().slice(0, 10),
      }))

    projects.value[idx] = { ...p, status: 'active', detectedIssues: detected }
    save()
    scanning.value = null

    if (detected.length > 0) {
      const critical = detected.filter(i => i.severity === 'Critical').length
      addActivity(
        author || 'System',
        `scan found ${detected.length} issue${detected.length > 1 ? 's' : ''} in "${p.name}"${critical ? ` (${critical} critical)` : ''}`,
        critical ? '#e5484d' : '#f7971e'
      )
    } else {
      addActivity(author || 'System', `"${p.name}" scanned — no issues found 🎉`, '#18a979')
    }

    return detected
  }

  function remove(id) {
    projects.value = projects.value.filter(p => p.id !== id)
    save()
  }

  function resolveIssue(projectId, issueId) {
    const idx = projects.value.findIndex(p => p.id === projectId)
    if (idx === -1) return
    const p = projects.value[idx]
    p.detectedIssues = p.detectedIssues.map(i =>
      i.id === issueId ? { ...i, status: 'resolved' } : i
    )
    projects.value[idx] = { ...p }
    save()
  }

  return { projects, loading, scanning, total, totalIssues, criticalCount, add, scanProject, remove, resolveIssue }
})
