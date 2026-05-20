<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">dashboard</div>
        <div class="page-sub">welcome back, {{ auth.user?.firstName }} 👋 here's what's happening</div>
      </div>
      <router-link to="/app/create" class="btn btn-primary">+ report bug</router-link>
    </div>

    <!-- Stat Cards -->
    <div class="grid-4" style="margin-bottom: 22px">
      <div class="stat-card" v-for="s in statCards" :key="s.label">
        <div class="stat-card-icon" :style="{ background: s.bg }">{{ s.icon }}</div>
        <div>
          <div class="stat-card-n" :style="{ color: s.color }">{{ s.n }}</div>
          <div class="stat-card-l">{{ s.label }}</div>
          <div class="stat-card-delta" :style="{ color: s.deltaColor }">{{ s.delta }}</div>
        </div>
      </div>
    </div>

    <!-- Charts -->
    <div class="grid-2" style="margin-bottom: 22px">

      <!-- Line / Area Chart -->
      <div class="card chart-card">
        <div class="chart-card-header">
          <div>
            <div class="card-title" style="margin-bottom:2px">issues this week</div>
            <div class="chart-subtitle">daily bug reports — last 7 days</div>
          </div>
          <div class="chart-badge">+12% <span>↑</span></div>
        </div>

        <div class="chart-area-wrap">
          <svg ref="chartSvg" viewBox="0 0 460 130" preserveAspectRatio="none" class="chart-svg">
            <defs>
              <linearGradient id="dashAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stop-color="rgba(255,255,255,0.14)"/>
                <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
              </linearGradient>
              <linearGradient id="dashLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%"   stop-color="rgba(255,255,255,0.3)"/>
                <stop offset="50%"  stop-color="rgba(255,255,255,1)"/>
                <stop offset="100%" stop-color="rgba(255,255,255,0.7)"/>
              </linearGradient>
              <filter id="dashGlow">
                <feGaussianBlur stdDeviation="2" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <filter id="dotGlow">
                <feGaussianBlur stdDeviation="3" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            <!-- Horizontal grid lines -->
            <line x1="0" y1="20"  x2="460" y2="20"  stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
            <line x1="0" y1="50"  x2="460" y2="50"  stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
            <line x1="0" y1="80"  x2="460" y2="80"  stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
            <line x1="0" y1="110" x2="460" y2="110" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>

            <!-- Y-axis tick labels -->
            <text x="4" y="18"  font-size="8" fill="rgba(255,255,255,0.2)" font-family="JetBrains Mono">90</text>
            <text x="4" y="48"  font-size="8" fill="rgba(255,255,255,0.2)" font-family="JetBrains Mono">60</text>
            <text x="4" y="78"  font-size="8" fill="rgba(255,255,255,0.2)" font-family="JetBrains Mono">40</text>
            <text x="4" y="108" font-size="8" fill="rgba(255,255,255,0.2)" font-family="JetBrains Mono">20</text>

            <!-- Area fill -->
            <path class="dash-area"
              d="M38,104 C85,104 85,72 132,72 C179,72 179,42 226,42 C273,42 273,68 320,68 C367,68 367,28 414,28 C437,28 448,14 460,14 L460,130 L38,130 Z"/>

            <!-- Main line -->
            <path class="dash-line" filter="url(#dashGlow)"
              d="M38,104 C85,104 85,72 132,72 C179,72 179,42 226,42 C273,42 273,68 320,68 C367,68 367,28 414,28 C437,28 448,14 460,14"/>

            <!-- Vertical hover guides (decorative) -->
            <line class="dash-vline" x1="226" y1="42" x2="226" y2="130" stroke="rgba(255,255,255,0.08)" stroke-width="1" stroke-dasharray="3,3"/>
            <line class="dash-vline" x1="414" y1="28" x2="414" y2="130" stroke="rgba(255,255,255,0.06)" stroke-width="1" stroke-dasharray="3,3"/>

            <!-- Data points -->
            <g class="dash-dots">
              <circle cx="38"  cy="104" r="3" class="ddot"/>
              <circle cx="132" cy="72"  r="3" class="ddot"/>
              <circle cx="226" cy="42"  r="3" class="ddot"/>
              <circle cx="320" cy="68"  r="3" class="ddot"/>
              <circle cx="414" cy="28"  r="4" class="ddot ddot-peak" filter="url(#dotGlow)"/>
              <circle cx="460" cy="14"  r="3.5" class="ddot ddot-last"/>
              <!-- Peak pulse rings -->
              <circle cx="414" cy="28"  r="8"  class="ddot-ring ring1"/>
              <circle cx="414" cy="28"  r="13" class="ddot-ring ring2"/>
            </g>

            <!-- Peak tooltip -->
            <g class="dash-tooltip">
              <rect x="388" y="6" width="52" height="18" rx="5"
                fill="#1a1a1a" stroke="rgba(255,255,255,0.2)" stroke-width="0.8"/>
              <text x="414" y="17.5" text-anchor="middle"
                font-size="7.5" fill="rgba(255,255,255,0.9)" font-family="JetBrains Mono">sat · 75</text>
            </g>
          </svg>
        </div>

        <!-- X-axis labels -->
        <div class="chart-xaxis">
          <span v-for="(d,i) in ['mon','tue','wed','thu','fri','sat','sun']" :key="d"
            :class="{ 'xaxis-active': i === 5 }">{{ d }}</span>
        </div>
      </div>

      <!-- Donut / Ring breakdown -->
      <div class="card donut-card">
        <div class="chart-card-header">
          <div>
            <div class="card-title" style="margin-bottom:2px">issue breakdown</div>
            <div class="chart-subtitle">by status · live</div>
          </div>
          <div class="donut-live"><span class="live-dot"></span>live</div>
        </div>

        <div class="donut-body">
          <div class="donut-wrap">
            <svg viewBox="0 0 120 120" class="donut-svg">
              <defs>
                <filter id="ringGlow">
                  <feGaussianBlur stdDeviation="2" result="b"/>
                  <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>
              <!-- Track -->
              <circle cx="60" cy="60" r="44" fill="none" stroke="#1a1a1a" stroke-width="12"/>
              <!-- Resolved — brightest -->
              <circle cx="60" cy="60" r="44" fill="none"
                stroke="rgba(255,255,255,0.85)" stroke-width="12"
                stroke-dasharray="138 138" stroke-dashoffset="-0"
                stroke-linecap="round" class="donut-seg seg-resolved"/>
              <!-- In Progress -->
              <circle cx="60" cy="60" r="44" fill="none"
                stroke="rgba(255,255,255,0.4)" stroke-width="12"
                stroke-dasharray="69 207" stroke-dashoffset="-138"
                stroke-linecap="round" class="donut-seg seg-progress"/>
              <!-- Open -->
              <circle cx="60" cy="60" r="44" fill="none"
                stroke="rgba(255,255,255,0.18)" stroke-width="12"
                stroke-dasharray="38 238" stroke-dashoffset="-207"
                stroke-linecap="round" class="donut-seg seg-open"/>
              <!-- Center text -->
              <text x="60" y="55" text-anchor="middle" font-family="Outfit" font-size="18" font-weight="800" fill="#ffffff">{{ issuesStore.stats.total }}</text>
              <text x="60" y="68" text-anchor="middle" font-family="Inter" font-size="7.5" fill="rgba(255,255,255,0.35)">TOTAL</text>
            </svg>
          </div>

          <div class="donut-legend">
            <div class="dleg-item" v-for="s in donutSegments" :key="s.label">
              <div class="dleg-bar-wrap">
                <div class="dleg-bar" :style="{ height: s.pct + '%', opacity: s.opacity }"></div>
              </div>
              <div class="dleg-info">
                <div class="dleg-label">{{ s.label }}</div>
                <div class="dleg-val">{{ s.n }}</div>
              </div>
              <div class="dleg-pct">{{ s.pct }}%</div>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- Recent Issues Table -->
    <div class="card" style="padding: 0">
      <div class="table-header">
        <div class="card-title" style="margin: 0">🕐 recent issues</div>
        <router-link to="/app/issues" class="btn btn-ghost" style="padding: 6px 14px; font-size: 0.8rem">view all →</router-link>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>id</th><th>title</th><th>status</th><th>priority</th><th>assignee</th><th>created</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="issue in issuesStore.issues.slice(0, 5)" :key="issue.id"
              style="cursor: pointer" @click="router.push('/app/issues/' + issue.id)">
              <td><span class="issue-id">#{{ issue.id }}</span></td>
              <td class="issue-title-cell">{{ issue.title }}</td>
              <td><span :class="'status status-' + issue.status.replace(' ', '-').toLowerCase()">{{ issue.status }}</span></td>
              <td><span :class="'priority prio-' + issue.priority.toLowerCase()">{{ issue.priority }}</span></td>
              <td style="font-size: 0.83rem; color: var(--text2)">{{ issue.assignee }}</td>
              <td><span class="issue-date">{{ issue.created }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useIssuesStore } from '../stores/issues'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const issuesStore = useIssuesStore()
