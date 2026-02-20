'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import {
  VscDashboard, VscGraph, VscGear, VscSearch,
  VscGithubInverted, VscError, VscWarning, VscInfo,
  VscChevronDown, VscChevronRight, VscSend, VscRefresh,
  VscCheck, VscClose, VscCopy, VscArrowUp, VscArrowDown,
  VscPulse, VscShield, VscCode, VscBook, VscPlay,
  VscMenu, VscChevronLeft, VscFile, VscCloudDownload
} from 'react-icons/vsc'
import { SiNotion } from 'react-icons/si'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, BarChart, Bar
} from 'recharts'

// ──────────────────────────────────────────────
// Constants
// ──────────────────────────────────────────────
const MANAGER_AGENT_ID = '699818a158f547d139e889ab'
const ANALYTICS_AGENT_ID = '699818a11c7942f1496c58e3'

const SCAN_MESSAGE = 'Run a comprehensive integration scan on all monitored repositories and Notion workspaces. Detect errors, analyze root causes, assess impact, and generate documentation.'
const ANALYTICS_MESSAGE = 'Analyze all historical integration scan data. Generate error frequency trends, identify bottleneck integrations, calculate code quality scores per repository, and provide actionable performance insights with improvement recommendations.'

const SCAN_PROGRESS_MESSAGES = [
  'Initializing scan engine...',
  'Scanning GitHub repositories...',
  'Analyzing commit history...',
  'Checking CI/CD pipelines...',
  'Fetching Notion workspace data...',
  'Cross-referencing documentation...',
  'Detecting integration errors...',
  'Analyzing root causes...',
  'Assessing impact levels...',
  'Generating fix suggestions...',
  'Compiling documentation...',
  'Finalizing scan report...',
]

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────
interface SuggestedFix {
  description: string
  steps: string[]
  code_snippet: string
}

interface ScanError {
  error_id: string
  title: string
  severity: string
  category: string
  affected_integration: string
  root_cause: string
  impact_assessment: string
  suggested_fix: SuggestedFix
  documentation_context: string
  timestamp: string
}

interface ErrorSummary {
  total_errors: string
  critical_count: string
  warning_count: string
  info_count: string
}

interface Documentation {
  developer_view: string
  manager_view: string
  mixed_view: string
}

interface ScanReport {
  scan_id: string
  timestamp: string
  status: string
  health_score: string
  total_integrations_monitored: string
  github_summary: string
  notion_summary: string
  errors: ScanError[]
  documentation: Documentation
  error_summary: ErrorSummary
}

interface ManagerResponse {
  scan_report: ScanReport
  chat_response: string
  message: string
}

interface ErrorTrend {
  date: string
  total_errors: string
  critical: string
  warning: string
  info: string
}

interface Bottleneck {
  integration_name: string
  failure_count: string
  avg_resolution_time: string
  severity_distribution: string
  trend: string
}

interface CodeQualityScore {
  repository: string
  quality_score: string
  test_coverage: string
  integration_stability: string
  trend: string
}

interface PerformanceSummary {
  overall_health_score: string
  total_scans_analyzed: string
  avg_errors_per_scan: string
  most_problematic_integration: string
  improvement_trend: string
  period: string
}

interface AnalyticsData {
  error_trends: ErrorTrend[]
  bottlenecks: Bottleneck[]
  code_quality_scores: CodeQualityScore[]
  performance_summary: PerformanceSummary
}

interface AnalyticsResponse {
  analytics: AnalyticsData
  insights: string[]
  recommendations: string[]
  scan_timestamp: string
}

interface ChatMessage {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: string
}

// ──────────────────────────────────────────────
// Sample data for toggle
// ──────────────────────────────────────────────
const SAMPLE_SCAN_REPORT: ScanReport = {
  scan_id: 'scan-2024-001',
  timestamp: '2024-12-15T14:30:00Z',
  status: 'completed',
  health_score: '72',
  total_integrations_monitored: '8',
  github_summary: 'Analyzed 12 repositories across 3 organizations. Found 2 failing CI pipelines, 1 stale PR blocking integration tests, and deprecated API usage in payment-service repo.',
  notion_summary: 'Scanned 5 Notion databases and 23 API documentation pages. Found 3 outdated integration specs and 1 changelog entry referencing a removed endpoint.',
  errors: [
    {
      error_id: 'ERR-001',
      title: 'CI Pipeline Failure in payment-service',
      severity: 'critical',
      category: 'CI/CD',
      affected_integration: 'GitHub Actions',
      root_cause: 'Deprecated Node.js 16 runtime causing test failures in GitHub Actions workflow.',
      impact_assessment: 'Blocks all deployments to staging and production. 3 pending PRs cannot be merged.',
      suggested_fix: {
        description: 'Upgrade Node.js runtime to version 20 LTS',
        steps: ['Update .github/workflows/ci.yml to use node-version: 20', 'Update package.json engines field', 'Run test suite locally to verify compatibility'],
        code_snippet: '# .github/workflows/ci.yml\nsteps:\n  - uses: actions/setup-node@v4\n    with:\n      node-version: 20'
      },
      documentation_context: 'Related to API v3 migration documented in Notion page "Integration Migration Guide"',
      timestamp: '2024-12-15T14:25:00Z'
    },
    {
      error_id: 'ERR-002',
      title: 'Outdated API Endpoint in Documentation',
      severity: 'warning',
      category: 'Documentation',
      affected_integration: 'Notion',
      root_cause: 'Notion documentation references /api/v2/users endpoint which was removed in API v3.',
      impact_assessment: 'Developers following documentation will encounter 404 errors. May cause confusion during onboarding.',
      suggested_fix: {
        description: 'Update Notion documentation to reference new API v3 endpoints',
        steps: ['Navigate to "API Reference" page in Notion', 'Replace /api/v2/users with /api/v3/users', 'Update request/response examples'],
        code_snippet: '// Old: GET /api/v2/users\n// New: GET /api/v3/users\nfetch("https://api.example.com/v3/users")'
      },
      documentation_context: 'Linked to changelog entry from 2024-11-01 "API v3 Migration"',
      timestamp: '2024-12-15T14:20:00Z'
    },
    {
      error_id: 'ERR-003',
      title: 'Stale Integration Test Branch',
      severity: 'info',
      category: 'Repository',
      affected_integration: 'GitHub',
      root_cause: 'Branch feature/auth-integration has not been updated in 45 days and has merge conflicts.',
      impact_assessment: 'Low immediate impact. Branch may contain outdated integration patterns.',
      suggested_fix: {
        description: 'Rebase or close the stale branch',
        steps: ['Check if branch work is still needed', 'If needed, rebase onto main', 'If abandoned, close the PR and delete the branch'],
        code_snippet: 'git checkout feature/auth-integration\ngit rebase main\ngit push --force-with-lease'
      },
      documentation_context: 'No related documentation found',
      timestamp: '2024-12-15T14:15:00Z'
    }
  ],
  documentation: {
    developer_view: '## Developer Report\n\n### Critical Issues\n- **CI Pipeline Failure** in payment-service requires immediate attention\n- Node.js 16 EOL causing test runner failures\n- Fix: Update to Node.js 20 LTS in workflow files\n\n### Warnings\n- API documentation references deprecated v2 endpoints\n- Update Notion docs to reflect v3 API changes\n\n### Code Changes Required\n```yaml\n# .github/workflows/ci.yml\nnode-version: 20\n```',
    manager_view: '## Executive Summary\n\n**Health Score: 72/100**\n\nThe integration ecosystem has 1 critical issue blocking deployments and 1 documentation gap that may impact developer productivity.\n\n### Key Metrics\n- 8 integrations monitored\n- 3 errors detected (1 critical, 1 warning, 1 info)\n- Estimated resolution time: 2-4 hours\n\n### Recommended Actions\n1. Prioritize CI pipeline fix (blocks deployments)\n2. Schedule documentation update sprint\n3. Clean up stale branches in next maintenance window',
    mixed_view: '## Integration Scan Report\n\n### Health Score: 72/100\n\n**Critical:** CI Pipeline in payment-service is failing due to Node.js 16 deprecation. This blocks all deployments.\n\n**Warning:** Notion API documentation references removed v2 endpoints. Developers following these docs will encounter 404 errors.\n\n**Info:** Stale branch feature/auth-integration needs cleanup.\n\n### Technical Details\n- Update Node.js to v20 LTS in CI workflow\n- Replace /api/v2/users with /api/v3/users in docs\n- Rebase or delete stale branches\n\n### Business Impact\n- Deployment pipeline blocked\n- Onboarding friction from outdated docs\n- Minor technical debt from stale branches'
  },
  error_summary: {
    total_errors: '3',
    critical_count: '1',
    warning_count: '1',
    info_count: '1'
  }
}

