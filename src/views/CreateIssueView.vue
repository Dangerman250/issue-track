<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">Report New Bug</div>
        <div class="page-sub">Fill in the details to create an issue</div>
      </div>
    </div>

    <div class="form-wrap">
      <div class="card">
        <div class="form-group">
          <label>Issue Title *</label>
          <input type="text" v-model="form.title" placeholder="Short, descriptive title…" />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>priority</label>
            <select v-model="form.priority">
              <option>Critical</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
          <div class="form-group">
            <label>status</label>
            <select v-model="form.status">
              <option>open</option>
              <option>in progress</option>
              <option>resolved</option>
              <option>closed</option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>assignee</label>
            <select v-model="form.assignee">
              <option v-for="m in teamMembers" :key="m">{{ m }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Environment</label>
            <select v-model="form.env">
              <option>Production</option>
              <option>Staging</option>
              <option>Development</option>
              <option>QA</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>tags <span style="color:var(--text3);font-weight:400">(comma separated)</span></label>
          <input type="text" v-model="form.tagsRaw" placeholder="ui, auth, performance" />
        </div>

        <div class="form-group">
          <label>description *</label>
          <textarea v-model="form.description" placeholder="Describe the bug — what happened, expected vs actual behavior…"></textarea>
        </div>

        <div class="form-group">
          <label>Steps to Reproduce</label>
          <textarea
            v-model="form.steps"
            style="min-height:80px"
            placeholder="1. Go to…&#10;2. Click on…&#10;3. See error"
          ></textarea>
        </div>

        <div v-if="errors.length" class="error-box">
          <div v-for="e in errors" :key="e">⚠️ {{ e }}</div>
        </div>

        <div class="action-row">
          <button class="btn btn-primary" :disabled="issuesStore.loading" @click="handleSubmit">
            {{ issuesStore.loading ? 'Submitting…' : 'Submit Issue' }}
          </button>
          <router-link to="/app/issues" class="btn btn-ghost">cancel</router-link>
        </div>
      </div>

      <!-- Preview card -->
      <div class="card preview-card">
        <div class="card-title">👁 Preview</div>
        <div style="margin-bottom:10px">
          <div style="font-weight:600;margin-bottom:6px">{{ form.title || 'Untitled issue' }}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span :class="'status status-' + form.status.replace(' ','-')">{{ form.status }}</span>
            <span :class="'priority prio-' + form.priority.toLowerCase()">{{ form.priority }}</span>
          </div>
        </div>
        <div v-if="form.description" style="font-size:.85rem;color:var(--text2);line-height:1.6;margin-bottom:10px">
          {{ form.description.slice(0, 120) }}{{ form.description.length > 120 ? '…' : '' }}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:4px">
          <span v-for="t in previewtags" :key="t" class="tag">{{ t }}</span>
        </div>
        <div style="margin-top:12px;font-size:.8rem;color:var(--text3)">
          assignee: {{ form.assignee }} · {{ form.env }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useIssuesStore } from '../stores/issues'
import { useAuthStore }   from '../stores/auth'
import { useToastStore }  from '../stores/toast'

const router       = useRouter()
const issuesStore  = useIssuesStore()
const auth         = useAuthStore()
const toast        = useToastStore()

const teamMembers = ['Alex Dev','Jamie Chen','Sam Rivera','Jordan Kim','Taylor Smith','Morgan Lee']

const form = reactive({
  title: '', priority: 'Medium', status: 'open',
  assignee: auth.fullName, env: 'Production',
  tagsRaw: '', description: '', steps: ''
})

const errors = ref([])

const previewtags = computed(() =>
  form.tagsRaw.split(',').map(t => t.trim()).filter(Boolean)
)

async function handleSubmit() {
  errors.value = []
  if (!form.title.trim())       errors.value.push('Title is required.')
  if (!form.description.trim()) errors.value.push('description is required.')
  if (errors.value.length) return

  const issue = await issuesStore.create({
    title:       form.title,
    priority:    form.priority,
    status:      form.status,
    assignee:    form.assignee,
    env:         form.env,
    tags:        previewtags.value,
    description: form.description,
    steps:       form.steps,
  }, auth.fullName)

  if (issue) {
    toast.success('Issue reported successfully 🐛')
    router.push('/app/issues')
  } else {
    toast.error('Failed to create issue')
  }
}
</script>

<style scoped>
.form-wrap { display:grid; grid-template-columns:1fr 320px; gap:24px; max-width:1000px; }
@media(max-width:900px){ .form-wrap{ grid-template-columns:1fr; } }
.preview-card { height:fit-content; position:sticky; top:80px; }
.error-box { background:#ff475718; border:1px solid #ff475755; border-radius:9px; padding:14px; margin-bottom:16px; font-size:.85rem; color:var(--accent2); display:flex; flex-direction:column; gap:6px; }
.action-row { display:flex; gap:12px; margin-top:8px; }
</style>