const router = useRouter()

const statCards = computed(() => [
  { icon: '🐛', label: 'open issues',  n: issuesStore.stats.open,       color: 'var(--accent2)',  bg: 'var(--accent2-light)',  delta: '↑ 3 this week',  deltaColor: 'var(--accent2)' },
  { icon: '⚙️', label: 'in progress',  n: issuesStore.stats.inProgress, color: 'var(--accent4)',  bg: 'var(--accent4-light)',  delta: 'active',         deltaColor: 'var(--accent4)' },
  { icon: '✅', label: 'resolved',      n: issuesStore.stats.resolved,   color: 'var(--accent3)',  bg: 'var(--accent3-light)',  delta: '↑ 8 this week',  deltaColor: 'var(--accent3)' },
  { icon: '📦', label: 'total issues', n: issuesStore.stats.total,       color: 'var(--accent)',   bg: 'var(--accent-light)',   delta: 'all time',       deltaColor: 'var(--text3)' },
])

const donutSegments = computed(() => {
  const total = issuesStore.stats.total || 1
  return [
    { label: 'resolved',    n: issuesStore.stats.resolved,   pct: Math.round(issuesStore.stats.resolved   / total * 100), opacity: 0.85 },
    { label: 'in progress', n: issuesStore.stats.inProgress, pct: Math.round(issuesStore.stats.inProgress / total * 100), opacity: 0.45 },
    { label: 'open',        n: issuesStore.stats.open,       pct: Math.round(issuesStore.stats.open       / total * 100), opacity: 0.22 },
  ]
})
</script>