const SAMPLE_ANALYTICS: AnalyticsResponse = {
  analytics: {
    error_trends: [
      { date: '2024-12-09', total_errors: '5', critical: '2', warning: '2', info: '1' },
      { date: '2024-12-10', total_errors: '4', critical: '1', warning: '2', info: '1' },
      { date: '2024-12-11', total_errors: '6', critical: '2', warning: '3', info: '1' },
      { date: '2024-12-12', total_errors: '3', critical: '1', warning: '1', info: '1' },
      { date: '2024-12-13', total_errors: '4', critical: '1', warning: '2', info: '1' },
      { date: '2024-12-14', total_errors: '2', critical: '0', warning: '1', info: '1' },
      { date: '2024-12-15', total_errors: '3', critical: '1', warning: '1', info: '1' }
    ],
    bottlenecks: [
      { integration_name: 'GitHub Actions CI', failure_count: '12', avg_resolution_time: '3.5 hours', severity_distribution: '40% critical, 35% warning, 25% info', trend: 'improving' },
      { integration_name: 'Notion API Sync', failure_count: '8', avg_resolution_time: '2.1 hours', severity_distribution: '25% critical, 50% warning, 25% info', trend: 'stable' },
      { integration_name: 'Webhook Delivery', failure_count: '5', avg_resolution_time: '1.2 hours', severity_distribution: '20% critical, 40% warning, 40% info', trend: 'improving' }
    ],
    code_quality_scores: [
      { repository: 'payment-service', quality_score: '68', test_coverage: '72%', integration_stability: '65%', trend: 'declining' },
      { repository: 'api-gateway', quality_score: '85', test_coverage: '88%', integration_stability: '92%', trend: 'improving' },
      { repository: 'user-service', quality_score: '79', test_coverage: '81%', integration_stability: '78%', trend: 'stable' },
      { repository: 'notification-hub', quality_score: '91', test_coverage: '94%', integration_stability: '96%', trend: 'improving' }
    ],
    performance_summary: {
      overall_health_score: '76',
      total_scans_analyzed: '42',
      avg_errors_per_scan: '3.8',
      most_problematic_integration: 'GitHub Actions CI',
      improvement_trend: 'Gradually improving - 15% fewer critical errors over last 7 days',
      period: 'Last 7 days'
    }
  },
  insights: [
    'Critical errors decreased by 15% over the past week, indicating improving stability.',
    'GitHub Actions CI remains the most problematic integration with 12 failures this period.',
    'Documentation-related warnings are trending upward - consider a dedicated docs review sprint.',
    'payment-service has the lowest code quality score and is declining - needs immediate attention.',
    'notification-hub shows excellent stability with 96% integration reliability.'
  ],
  recommendations: [
    'Prioritize upgrading Node.js runtime across all CI pipelines to prevent recurring failures.',
    'Implement automated documentation validation to catch stale API references.',
    'Add integration health checks to the deployment pipeline as quality gates.',
    'Schedule a code quality improvement sprint for payment-service repository.',
    'Consider adding automated branch cleanup policies to reduce stale branch accumulation.'
  ],
  scan_timestamp: '2024-12-15T14:35:00Z'
}

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (line.startsWith('```')) return <div key={i} />
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function severityColor(severity: string): string {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return 'bg-red-500/20 text-red-400 border-red-500/30'
  if (s === 'warning') return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
  return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
}

function severityIcon(severity: string) {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return <VscError className="w-4 h-4 text-red-400" />
  if (s === 'warning') return <VscWarning className="w-4 h-4 text-orange-400" />
  return <VscInfo className="w-4 h-4 text-cyan-400" />
}

function trendIcon(trend: string) {
  const t = (trend ?? '').toLowerCase()
  if (t === 'improving' || t === 'up') return <VscArrowUp className="w-4 h-4 text-green-400" />
  if (t === 'declining' || t === 'down') return <VscArrowDown className="w-4 h-4 text-red-400" />
  return <VscPulse className="w-4 h-4 text-muted-foreground" />
}

function trendBadge(trend: string) {
  const t = (trend ?? '').toLowerCase()
  if (t === 'improving') return <Badge variant="outline" className="text-green-400 border-green-400/30 text-xs">Improving</Badge>
  if (t === 'declining') return <Badge variant="outline" className="text-red-400 border-red-400/30 text-xs">Declining</Badge>
  return <Badge variant="outline" className="text-muted-foreground border-muted text-xs">Stable</Badge>
}

function parseManagerResponse(result: any): ManagerResponse | null {
  try {
    let data = result?.response?.result
    if (typeof data === 'string') {
      data = parseLLMJson(data)
    }
    if (!data) return null
    const scanReport = data?.scan_report
    return {
      scan_report: scanReport ? {
        scan_id: scanReport?.scan_id ?? '',
        timestamp: scanReport?.timestamp ?? '',
        status: scanReport?.status ?? '',
        health_score: scanReport?.health_score ?? '0',
        total_integrations_monitored: scanReport?.total_integrations_monitored ?? '0',
        github_summary: scanReport?.github_summary ?? '',
        notion_summary: scanReport?.notion_summary ?? '',
        errors: Array.isArray(scanReport?.errors) ? scanReport.errors : [],
        documentation: {
          developer_view: scanReport?.documentation?.developer_view ?? '',
          manager_view: scanReport?.documentation?.manager_view ?? '',
          mixed_view: scanReport?.documentation?.mixed_view ?? '',
        },
        error_summary: {
          total_errors: scanReport?.error_summary?.total_errors ?? '0',
          critical_count: scanReport?.error_summary?.critical_count ?? '0',
          warning_count: scanReport?.error_summary?.warning_count ?? '0',
          info_count: scanReport?.error_summary?.info_count ?? '0',
        },
      } : {
        scan_id: '', timestamp: '', status: '', health_score: '0',
        total_integrations_monitored: '0', github_summary: '', notion_summary: '',
        errors: [], documentation: { developer_view: '', manager_view: '', mixed_view: '' },
        error_summary: { total_errors: '0', critical_count: '0', warning_count: '0', info_count: '0' },
      },
      chat_response: data?.chat_response ?? data?.message ?? '',
      message: data?.message ?? '',
    }
  } catch {
    return null
  }
}

function parseAnalyticsResponse(result: any): AnalyticsResponse | null {
  try {
    let data = result?.response?.result
    if (typeof data === 'string') {
      data = parseLLMJson(data)
    }
    if (!data) return null
    const analytics = data?.analytics
    return {
      analytics: {
        error_trends: Array.isArray(analytics?.error_trends) ? analytics.error_trends : [],
        bottlenecks: Array.isArray(analytics?.bottlenecks) ? analytics.bottlenecks : [],
        code_quality_scores: Array.isArray(analytics?.code_quality_scores) ? analytics.code_quality_scores : [],
        performance_summary: {
          overall_health_score: analytics?.performance_summary?.overall_health_score ?? '0',
          total_scans_analyzed: analytics?.performance_summary?.total_scans_analyzed ?? '0',
          avg_errors_per_scan: analytics?.performance_summary?.avg_errors_per_scan ?? '0',
          most_problematic_integration: analytics?.performance_summary?.most_problematic_integration ?? '',
          improvement_trend: analytics?.performance_summary?.improvement_trend ?? '',
          period: analytics?.performance_summary?.period ?? '',
        },
      },
      insights: Array.isArray(data?.insights) ? data.insights : [],
      recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
      scan_timestamp: data?.scan_timestamp ?? '',
    }
  } catch {
    return null
  }
}

function formatTimestamp(ts: string): string {
  if (!ts) return 'N/A'
  try {
    const d = new Date(ts)
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return ts
  }
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 10)
}

// ──────────────────────────────────────────────
// ErrorBoundary
// ──────────────────────────────────────────────
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ──────────────────────────────────────────────
// Sub-components
// ──────────────────────────────────────────────

function StatTile({ icon, label, value, trend }: { icon: React.ReactNode; label: string; value: string; trend?: 'up' | 'down' | 'neutral' }) {
  return (
    <Card className="bg-card shadow-lg shadow-black/20 border-border">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="p-2 rounded-lg bg-primary/10">{icon}</div>
          {trend === 'up' && <VscArrowUp className="w-4 h-4 text-green-400" />}
          {trend === 'down' && <VscArrowDown className="w-4 h-4 text-red-400" />}
          {trend === 'neutral' && <VscPulse className="w-4 h-4 text-muted-foreground" />}
        </div>
        <p className="text-muted-foreground text-xs font-medium tracking-tight">{label}</p>
        <p className="text-2xl font-bold tracking-tight mt-1">{value || '---'}</p>
      </CardContent>
    </Card>
  )
}