<style scoped>
/* ── Stat Cards ── */
.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 20px; display: flex; align-items: center; gap: 16px;
  box-shadow: var(--shadow-sm); transition: all var(--transition);
  position: relative; overflow: hidden;
}
.stat-card::before {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(135deg, rgba(255,255,255,0.03) 0%, transparent 60%);
  pointer-events: none;
}
.stat-card:hover { box-shadow: var(--shadow), 0 0 0 1px var(--accent-glow); transform: translateY(-2px); border-color: var(--border2); }
.stat-card-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
.stat-card-n { font-family: 'Outfit', sans-serif; font-weight: 800; font-size: 1.8rem; line-height: 1; letter-spacing: -0.03em; }
.stat-card-l { font-size: 0.78rem; color: var(--text2); margin-top: 3px; font-weight: 500; text-transform: lowercase; }
.stat-card-delta { font-size: 0.74rem; margin-top: 5px; font-weight: 600; }

/* ── Chart Card ── */
.chart-card, .donut-card {
  display: flex; flex-direction: column; gap: 0;
  padding: 20px 20px 14px;
}
.chart-card-header {
  display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px;
}
.chart-subtitle { font-size: 0.74rem; color: var(--text3); margin-top: 2px; }
.chart-badge {
  background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
  border-radius: 20px; padding: 3px 10px;
  font-size: 0.74rem; font-weight: 700; color: rgba(255,255,255,0.7);
  font-family: 'JetBrains Mono', monospace;
}
.chart-badge span { color: rgba(255,255,255,0.5); }

/* SVG line chart */
.chart-area-wrap { flex: 1; position: relative; margin: 0 -4px; }
.chart-svg { width: 100%; height: 130px; display: block; overflow: visible; }