function ErrorCard({ error }: { error: ScanError }) {
  return (
    <AccordionItem value={error?.error_id ?? generateId()} className="border-border">
      <AccordionTrigger className="hover:no-underline px-4 py-3">
        <div className="flex items-center gap-3 text-left w-full">
          {severityIcon(error?.severity)}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium truncate">{error?.title ?? 'Unknown Error'}</span>
              <Badge variant="outline" className={cn('text-xs', severityColor(error?.severity))}>{error?.severity ?? 'unknown'}</Badge>
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
              <span>{error?.affected_integration ?? ''}</span>
              <span>-</span>
              <span>{formatTimestamp(error?.timestamp)}</span>
            </div>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-4">
        <div className="space-y-3 pt-2">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Category</p>
            <Badge variant="secondary" className="text-xs">{error?.category ?? 'N/A'}</Badge>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Root Cause</p>
            <p className="text-sm">{error?.root_cause ?? 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Impact Assessment</p>
            <p className="text-sm">{error?.impact_assessment ?? 'N/A'}</p>
          </div>
          {error?.suggested_fix && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Suggested Fix</p>
              <p className="text-sm mb-2">{error.suggested_fix?.description ?? ''}</p>
              {Array.isArray(error.suggested_fix?.steps) && error.suggested_fix.steps.length > 0 && (
                <ol className="list-decimal ml-4 space-y-1">
                  {error.suggested_fix.steps.map((step, idx) => (
                    <li key={idx} className="text-sm">{step}</li>
                  ))}
                </ol>
              )}
              {error.suggested_fix?.code_snippet && (
                <pre className="mt-2 p-3 rounded-lg bg-secondary text-sm font-mono overflow-x-auto whitespace-pre-wrap border border-border">
                  <code>{error.suggested_fix.code_snippet}</code>
                </pre>
              )}
            </div>
          )}
          {error?.documentation_context && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Documentation Context</p>
              <p className="text-sm text-muted-foreground">{error.documentation_context}</p>
            </div>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

function ScanProgressOverlay({ progress, message }: { progress: number; message: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <Card className="w-full max-w-md bg-card shadow-2xl shadow-black/40 border-border">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
            <VscSearch className="w-8 h-8 text-primary animate-pulse" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Integration Scan in Progress</h3>
          <p className="text-sm text-muted-foreground mb-4">{message}</p>
          <Progress value={progress} className="h-2 mb-2" />
          <p className="text-xs text-muted-foreground">{Math.round(progress)}%</p>
        </CardContent>
      </Card>
    </div>
  )
}

// ──────────────────────────────────────────────
// Main Page
// ──────────────────────────────────────────────
export default function Page() {
  // Navigation
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'reports' | 'analytics' | 'settings'>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Data
  const [scanReport, setScanReport] = useState<ScanReport | null>(null)
  const [managerResponse, setManagerResponse] = useState<ManagerResponse | null>(null)
  const [analyticsData, setAnalyticsData] = useState<AnalyticsResponse | null>(null)

  // Loading / error
  const [scanning, setScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [scanProgressMsg, setScanProgressMsg] = useState('')
  const [scanError, setScanError] = useState<string | null>(null)
  const [refreshingAnalytics, setRefreshingAnalytics] = useState(false)
  const [analyticsError, setAnalyticsError] = useState<string | null>(null)

  // UI state
  const [audienceType, setAudienceType] = useState<'developer' | 'manager' | 'mixed'>('developer')
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Chat
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [sendingChat, setSendingChat] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Settings (cosmetic)
  const [settingsForm, setSettingsForm] = useState({
    githubRepo: '',
    githubBranch: 'main',
    notionWorkspace: '',
    notionDatabase: '',
    severityThreshold: 'warning',
    notificationsEnabled: true,
    defaultAudience: 'developer',
  })

  // Determine active data source
  const activeScanReport = showSampleData ? SAMPLE_SCAN_REPORT : scanReport
  const activeAnalytics = showSampleData ? SAMPLE_ANALYTICS : analyticsData

  // Progress simulation
  useEffect(() => {
    if (!scanning) return
    let step = 0
    setScanProgress(0)
    setScanProgressMsg(SCAN_PROGRESS_MESSAGES[0])
    const interval = setInterval(() => {
      step++
      if (step < SCAN_PROGRESS_MESSAGES.length) {
        setScanProgressMsg(SCAN_PROGRESS_MESSAGES[step])
        setScanProgress((step / SCAN_PROGRESS_MESSAGES.length) * 90)
      }
    }, 3000)
    return () => clearInterval(interval)
  }, [scanning])

  // Scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  // Handlers
  const handleRunScan = useCallback(async () => {
    setScanning(true)
    setScanError(null)
    setActiveAgentId(MANAGER_AGENT_ID)
    try {
      const result = await callAIAgent(SCAN_MESSAGE, MANAGER_AGENT_ID)
      setScanProgress(100)
      if (result.success) {
        const parsed = parseManagerResponse(result)
        if (parsed) {
          setManagerResponse(parsed)
          setScanReport(parsed.scan_report)
        } else {
          setScanError('Failed to parse scan response. Please try again.')
        }
      } else {
        setScanError(result?.error ?? 'Scan failed. Please check your connection and retry.')
      }
    } catch (err) {
      setScanError('Network error during scan. Please retry.')
    } finally {
      setScanning(false)
      setActiveAgentId(null)
    }
  }, [])

  const handleRefreshAnalytics = useCallback(async () => {
    setRefreshingAnalytics(true)
    setAnalyticsError(null)
    setActiveAgentId(ANALYTICS_AGENT_ID)
    try {
      const result = await callAIAgent(ANALYTICS_MESSAGE, ANALYTICS_AGENT_ID)
      if (result.success) {
        const parsed = parseAnalyticsResponse(result)
        if (parsed) {
          setAnalyticsData(parsed)
        } else {
          setAnalyticsError('Failed to parse analytics response.')
        }
      } else {
        setAnalyticsError(result?.error ?? 'Analytics refresh failed.')
      }
    } catch {
      setAnalyticsError('Network error during analytics refresh.')
    } finally {
      setRefreshingAnalytics(false)
      setActiveAgentId(null)
    }
  }, [])

  const handleSendChat = useCallback(async () => {
    if (!chatInput.trim()) return
    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: chatInput.trim(),
      timestamp: new Date().toISOString(),
    }
    setChatMessages(prev => [...prev, userMsg])
    const msg = chatInput.trim()
    setChatInput('')
    setSendingChat(true)
    setActiveAgentId(MANAGER_AGENT_ID)
    try {
      const result = await callAIAgent(msg, MANAGER_AGENT_ID)
      if (result.success) {
        const parsed = parseManagerResponse(result)
        const responseText = parsed?.chat_response || parsed?.message || 'Response received.'
        // If scan data came back with the chat, update it
        if (parsed?.scan_report?.scan_id) {
          setScanReport(parsed.scan_report)
          setManagerResponse(parsed)
        }
        setChatMessages(prev => [...prev, {
          id: generateId(),
          role: 'agent',
          content: responseText,
          timestamp: new Date().toISOString(),
        }])
      } else {
        setChatMessages(prev => [...prev, {
          id: generateId(),
          role: 'agent',
          content: `Error: ${result?.error ?? 'Failed to get response'}`,
          timestamp: new Date().toISOString(),
        }])
      }
    } catch {
      setChatMessages(prev => [...prev, {
        id: generateId(),
        role: 'agent',
        content: 'Network error. Please try again.',
        timestamp: new Date().toISOString(),
      }])
    } finally {
      setSendingChat(false)
      setActiveAgentId(null)
    }
  }, [chatInput])

  const handleExportReport = useCallback(() => {
    if (!activeScanReport) return
    const blob = new Blob([JSON.stringify(activeScanReport, null, 2)], { type: 'application/json' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `scan-report-${activeScanReport?.scan_id ?? 'report'}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }, [activeScanReport])

  // Nav items
  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: <VscDashboard className="w-5 h-5" /> },
    { id: 'reports' as const, label: 'Scan Reports', icon: <VscFile className="w-5 h-5" /> },
    { id: 'analytics' as const, label: 'Analytics', icon: <VscGraph className="w-5 h-5" /> },
    { id: 'settings' as const, label: 'Settings', icon: <VscGear className="w-5 h-5" /> },
  ]

  const healthScore = parseInt(activeScanReport?.health_score ?? '0') || 0
  const healthColor = healthScore >= 80 ? 'text-green-400' : healthScore >= 60 ? 'text-orange-400' : 'text-red-400'

  // Chart data prep
  const chartData = Array.isArray(activeAnalytics?.analytics?.error_trends)
    ? activeAnalytics.analytics.error_trends.map(t => ({
        date: t?.date ?? '',
        total: parseInt(t?.total_errors ?? '0') || 0,
        critical: parseInt(t?.critical ?? '0') || 0,
        warning: parseInt(t?.warning ?? '0') || 0,
        info: parseInt(t?.info ?? '0') || 0,
      }))
    : []

  const bottleneckChartData = Array.isArray(activeAnalytics?.analytics?.bottlenecks)
    ? activeAnalytics.analytics.bottlenecks.map(b => ({
        name: b?.integration_name ?? '',
        failures: parseInt(b?.failure_count ?? '0') || 0,
      }))
    : []

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Scan Progress Overlay */}
        {scanning && <ScanProgressOverlay progress={scanProgress} message={scanProgressMsg} />}

        {/* ──── Sidebar ──── */}
        <aside className={cn('flex-shrink-0 bg-card border-r border-border flex flex-col transition-all duration-300', sidebarOpen ? 'w-60' : 'w-16')}>
          {/* Brand */}
          <div className="p-4 flex items-center gap-3 border-b border-border">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1 rounded hover:bg-secondary transition-colors">
              {sidebarOpen ? <VscChevronLeft className="w-5 h-5" /> : <VscMenu className="w-5 h-5" />}
            </button>
            {sidebarOpen && (
              <div className="flex items-center gap-2">
                <VscShield className="w-6 h-6 text-primary" />
                <span className="font-bold tracking-tight text-sm">DevOps Monitor</span>
              </div>
            )}
          </div>

          {/* Nav */}
          <nav className="flex-1 p-2 space-y-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveScreen(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                  activeScreen === item.id
                    ? 'bg-primary/15 text-primary font-medium'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                {item.icon}
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            ))}
          </nav>

          {/* Connection Status */}
          {sidebarOpen && (
            <div className="p-4 border-t border-border space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Connections</p>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <VscGithubInverted className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <SiNotion className="w-3.5 h-3.5" />
                <span>Notion</span>
              </div>
            </div>
          )}
        </aside>

        {/* ──── Main Content ──── */}
        <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Header */}
          <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-card/50">
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                {activeScreen === 'dashboard' && 'Dashboard'}
                {activeScreen === 'reports' && 'Scan Reports'}
                {activeScreen === 'analytics' && 'Analytics'}
                {activeScreen === 'settings' && 'Settings'}
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                {activeScreen === 'dashboard' && 'Monitor integration health across GitHub and Notion'}
                {activeScreen === 'reports' && 'Detailed scan results and error documentation'}
                {activeScreen === 'analytics' && 'Performance trends and bottleneck analysis'}
                {activeScreen === 'settings' && 'Configure integration preferences'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              {/* Sample Data Toggle */}
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
                <Switch id="sample-toggle" checked={showSampleData} onCheckedChange={setShowSampleData} />
              </div>
              {/* Run Scan */}
              {(activeScreen === 'dashboard' || activeScreen === 'reports') && (
                <Button onClick={handleRunScan} disabled={scanning} className="bg-primary text-primary-foreground hover:bg-primary/90 text-sm gap-2">
                  <VscPlay className="w-4 h-4" />
                  {scanning ? 'Scanning...' : 'Run Integration Scan'}
                </Button>
              )}
              {activeScreen === 'analytics' && (
                <Button onClick={handleRefreshAnalytics} disabled={refreshingAnalytics} className="bg-primary text-primary-foreground hover:bg-primary/90 text-sm gap-2">
                  <VscRefresh className={cn('w-4 h-4', refreshingAnalytics && 'animate-spin')} />
                  {refreshingAnalytics ? 'Refreshing...' : 'Refresh Analytics'}
                </Button>
              )}
            </div>
          </header>

          {/* Content */}
          <ScrollArea className="flex-1">
            <div className="p-6">
              {/* ═══════════ DASHBOARD ═══════════ */}
              {activeScreen === 'dashboard' && (
                <div className="space-y-6">
                  {/* Error status */}
                  {scanError && (
                    <Card className="border-destructive/50 bg-destructive/10">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <VscError className="w-5 h-5 text-destructive" />
                          <p className="text-sm">{scanError}</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleRunScan}>Retry</Button>
                      </CardContent>
                    </Card>
                  )}

                  {/* Stat Tiles */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatTile
                      icon={<VscPulse className="w-5 h-5 text-primary" />}
                      label="Integrations Monitored"
                      value={activeScanReport?.total_integrations_monitored ?? '---'}
                      trend="neutral"
                    />
                    <StatTile
                      icon={<VscError className="w-5 h-5 text-red-400" />}
                      label="Active Errors"
                      value={activeScanReport?.error_summary?.total_errors ?? '---'}
                      trend="down"
                    />
                    <StatTile
                      icon={<VscSearch className="w-5 h-5 text-cyan-400" />}
                      label="Last Scan"
                      value={activeScanReport ? formatTimestamp(activeScanReport.timestamp) : '---'}
                      trend="neutral"
                    />
                    <StatTile
                      icon={<VscShield className={cn('w-5 h-5', activeScanReport ? healthColor : 'text-muted-foreground')} />}
                      label="Health Score"
                      value={activeScanReport ? `${activeScanReport.health_score}/100` : '---'}
                      trend={healthScore >= 70 ? 'up' : 'down'}
                    />
                  </div>

                  {/* Two-column layout */}
                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    {/* Recent Errors - 3 cols */}
                    <div className="lg:col-span-3">
                      <Card className="bg-card shadow-lg shadow-black/20 border-border h-full">
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-semibold">Recent Errors</CardTitle>
                            {activeScanReport && (
                              <div className="flex gap-2">
                                <Badge variant="outline" className="text-red-400 border-red-400/30 text-xs">{activeScanReport.error_summary?.critical_count ?? '0'} Critical</Badge>
                                <Badge variant="outline" className="text-orange-400 border-orange-400/30 text-xs">{activeScanReport.error_summary?.warning_count ?? '0'} Warning</Badge>
                                <Badge variant="outline" className="text-cyan-400 border-cyan-400/30 text-xs">{activeScanReport.error_summary?.info_count ?? '0'} Info</Badge>
                              </div>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="p-0">
                          {!activeScanReport ? (
                            <div className="p-8 text-center">
                              <VscSearch className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                              <p className="text-sm text-muted-foreground">No scans yet -- click Run Integration Scan to begin</p>
                            </div>
                          ) : (
                            <ScrollArea className="max-h-[400px]">
                              <Accordion type="multiple" className="px-2">
                                {Array.isArray(activeScanReport?.errors) && activeScanReport.errors.length > 0 ? (
                                  activeScanReport.errors.map((err) => (
                                    <ErrorCard key={err?.error_id ?? generateId()} error={err} />
                                  ))
                                ) : (
                                  <div className="p-6 text-center">
                                    <VscCheck className="w-8 h-8 mx-auto text-green-400 mb-2" />
                                    <p className="text-sm text-muted-foreground">No errors detected</p>
                                  </div>
                                )}
                              </Accordion>
                            </ScrollArea>
                          )}
                        </CardContent>
                      </Card>
                    </div>

                    {/* Last Scan Summary - 2 cols */}
                    <div className="lg:col-span-2 space-y-4">
                      <Card className="bg-card shadow-lg shadow-black/20 border-border">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-semibold">Last Scan Summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                          {!activeScanReport ? (
                            <p className="text-sm text-muted-foreground text-center py-4">Run a scan to see results</p>
                          ) : (
                            <div className="space-y-4">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <VscGithubInverted className="w-4 h-4 text-foreground" />
                                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">GitHub</span>
                                </div>
                                <p className="text-sm">{activeScanReport?.github_summary ?? 'No data'}</p>
                              </div>
                              <Separator />
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <SiNotion className="w-4 h-4 text-foreground" />
                                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notion</span>
                                </div>
                                <p className="text-sm">{activeScanReport?.notion_summary ?? 'No data'}</p>
                              </div>
                              <Separator />
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">Status:</span>
                                <Badge variant="outline" className="text-green-400 border-green-400/30 text-xs">{activeScanReport?.status ?? 'N/A'}</Badge>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* Audience Toggle + Documentation */}
                      <Card className="bg-card shadow-lg shadow-black/20 border-border">
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-semibold">Documentation</CardTitle>
                            <VscBook className="w-4 h-4 text-muted-foreground" />
                          </div>
                        </CardHeader>
                        <CardContent>
                          <Tabs value={audienceType} onValueChange={(v) => setAudienceType(v as 'developer' | 'manager' | 'mixed')} className="w-full">
                            <TabsList className="w-full bg-secondary mb-3">
                              <TabsTrigger value="developer" className="flex-1 text-xs"><VscCode className="w-3 h-3 mr-1" />Dev</TabsTrigger>
                              <TabsTrigger value="manager" className="flex-1 text-xs"><VscGraph className="w-3 h-3 mr-1" />Mgr</TabsTrigger>
                              <TabsTrigger value="mixed" className="flex-1 text-xs"><VscBook className="w-3 h-3 mr-1" />Mixed</TabsTrigger>
                            </TabsList>
                            <TabsContent value="developer">
                              <ScrollArea className="max-h-[200px]">
                                {activeScanReport?.documentation?.developer_view
                                  ? renderMarkdown(activeScanReport.documentation.developer_view)
                                  : <p className="text-sm text-muted-foreground">No documentation available</p>}
                              </ScrollArea>
                            </TabsContent>
                            <TabsContent value="manager">
                              <ScrollArea className="max-h-[200px]">
                                {activeScanReport?.documentation?.manager_view
                                  ? renderMarkdown(activeScanReport.documentation.manager_view)
                                  : <p className="text-sm text-muted-foreground">No documentation available</p>}
                              </ScrollArea>
                            </TabsContent>
                            <TabsContent value="mixed">
                              <ScrollArea className="max-h-[200px]">
                                {activeScanReport?.documentation?.mixed_view
                                  ? renderMarkdown(activeScanReport.documentation.mixed_view)
                                  : <p className="text-sm text-muted-foreground">No documentation available</p>}
                              </ScrollArea>
                            </TabsContent>
                          </Tabs>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  {/* Chat */}
                  <Card className="bg-card shadow-lg shadow-black/20 border-border">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold">Ask the Integration Monitor</CardTitle>
                      <CardDescription className="text-xs">Ask questions about your integrations, errors, or request specific actions.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {/* Chat messages */}
                      <ScrollArea className="h-48 mb-3 rounded-lg bg-secondary/30 p-3">
                        {chatMessages.length === 0 && (
                          <div className="flex items-center justify-center h-full">
                            <p className="text-sm text-muted-foreground">Start a conversation about your integrations...</p>
                          </div>
                        )}
                        <div className="space-y-3">
                          {chatMessages.map(msg => (
                            <div key={msg.id} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                              <div className={cn('max-w-[80%] px-3 py-2 rounded-xl text-sm', msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground')}>
                                {msg.role === 'agent' ? renderMarkdown(msg.content) : msg.content}
                                <p className={cn('text-xs mt-1', msg.role === 'user' ? 'text-primary-foreground/60' : 'text-muted-foreground')}>{formatTimestamp(msg.timestamp)}</p>
                              </div>
                            </div>
                          ))}
                          {sendingChat && (
                            <div className="flex justify-start">
                              <div className="bg-secondary px-4 py-2 rounded-xl">
                                <div className="flex gap-1">
                                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" />
                                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0.1s' }} />
                                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0.2s' }} />
                                </div>
                              </div>
                            </div>
                          )}
                          <div ref={chatEndRef} />
                        </div>
                      </ScrollArea>
                      {/* Chat input */}
                      <div className="flex gap-2">
                        <Input
                          placeholder="Ask about integration health, errors, or request actions..."
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendChat() } }}
                          disabled={sendingChat}
                          className="flex-1 bg-secondary border-border"
                        />
                        <Button onClick={handleSendChat} disabled={sendingChat || !chatInput.trim()} className="bg-primary text-primary-foreground hover:bg-primary/90">
                          <VscSend className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* ═══════════ SCAN REPORTS ═══════════ */}
              {activeScreen === 'reports' && (
                <div className="space-y-6">
                  {scanError && (
                    <Card className="border-destructive/50 bg-destructive/10">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <VscError className="w-5 h-5 text-destructive" />
                          <p className="text-sm">{scanError}</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleRunScan}>Retry</Button>
                      </CardContent>
                    </Card>
                  )}

                  {!activeScanReport ? (
                    <Card className="bg-card shadow-lg shadow-black/20 border-border">
                      <CardContent className="p-12 text-center">
                        <VscFile className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Scan Reports</h3>
                        <p className="text-sm text-muted-foreground mb-4">Run an integration scan to generate a detailed report.</p>
                        <Button onClick={handleRunScan} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                          <VscPlay className="w-4 h-4" /> Run Integration Scan
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <>
                      {/* Report Header */}
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-base font-semibold">Scan Report: {activeScanReport?.scan_id ?? 'N/A'}</h2>
                          <p className="text-xs text-muted-foreground">
                            {formatTimestamp(activeScanReport?.timestamp)} | Status: {activeScanReport?.status ?? 'N/A'} | Health: {activeScanReport?.health_score ?? '0'}/100
                          </p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleExportReport} className="gap-2 text-xs">
                          <VscCloudDownload className="w-4 h-4" /> Export JSON
                        </Button>
                      </div>

                      {/* Error Summary Bar */}
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <Card className="bg-card border-border">
                          <CardContent className="p-3 text-center">
                            <p className="text-2xl font-bold">{activeScanReport?.error_summary?.total_errors ?? '0'}</p>
                            <p className="text-xs text-muted-foreground">Total Errors</p>
                          </CardContent>
                        </Card>
                        <Card className="bg-card border-red-500/20">
                          <CardContent className="p-3 text-center">
                            <p className="text-2xl font-bold text-red-400">{activeScanReport?.error_summary?.critical_count ?? '0'}</p>
                            <p className="text-xs text-muted-foreground">Critical</p>
                          </CardContent>
                        </Card>
                        <Card className="bg-card border-orange-500/20">
                          <CardContent className="p-3 text-center">
                            <p className="text-2xl font-bold text-orange-400">{activeScanReport?.error_summary?.warning_count ?? '0'}</p>
                            <p className="text-xs text-muted-foreground">Warnings</p>
                          </CardContent>
                        </Card>
                        <Card className="bg-card border-cyan-500/20">
                          <CardContent className="p-3 text-center">
                            <p className="text-2xl font-bold text-cyan-400">{activeScanReport?.error_summary?.info_count ?? '0'}</p>
                            <p className="text-xs text-muted-foreground">Info</p>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Errors Detail */}
                      <Card className="bg-card shadow-lg shadow-black/20 border-border">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-semibold">Errors Detected</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                          <Accordion type="multiple" className="px-2">
                            {Array.isArray(activeScanReport?.errors) && activeScanReport.errors.length > 0 ? (
                              activeScanReport.errors.map(err => (
                                <ErrorCard key={err?.error_id ?? generateId()} error={err} />
                              ))
                            ) : (
                              <div className="p-6 text-center">
                                <VscCheck className="w-8 h-8 mx-auto text-green-400 mb-2" />
                                <p className="text-sm text-muted-foreground">No errors detected</p>
                              </div>
                            )}
                          </Accordion>
                        </CardContent>
                      </Card>

                      {/* Documentation */}
                      <Card className="bg-card shadow-lg shadow-black/20 border-border">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-semibold">Documentation</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <Tabs value={audienceType} onValueChange={(v) => setAudienceType(v as 'developer' | 'manager' | 'mixed')}>
                            <TabsList className="bg-secondary mb-4">
                              <TabsTrigger value="developer" className="text-xs gap-1"><VscCode className="w-3 h-3" />Developer</TabsTrigger>
                              <TabsTrigger value="manager" className="text-xs gap-1"><VscGraph className="w-3 h-3" />Manager</TabsTrigger>
                              <TabsTrigger value="mixed" className="text-xs gap-1"><VscBook className="w-3 h-3" />Mixed</TabsTrigger>
                            </TabsList>
                            <TabsContent value="developer">
                              {activeScanReport?.documentation?.developer_view
                                ? renderMarkdown(activeScanReport.documentation.developer_view)
                                : <p className="text-sm text-muted-foreground">No developer documentation</p>}
                            </TabsContent>
                            <TabsContent value="manager">
                              {activeScanReport?.documentation?.manager_view
                                ? renderMarkdown(activeScanReport.documentation.manager_view)
                                : <p className="text-sm text-muted-foreground">No manager documentation</p>}
                            </TabsContent>
                            <TabsContent value="mixed">
                              {activeScanReport?.documentation?.mixed_view
                                ? renderMarkdown(activeScanReport.documentation.mixed_view)
                                : <p className="text-sm text-muted-foreground">No mixed documentation</p>}
                            </TabsContent>
                          </Tabs>
                        </CardContent>
                      </Card>
                    </>
                  )}
                </div>
              )}

              {/* ═══════════ ANALYTICS ═══════════ */}
              {activeScreen === 'analytics' && (
                <div className="space-y-6">
                  {analyticsError && (
                    <Card className="border-destructive/50 bg-destructive/10">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <VscError className="w-5 h-5 text-destructive" />
                          <p className="text-sm">{analyticsError}</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleRefreshAnalytics}>Retry</Button>
                      </CardContent>
                    </Card>
                  )}

                  {refreshingAnalytics && (
                    <div className="space-y-4">
                      <Skeleton className="h-40 w-full rounded-xl" />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Skeleton className="h-64 rounded-xl" />
                        <Skeleton className="h-64 rounded-xl" />
                      </div>
                      <Skeleton className="h-40 w-full rounded-xl" />
                    </div>
                  )}

                  {!activeAnalytics && !refreshingAnalytics ? (
                    <Card className="bg-card shadow-lg shadow-black/20 border-border">
                      <CardContent className="p-12 text-center">
                        <VscGraph className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Analytics Data</h3>
                        <p className="text-sm text-muted-foreground mb-4">Click Refresh Analytics to generate performance data.</p>
                        <Button onClick={handleRefreshAnalytics} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                          <VscRefresh className="w-4 h-4" /> Refresh Analytics
                        </Button>
                      </CardContent>
                    </Card>
                  ) : activeAnalytics && !refreshingAnalytics && (
                    <>
                      {/* Performance Summary */}
                      <Card className="bg-card shadow-lg shadow-black/20 border-border">
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-semibold">Performance Summary</CardTitle>
                            <Badge variant="outline" className="text-xs text-muted-foreground">{activeAnalytics?.analytics?.performance_summary?.period ?? ''}</Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            <div className="text-center">
                              <p className="text-2xl font-bold text-primary">{activeAnalytics?.analytics?.performance_summary?.overall_health_score ?? '0'}</p>
                              <p className="text-xs text-muted-foreground">Health Score</p>
                            </div>
                            <div className="text-center">
                              <p className="text-2xl font-bold">{activeAnalytics?.analytics?.performance_summary?.total_scans_analyzed ?? '0'}</p>
                              <p className="text-xs text-muted-foreground">Scans Analyzed</p>
                            </div>
                            <div className="text-center">
                              <p className="text-2xl font-bold">{activeAnalytics?.analytics?.performance_summary?.avg_errors_per_scan ?? '0'}</p>
                              <p className="text-xs text-muted-foreground">Avg Errors/Scan</p>
                            </div>
                            <div className="text-center col-span-2">
                              <p className="text-sm font-medium text-orange-400">{activeAnalytics?.analytics?.performance_summary?.most_problematic_integration ?? 'N/A'}</p>
                              <p className="text-xs text-muted-foreground">Most Problematic</p>
                            </div>
                          </div>
                          {activeAnalytics?.analytics?.performance_summary?.improvement_trend && (
                            <p className="text-xs text-muted-foreground mt-3 text-center">{activeAnalytics.analytics.performance_summary.improvement_trend}</p>
                          )}
                        </CardContent>
                      </Card>

                      {/* Charts Row */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Error Trend Line Chart */}
                        <Card className="bg-card shadow-lg shadow-black/20 border-border">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-semibold">Error Frequency Trends</CardTitle>
                          </CardHeader>
                          <CardContent>
                            {chartData.length > 0 ? (
                              <ResponsiveContainer width="100%" height={260}>
                                <LineChart data={chartData}>
                                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(232, 16%, 28%)" />
                                  <XAxis dataKey="date" tick={{ fill: 'hsl(228, 10%, 62%)', fontSize: 11 }} stroke="hsl(232, 16%, 28%)" />
                                  <YAxis tick={{ fill: 'hsl(228, 10%, 62%)', fontSize: 11 }} stroke="hsl(232, 16%, 28%)" />
                                  <Tooltip contentStyle={{ backgroundColor: 'hsl(232, 16%, 18%)', border: '1px solid hsl(232, 16%, 28%)', borderRadius: '8px', color: 'hsl(60, 30%, 96%)' }} />
                                  <Legend wrapperStyle={{ fontSize: 11 }} />
                                  <Line type="monotone" dataKey="total" stroke="hsl(265, 89%, 72%)" strokeWidth={2} dot={{ r: 3 }} name="Total" />
                                  <Line type="monotone" dataKey="critical" stroke="hsl(0, 100%, 62%)" strokeWidth={2} dot={{ r: 3 }} name="Critical" />
                                  <Line type="monotone" dataKey="warning" stroke="hsl(31, 100%, 65%)" strokeWidth={2} dot={{ r: 3 }} name="Warning" />
                                  <Line type="monotone" dataKey="info" stroke="hsl(191, 97%, 70%)" strokeWidth={2} dot={{ r: 3 }} name="Info" />
                                </LineChart>
                              </ResponsiveContainer>
                            ) : (
                              <p className="text-sm text-muted-foreground text-center py-8">No trend data</p>
                            )}
                          </CardContent>
                        </Card>

                        {/* Bottleneck Bar Chart */}
                        <Card className="bg-card shadow-lg shadow-black/20 border-border">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-semibold">Integration Failures</CardTitle>
                          </CardHeader>
                          <CardContent>
                            {bottleneckChartData.length > 0 ? (
                              <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={bottleneckChartData}>
                                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(232, 16%, 28%)" />
                                  <XAxis dataKey="name" tick={{ fill: 'hsl(228, 10%, 62%)', fontSize: 10 }} stroke="hsl(232, 16%, 28%)" />
                                  <YAxis tick={{ fill: 'hsl(228, 10%, 62%)', fontSize: 11 }} stroke="hsl(232, 16%, 28%)" />
                                  <Tooltip contentStyle={{ backgroundColor: 'hsl(232, 16%, 18%)', border: '1px solid hsl(232, 16%, 28%)', borderRadius: '8px', color: 'hsl(60, 30%, 96%)' }} />
                                  <Bar dataKey="failures" fill="hsl(326, 100%, 68%)" radius={[4, 4, 0, 0]} name="Failures" />
                                </BarChart>
                              </ResponsiveContainer>
                            ) : (
                              <p className="text-sm text-muted-foreground text-center py-8">No bottleneck data</p>
                            )}
                          </CardContent>
                        </Card>
                      </div>

                      {/* Bottleneck Detail Table */}
                      <Card className="bg-card shadow-lg shadow-black/20 border-border">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-semibold">Bottleneck Integrations</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="border-b border-border text-xs text-muted-foreground uppercase tracking-wider">
                                  <th className="text-left py-2 px-3">Integration</th>
                                  <th className="text-left py-2 px-3">Failures</th>
                                  <th className="text-left py-2 px-3">Avg Resolution</th>
                                  <th className="text-left py-2 px-3">Severity Dist.</th>
                                  <th className="text-left py-2 px-3">Trend</th>
                                </tr>
                              </thead>
                              <tbody>
                                {Array.isArray(activeAnalytics?.analytics?.bottlenecks) && activeAnalytics.analytics.bottlenecks.map((b, i) => (
                                  <tr key={i} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                                    <td className="py-2.5 px-3 font-medium">{b?.integration_name ?? ''}</td>
                                    <td className="py-2.5 px-3">
                                      <Badge variant="outline" className="text-xs">{b?.failure_count ?? '0'}</Badge>
                                    </td>
                                    <td className="py-2.5 px-3 text-muted-foreground">{b?.avg_resolution_time ?? ''}</td>
                                    <td className="py-2.5 px-3 text-muted-foreground text-xs">{b?.severity_distribution ?? ''}</td>
                                    <td className="py-2.5 px-3">{trendBadge(b?.trend ?? '')}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Code Quality Cards */}
                      <Card className="bg-card shadow-lg shadow-black/20 border-border">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-semibold">Code Quality Scores</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {Array.isArray(activeAnalytics?.analytics?.code_quality_scores) && activeAnalytics.analytics.code_quality_scores.map((cq, i) => {
                              const score = parseInt(cq?.quality_score ?? '0') || 0
                              const scoreColor = score >= 80 ? 'text-green-400' : score >= 60 ? 'text-orange-400' : 'text-red-400'
                              return (
                                <Card key={i} className="bg-secondary/50 border-border">
                                  <CardContent className="p-4">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-sm font-medium truncate">{cq?.repository ?? 'N/A'}</span>
                                      {trendIcon(cq?.trend ?? '')}
                                    </div>
                                    <p className={cn('text-3xl font-bold mb-2', scoreColor)}>{cq?.quality_score ?? '0'}</p>
                                    <div className="space-y-1 text-xs text-muted-foreground">
                                      <div className="flex justify-between">
                                        <span>Test Coverage</span>
                                        <span className="text-foreground">{cq?.test_coverage ?? '0%'}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span>Stability</span>
                                        <span className="text-foreground">{cq?.integration_stability ?? '0%'}</span>
                                      </div>
                                    </div>
                                    <div className="mt-2">{trendBadge(cq?.trend ?? '')}</div>
                                  </CardContent>
                                </Card>
                              )
                            })}
                          </div>
                        </CardContent>
                      </Card>

                      {/* Insights & Recommendations */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card className="bg-card shadow-lg shadow-black/20 border-border">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-semibold">Insights</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <ul className="space-y-2">
                              {Array.isArray(activeAnalytics?.insights) && activeAnalytics.insights.map((insight, i) => (
                                <li key={i} className="flex gap-2 text-sm">
                                  <VscInfo className="w-4 h-4 mt-0.5 flex-shrink-0 text-cyan-400" />
                                  <span>{insight}</span>
                                </li>
                              ))}
                              {(!Array.isArray(activeAnalytics?.insights) || activeAnalytics.insights.length === 0) && (
                                <p className="text-sm text-muted-foreground">No insights available</p>
                              )}
                            </ul>
                          </CardContent>
                        </Card>
                        <Card className="bg-card shadow-lg shadow-black/20 border-border">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-semibold">Recommendations</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <ul className="space-y-2">
                              {Array.isArray(activeAnalytics?.recommendations) && activeAnalytics.recommendations.map((rec, i) => (
                                <li key={i} className="flex gap-2 text-sm">
                                  <VscCheck className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-400" />
                                  <span>{rec}</span>
                                </li>
                              ))}
                              {(!Array.isArray(activeAnalytics?.recommendations) || activeAnalytics.recommendations.length === 0) && (
                                <p className="text-sm text-muted-foreground">No recommendations available</p>
                              )}
                            </ul>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Timestamp */}
                      {activeAnalytics?.scan_timestamp && (
                        <p className="text-xs text-muted-foreground text-center">Analytics generated: {formatTimestamp(activeAnalytics.scan_timestamp)}</p>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* ═══════════ SETTINGS ═══════════ */}
              {activeScreen === 'settings' && (
                <div className="max-w-2xl space-y-6">
                  {/* GitHub Config */}
                  <Card className="bg-card shadow-lg shadow-black/20 border-border">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <VscGithubInverted className="w-5 h-5" />
                        <CardTitle className="text-sm font-semibold">GitHub Configuration</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="github-repo" className="text-xs">Repository URL</Label>
                        <Input
                          id="github-repo"
                          placeholder="https://github.com/org/repo"
                          value={settingsForm.githubRepo}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, githubRepo: e.target.value }))}
                          className="bg-secondary border-border mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="github-branch" className="text-xs">Branch Filter</Label>
                        <Input
                          id="github-branch"
                          placeholder="main"
                          value={settingsForm.githubBranch}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, githubBranch: e.target.value }))}
                          className="bg-secondary border-border mt-1"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Notion Config */}
                  <Card className="bg-card shadow-lg shadow-black/20 border-border">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <SiNotion className="w-5 h-5" />
                        <CardTitle className="text-sm font-semibold">Notion Configuration</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="notion-workspace" className="text-xs">Workspace ID</Label>
                        <Input
                          id="notion-workspace"
                          placeholder="Enter workspace ID"
                          value={settingsForm.notionWorkspace}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, notionWorkspace: e.target.value }))}
                          className="bg-secondary border-border mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="notion-db" className="text-xs">Database ID</Label>
                        <Input
                          id="notion-db"
                          placeholder="Enter database ID"
                          value={settingsForm.notionDatabase}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, notionDatabase: e.target.value }))}
                          className="bg-secondary border-border mt-1"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Alert Preferences */}
                  <Card className="bg-card shadow-lg shadow-black/20 border-border">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold">Alert Preferences</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="severity-threshold" className="text-xs">Severity Threshold</Label>
                        <Select value={settingsForm.severityThreshold} onValueChange={(v) => setSettingsForm(prev => ({ ...prev, severityThreshold: v }))}>
                          <SelectTrigger className="bg-secondary border-border mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="critical">Critical Only</SelectItem>
                            <SelectItem value="warning">Warning and Above</SelectItem>
                            <SelectItem value="info">All (Including Info)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="notifications" className="text-xs">Enable Notifications</Label>
                        <Switch
                          id="notifications"
                          checked={settingsForm.notificationsEnabled}
                          onCheckedChange={(v) => setSettingsForm(prev => ({ ...prev, notificationsEnabled: v }))}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Default Audience */}
                  <Card className="bg-card shadow-lg shadow-black/20 border-border">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold">Default Audience</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Select value={settingsForm.defaultAudience} onValueChange={(v) => setSettingsForm(prev => ({ ...prev, defaultAudience: v }))}>
                        <SelectTrigger className="bg-secondary border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="developer">Developer</SelectItem>
                          <SelectItem value="manager">Manager</SelectItem>
                          <SelectItem value="mixed">Mixed</SelectItem>
                        </SelectContent>
                      </Select>
                    </CardContent>
                  </Card>

                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 w-full gap-2">
                    <VscCheck className="w-4 h-4" /> Save Settings
                  </Button>
                </div>
              )}
            </div>

            {/* ──── Agent Status Section ──── */}
            <div className="px-6 pb-6">
              <Card className="bg-card/50 border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Agent Status</p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-xs">
                        <div className={cn('w-2 h-2 rounded-full', activeAgentId === MANAGER_AGENT_ID ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground')} />
                        <span className="text-muted-foreground">Integration Monitor Coordinator</span>
                        <Badge variant="outline" className="text-xs font-mono">{MANAGER_AGENT_ID.slice(0, 8)}...</Badge>
                      </div>
                      <Separator orientation="vertical" className="h-4" />
                      <div className="flex items-center gap-2 text-xs">
                        <div className={cn('w-2 h-2 rounded-full', activeAgentId === ANALYTICS_AGENT_ID ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground')} />
                        <span className="text-muted-foreground">Performance Analytics Agent</span>
                        <Badge variant="outline" className="text-xs font-mono">{ANALYTICS_AGENT_ID.slice(0, 8)}...</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        </main>
      </div>
    </ErrorBoundary>
  )
}