.dash-area {
  fill: url(#dashAreaGrad);
  clip-path: inset(0 100% 0 0);
  animation: areaReveal 1.3s cubic-bezier(0.22,1,0.36,1) 0.3s forwards;
}
@keyframes areaReveal { to { clip-path: inset(0 0% 0 0); } }

.dash-line {
  fill: none;
  stroke: url(#dashLine);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-dasharray: 900;
  stroke-dashoffset: 900;
  animation: lineReveal 1.5s cubic-bezier(0.4,0,0.2,1) 0.2s forwards;
}
@keyframes lineReveal { to { stroke-dashoffset: 0; } }

.dash-vline {
  opacity: 0;
  animation: fadeIn 0.5s ease 1.6s forwards;
}
.dash-dots { opacity: 0; animation: fadeIn 0.4s ease 1.4s forwards; }
.dash-tooltip { opacity: 0; animation: fadeIn 0.4s ease 1.9s forwards; }
@keyframes fadeIn { to { opacity: 1; } }

.ddot { fill: #ffffff; r: 3; }
.ddot-peak {
  fill: #ffffff;
  animation: peakPulse 2.5s ease-in-out 2s infinite;
}
.ddot-last { fill: rgba(255,255,255,0.55); }
.ddot-ring {
  fill: none; stroke: rgba(255,255,255,0.12); stroke-width: 1;
  animation: ringExpand 2.5s ease-in-out 2s infinite;
}
.ring2 { animation-delay: 2.3s !important; }
@keyframes peakPulse {
  0%,100% { opacity:1; }
  50%      { opacity:0.6; }
}
@keyframes ringExpand {
  0%   { opacity: 0.4; transform: scale(0.8); transform-origin: 414px 28px; }
  100% { opacity: 0;   transform: scale(1.6); transform-origin: 414px 28px; }
}

.chart-xaxis {
  display: flex; justify-content: space-between;
  margin-top: 8px; padding: 0 2px;
}
.chart-xaxis span {
  font-size: 0.67rem; color: var(--text3); flex: 1; text-align: center;
  font-family: 'JetBrains Mono', monospace; text-transform: uppercase; letter-spacing: 0.04em;
}
.xaxis-active { color: var(--text2) !important; font-weight: 700; }

/* ── Donut Card ── */
.donut-live {
  display: flex; align-items: center; gap: 6px;
  font-size: 0.72rem; color: var(--text3); font-family: 'JetBrains Mono', monospace;
}
.live-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: rgba(255,255,255,0.6);
  animation: livePulse 2s ease-in-out infinite;
  box-shadow: 0 0 6px rgba(255,255,255,0.4);
}
@keyframes livePulse {
  0%,100% { opacity:1; box-shadow: 0 0 6px rgba(255,255,255,0.4); }
  50%      { opacity:0.4; box-shadow: 0 0 2px rgba(255,255,255,0.1); }
}

.donut-body { display: flex; align-items: center; gap: 20px; flex: 1; }
.donut-wrap { flex-shrink: 0; width: 130px; height: 130px; position: relative; }
.donut-svg { width: 100%; height: 100%; transform: rotate(-90deg); }

.donut-seg {
  stroke-dashoffset: 276; /* full circumference collapsed */
  transition: none;
  animation: segReveal 1.2s cubic-bezier(0.4,0,0.2,1) forwards;
}
.seg-resolved { animation-delay: 0.4s; }
.seg-progress { animation-delay: 0.7s; }
.seg-open     { animation-delay: 0.95s; }
@keyframes segReveal {
  from { stroke-dashoffset: 276; opacity: 0; }
  to   { stroke-dashoffset: var(--final-offset, 0); opacity: 1; }
}
/* Override: use actual dashoffset values via inline + animation to/from */
.seg-resolved { animation: segRevealResolved 1.2s cubic-bezier(0.4,0,0.2,1) 0.4s both; }
.seg-progress { animation: segRevealProgress 1.2s cubic-bezier(0.4,0,0.2,1) 0.7s both; }
.seg-open     { animation: segRevealOpen     1.2s cubic-bezier(0.4,0,0.2,1) 0.95s both; }
@keyframes segRevealResolved {
  from { stroke-dasharray: 0 276; }
  to   { stroke-dasharray: 138 138; }
}
@keyframes segRevealProgress {
  from { stroke-dasharray: 0 276; stroke-dashoffset: -138; }
  to   { stroke-dasharray: 69 207; stroke-dashoffset: -138; }
}
@keyframes segRevealOpen {
  from { stroke-dasharray: 0 276; stroke-dashoffset: -207; }
  to   { stroke-dasharray: 38 238; stroke-dashoffset: -207; }
}

/* Legend mini bars */
.donut-legend { flex: 1; display: flex; flex-direction: column; gap: 14px; }
.dleg-item { display: flex; align-items: center; gap: 10px; }
.dleg-bar-wrap {
  width: 3px; height: 40px;
  background: rgba(255,255,255,0.06);
  border-radius: 2px; overflow: hidden; flex-shrink: 0; position: relative;
}
.dleg-bar {
  position: absolute; bottom: 0; width: 100%;
  background: #ffffff; border-radius: 2px;
  animation: barRise 0.9s cubic-bezier(0.22,1,0.36,1) 0.6s both;
}
@keyframes barRise { from { height: 0 !important; } }
.dleg-info { flex: 1; }
.dleg-label { font-size: 0.75rem; color: var(--text2); font-weight: 500; text-transform: lowercase; }
.dleg-val   { font-family: 'Outfit', sans-serif; font-size: 1.1rem; font-weight: 800; color: var(--text); line-height: 1.1; }
.dleg-pct   { font-family: 'JetBrains Mono', monospace; font-size: 0.78rem; font-weight: 700; color: var(--text3); }

/* Table */
.table-header { padding: 18px 22px 0; display: flex; align-items: center; justify-content: space-between; }
.issue-id { font-family: 'JetBrains Mono', monospace; color: var(--text3); font-size: 0.75rem; }
.issue-title-cell { font-weight: 500; font-size: 0.85rem; }
.issue-date { font-size: 0.77rem; color: var(--text3); font-family: 'JetBrains Mono', monospace; }
</style>
