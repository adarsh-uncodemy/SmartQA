import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, AlertCircle, AlertTriangle, ArrowDownRight, ArrowUpRight, BarChart3,
  Bell, BookOpen, Bug, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, Clock3, Command, Copy, Download, FileCode2, FileJson, FileText,
  Filter, FlaskConical, FolderKanban, Gauge, Github, HardDrive, HelpCircle,
  Home, Info, LayoutDashboard, ListChecks, Loader2, LogOut, Menu, MessageSquareText,
  Moon, MoreHorizontal, Plus, RefreshCw, Search, Settings, ShieldCheck, Sparkles,
  Sun, Terminal, Trash2, Upload, WandSparkles, X, Zap
} from 'lucide-react';
import { analyzeLog } from './analyzer.js';
import { sampleLogs, seedCases } from './data/seed.js';

const STORAGE = 'smartqa-v1';
const initialRuns = [
  { id: 'RUN-2081', suite: 'Regression suite', date: 'Today, 10:42 AM', total: 48, passed: 42, failed: 4, skipped: 2, duration: '3m 42s', status: 'Completed' },
  { id: 'RUN-2080', suite: 'Smoke tests', date: 'Today, 9:15 AM', total: 18, passed: 17, failed: 1, skipped: 0, duration: '1m 08s', status: 'Completed' },
  { id: 'RUN-2079', suite: 'Checkout suite', date: 'Yesterday, 4:28 PM', total: 26, passed: 22, failed: 3, skipped: 1, duration: '2m 51s', status: 'Completed' },
];
const navGroups = [
  { label: 'WORKSPACE', items: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'analyzer', label: 'Failure analyzer', icon: WandSparkles, tag: 'AI' },
    { id: 'cases', label: 'Test cases', icon: ListChecks },
    { id: 'runs', label: 'Test runs', icon: FlaskConical },
  ]},
  { label: 'INSIGHTS', items: [
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ]},
];

function readStored() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE) || '{}');
    return {
      cases: Array.isArray(value.cases) ? value.cases : seedCases,
      runs: Array.isArray(value.runs) ? value.runs : initialRuns,
      analyses: Array.isArray(value.analyses) ? value.analyses : [],
      theme: value.theme === 'light' ? 'light' : 'dark',
      userName: value.userName || 'Prasang Singh',
    };
  } catch { return { cases: seedCases, runs: initialRuns, analyses: [], theme: 'dark', userName: 'Prasang Singh' }; }
}

function usePersistentState() {
  const [data, setData] = useState(readStored);
  useEffect(() => { localStorage.setItem(STORAGE, JSON.stringify(data)); }, [data]);
  return [data, setData];
}

function App() {
  const [data, setData] = usePersistentState();
  const [page, setPage] = useState('overview');
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickModal, setQuickModal] = useState(false);
  const [selectedRun, setSelectedRun] = useState(null);
  const [selectedCase, setSelectedCase] = useState(null);
  const [caseModal, setCaseModal] = useState(false);
  const [caseFilter, setCaseFilter] = useState('All');
  const [caseQuery, setCaseQuery] = useState('');
  const [runFilter, setRunFilter] = useState('All');
  const [analyzerLog, setAnalyzerLog] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisFilter, setAnalysisFilter] = useState('All');
  const [expandedFinding, setExpandedFinding] = useState(0);
  const [reportRange, setReportRange] = useState('7 days');
  const fileRef = useRef(null);
  const toastTimer = useRef(null);

  const notify = (message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2800);
  };
  const updateData = (patch) => setData(current => ({ ...current, ...patch }));
  const navigate = (next) => { setPage(next); setMobileNav(false); setShowNotifications(false); setProfileOpen(false); };
  const allCases = data.cases;
  const allRuns = data.runs;
  const passCount = allCases.filter(c => c.status === 'Passed').length;
  const failCount = allCases.filter(c => c.status === 'Failed').length;
  const flakyCount = allCases.filter(c => c.status === 'Flaky').length;
  const passRate = allCases.length ? Math.round((passCount / allCases.length) * 100) : 0;

  const runAnalysis = async (source = analyzerLog) => {
    try {
      setAnalyzing(true);
      await new Promise(resolve => setTimeout(resolve, 350));
      const result = analyzeLog(source);
      setAnalysis(result);
      setExpandedFinding(0);
      setData(current => ({ ...current, analyses: [result, ...current.analyses].slice(0, 30) }));
      notify('Failure analysis completed');
    } catch (error) { notify(error.message); }
    finally { setAnalyzing(false); }
  };

  const loadSample = (index) => {
    setAnalyzerLog(sampleLogs[index].log);
    setAnalysis(null);
    notify(`Loaded sample: ${sampleLogs[index].name}`);
  };

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const allowed = /\.(log|txt|json|out)$/i.test(file.name) || file.type.startsWith('text/');
    if (!allowed) { notify('Please upload a .log, .txt, .json or text file'); event.target.value = ''; return; }
    if (file.size > 5 * 1024 * 1024) { notify('File is larger than 5 MB'); event.target.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => { setAnalyzerLog(String(reader.result || '')); setAnalysis(null); notify(`${file.name} loaded`); };
    reader.onerror = () => notify('Unable to read this file');
    reader.readAsText(file);
    event.target.value = '';
  };

  const createRun = (config = {}) => {
    const suiteLabels = { all: 'All test cases', smoke: 'Smoke tests', regression: 'Regression suite', checkout: 'Checkout suite' };
    const scopedCases = config.suite === 'checkout' ? allCases.filter(c => c.suite === 'Checkout') : config.suite === 'smoke' ? allCases.filter(c => c.priority === 'High') : allCases;
    const total = scopedCases.length || 0;
    const failed = total ? Math.min(total, Math.max(1, Math.round(total * (0.07 + Math.random() * 0.1)))) : 0;
    const skipped = total > failed ? Math.round(Math.random() * Math.min(2, total - failed)) : 0;
    const passed = Math.max(0, total - failed - skipped);
    const previousRunNumbers = allRuns.map(r => Number(String(r.id).replace(/\D/g, ''))).filter(Number.isFinite);
    const run = {
      id: `RUN-${Math.max(2081, ...previousRunNumbers) + 1}`,
      suite: config.runName?.trim() || suiteLabels[config.suite] || 'All test cases', date: new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }),
      total, passed, failed, skipped, browser: config.browser || 'chromium', environment: config.environment || 'staging', duration: `${Math.floor(1 + Math.random() * 3)}m ${String(Math.floor(Math.random() * 60)).padStart(2, '0')}s`, status: 'Completed'
    };
    updateData({ runs: [run, ...allRuns] });
    notify('Test run completed');
    setSelectedRun(run);
    setQuickModal(false);
    navigate('runs');
  };

  const downloadFile = (filename, content, type = 'text/plain') => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = filename; link.click();
    URL.revokeObjectURL(url);
    notify(`${filename} exported`);
  };
  const exportAnalysis = (item = analysis) => {
    if (!item) return;
    const content = [
      `SmartQA Failure Analysis — ${item.id}`,
      `Generated: ${new Date(item.createdAt).toLocaleString()}`,
      `Summary: ${item.summary}`,
      ...item.findings.flatMap((f, i) => [`\n${i + 1}. ${f.category} (${f.severity}, ${f.confidence}% confidence)`, `Likely cause: ${f.cause}`, ...f.fixes.map((fix, j) => `  ${j + 1}. ${fix}`), `Suggested code:\n${f.code}`]),
      `\nRelevant log excerpt:\n${item.excerpt}`
    ].join('\n');
    downloadFile(`${item.id}-analysis.txt`, content);
  };
  const copyText = async (value, message = 'Copied to clipboard') => {
    try { await navigator.clipboard.writeText(value); notify(message); }
    catch { notify('Clipboard access is unavailable in this browser'); }
  };

  const changeCaseStatus = (id, status) => {
    updateData({ cases: allCases.map(c => c.id === id ? { ...c, status, updated: 'Just now' } : c) });
    notify(`Test case marked ${status.toLowerCase()}`);
  };
  const saveCase = (form) => {
    if (!form.title.trim()) { notify('A test case title is required'); return; }
    if (selectedCase) {
      updateData({ cases: allCases.map(c => c.id === selectedCase.id ? { ...c, ...form, updated: 'Just now' } : c) });
      notify('Test case updated');
    } else {
      const id = `TC-${Math.max(1000, ...allCases.map(c => Number(c.id.replace(/\D/g, '')) || 1000)) + 1}`;
      updateData({ cases: [{ id, ...form, duration: '—', updated: 'Just now' }, ...allCases] });
      notify('Test case created');
    }
    setCaseModal(false); setSelectedCase(null);
  };
  const deleteCase = (id) => {
    updateData({ cases: allCases.filter(c => c.id !== id) });
    notify('Test case deleted');
  };

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  return (
    <div className={`app-shell theme-${data.theme}`}>
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><Bug size={19} strokeWidth={2.5} /></div>
          <div className="brand-name">smart<span>qa</span><sup>™</sup></div>
          <button className="icon-btn sidebar-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <div className="workspace-switcher">
          <div className="workspace-symbol">A</div>
          <div className="workspace-copy"><strong>Acme workspace</strong><span>Free plan</span></div>
          <ChevronDown size={15} className="muted-icon" />
        </div>
        <nav className="side-nav">
          {navGroups.map(group => <div className="nav-group" key={group.label}>
            <div className="nav-label">{group.label}</div>
            {group.items.map(item => {
              const Icon = item.icon;
              return <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)}>
                <Icon size={17} /><span>{item.label}</span>{item.tag && <span className="nav-tag">{item.tag}</span>}
              </button>;
            })}
          </div>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="usage-card"><div className="usage-head"><span>Monthly analyses</span><strong>{data.analyses.length}/100</strong></div><div className="usage-track"><span style={{ width: `${Math.min(100, data.analyses.length)}%` }} /></div><p>You're on the free plan</p><button onClick={() => notify('Plan options are coming soon')}>Explore plans <ArrowUpRight size={13} /></button></div>
          <button className={`nav-item ${page === 'settings' ? 'active' : ''}`} onClick={() => navigate('settings')}><Settings size={17} /><span>Settings</span></button>
          <button className="nav-item" onClick={() => setShowHelp(true)}><CircleHelp size={17} /><span>Help & support</span><ArrowUpRight size={13} className="nav-external" /></button>
          <div className="sidebar-user" onClick={() => setProfileOpen(!profileOpen)} role="button" tabIndex={0}>
            <div className="avatar">PS</div><div className="user-meta"><strong>{data.userName}</strong><span>Workspace admin</span></div><MoreHorizontal size={18} />
          </div>
        </div>
      </aside>
      {mobileNav && <div className="mobile-backdrop" onClick={() => setMobileNav(false)} />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={19} /></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{pageTitle(page)}</strong></div></div>
          <div className="topbar-right">
            <div className="environment-pill"><span className="live-dot" /> Local demo environment</div>
            <button className="icon-btn" onClick={() => updateData({ theme: data.theme === 'dark' ? 'light' : 'dark' })} title="Toggle theme" aria-label="Toggle theme">{data.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            <div className="top-pop-wrap"><button className="icon-btn notification-btn" onClick={() => { setShowNotifications(!showNotifications); setProfileOpen(false); }} aria-label="Notifications"><Bell size={17} /><i /></button>
              {showNotifications && <div className="popover-card notifications-pop"><div className="popover-heading"><strong>Notifications</strong><span className="tiny-label">2 new</span></div><div className="notification-item"><span className="notification-icon orange"><AlertTriangle size={15} /></span><div><strong>4 tests failed</strong><p>Regression suite · 18 minutes ago</p></div></div><div className="notification-item"><span className="notification-icon green"><CheckCircle2 size={15} /></span><div><strong>Smoke tests passed</strong><p>17 of 18 tests passed · 1 hour ago</p></div></div><button className="popover-footer" onClick={() => navigate('runs')}>View all test runs <ChevronRight size={14} /></button></div>}
            </div>
            <div className="top-pop-wrap"><button className="top-avatar" onClick={() => { setProfileOpen(!profileOpen); setShowNotifications(false); }}>PS</button>{profileOpen && <div className="popover-card profile-pop"><strong>{data.userName}</strong><span>prasangsingh0041@gmail.com</span><button onClick={() => navigate('settings')}><Settings size={14} /> Account settings</button><button onClick={() => notify('You are already in your local workspace')}><LogOut size={14} /> Switch workspace</button></div>}</div>
          </div>
        </header>

        <div className="page-content">
          {page === 'overview' && <OverviewPage cases={allCases} runs={allRuns} analyses={data.analyses} passRate={passRate} passCount={passCount} failCount={failCount} flakyCount={flakyCount} onNavigate={navigate} onAnalyze={() => navigate('analyzer')} onNewRun={() => setQuickModal(true)} onOpenRun={setSelectedRun} />}
          {page === 'analyzer' && <AnalyzerPage log={analyzerLog} setLog={setAnalyzerLog} analysis={analysis} analyzing={analyzing} onAnalyze={() => runAnalysis()} onLoadSample={loadSample} onUpload={() => fileRef.current?.click()} fileRef={fileRef} onFile={handleFile} onExport={exportAnalysis} onCopy={copyText} history={data.analyses} onOpenHistory={(item) => { setAnalysis(item); setAnalyzerLog(item.log); setExpandedFinding(0); }} expanded={expandedFinding} setExpanded={setExpandedFinding} filter={analysisFilter} setFilter={setAnalysisFilter} onClear={() => { setAnalyzerLog(''); setAnalysis(null); }} />}
          {page === 'cases' && <CasesPage cases={allCases} filter={caseFilter} setFilter={setCaseFilter} query={caseQuery} setQuery={setCaseQuery} onAdd={() => { setSelectedCase(null); setCaseModal(true); }} onEdit={(item) => { setSelectedCase(item); setCaseModal(true); }} onDelete={deleteCase} onStatus={changeCaseStatus} onExport={() => downloadFile('smartqa-test-cases.csv', toCsv(allCases), 'text/csv')} />}
          {page === 'runs' && <RunsPage runs={allRuns} filter={runFilter} setFilter={setRunFilter} onNew={() => setQuickModal(true)} onOpen={setSelectedRun} onExport={() => downloadFile('smartqa-test-runs.csv', toCsv(allRuns), 'text/csv')} />}
          {page === 'reports' && <ReportsPage cases={allCases} runs={allRuns} analyses={data.analyses} range={reportRange} setRange={setReportRange} onNavigate={navigate} onExport={() => downloadFile('smartqa-report.json', JSON.stringify({ generatedAt: new Date().toISOString(), cases: allCases, runs: allRuns, analyses: data.analyses }, null, 2), 'application/json')} />}
          {page === 'settings' && <SettingsPage data={data} updateData={updateData} notify={notify} onExport={() => downloadFile('smartqa-workspace-backup.json', JSON.stringify(data, null, 2), 'application/json')} onImport={(imported) => { updateData(imported); notify('Workspace backup imported'); }} onReset={() => { updateData({ cases: seedCases, runs: initialRuns, analyses: [] }); notify('Demo data restored'); }} />}
        </div>
        <footer className="app-footer"><span>© 2026 SmartQA</span><span><span className="footer-dot" /> All systems operational</span><span>Built for better testing <Sparkles size={12} /></span></footer>
      </main>

      {quickModal && <RunModal onClose={() => setQuickModal(false)} onRun={createRun} count={allCases.length} />}
      {caseModal && <CaseModal item={selectedCase} onClose={() => { setCaseModal(false); setSelectedCase(null); }} onSave={saveCase} />}
      {selectedRun && <RunDetailModal run={selectedRun} onClose={() => setSelectedRun(null)} onAnalyze={() => { setSelectedRun(null); navigate('analyzer'); }} />}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
      {toast && <div className="toast"><CheckCircle2 size={16} />{toast}</div>}
    </div>
  );
}

function pageTitle(page) { return ({ overview: 'Overview', analyzer: 'Failure analyzer', cases: 'Test cases', runs: 'Test runs', reports: 'Reports', settings: 'Settings' })[page] || 'Overview'; }
function toCsv(rows) {
  if (!rows.length) return '';
  const keys = Object.keys(rows[0]);
  return [keys.join(','), ...rows.map(row => keys.map(k => `"${String(row[k] ?? '').replaceAll('"', '""')}"`).join(','))].join('\n');
}

function PageHeading({ eyebrow, title, subtitle, action, actionLabel, actionIcon: ActionIcon = Plus, onAction }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action && <button className="btn btn-primary" onClick={onAction}>{ActionIcon && <ActionIcon size={16} />}{actionLabel}</button>}</div>;
}
function MetricCard({ label, value, detail, icon: Icon, trend, tone = 'purple' }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><div className={`metric-icon ${tone}`}><Icon size={17} /></div></div><div className="metric-value-row"><strong>{value}</strong>{trend && <span className={`metric-trend ${trend.startsWith('-') ? 'down' : ''}`}><ArrowUpRight size={13} />{trend}</span>}</div><p>{detail}</p></div>;
}
function StatusPill({ status }) { return <span className={`status-pill status-${String(status).toLowerCase().replaceAll(' ', '-')}`}><i />{status}</span>; }
function PriorityPill({ value }) { return <span className={`priority priority-${value.toLowerCase()}`}><span />{value}</span>; }
function SectionTitle({ title, subtitle, action, onAction }) { return <div className="section-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action && <button className="text-btn" onClick={onAction}>{action}<ChevronRight size={14} /></button>}</div>; }

function OverviewPage({ cases, runs, analyses, passRate, passCount, failCount, flakyCount, onNavigate, onAnalyze, onNewRun, onOpenRun }) {
  const recentRuns = runs.slice(0, 4);
  const failureItems = cases.filter(c => ['Failed', 'Flaky'].includes(c.status)).slice(0, 4);
  const bars = [42, 56, 48, 71, 62, 86, 68];
  const max = Math.max(...bars);
  return <>
    <PageHeading eyebrow="WEDNESDAY, NOVEMBER 25, 2026" title="Good afternoon, Prasang 👋" subtitle="Here's what's happening across your testing workspace today." action actionLabel="New test run" actionIcon={Plus} onAction={onNewRun} />
    <div className="welcome-banner"><div className="banner-glow" /><div className="banner-icon"><Sparkles size={22} /></div><div className="banner-copy"><div className="banner-kicker">YOUR AI TESTING COMPANION</div><h2>Find the why behind every failed test.</h2><p>Drop in a test log and get likely root causes, practical fixes, and code-level suggestions in seconds.</p><button className="banner-link" onClick={onAnalyze}>Analyze a failure <ArrowRightIcon /></button></div><div className="banner-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-center"><Bug size={34}/></div><div className="art-node node-one"><Check size={13}/></div><div className="art-node node-two"><Zap size={13}/></div><div className="art-node node-three"><CodeIcon/></div></div></div>
    <div className="metrics-grid">
      <MetricCard label="Total test cases" value={cases.length} detail="Across all test suites" icon={ListChecks} trend="8.2%" tone="purple" />
      <MetricCard label="Pass rate" value={`${passRate}%`} detail={`${passCount} tests passed`} icon={ShieldCheck} trend="4.6%" tone="green" />
      <MetricCard label="Failed tests" value={failCount} detail="Need your attention" icon={AlertCircle} trend={failCount ? '12.5%' : undefined} tone="red" />
      <MetricCard label="Flaky tests" value={flakyCount} detail="Unstable across runs" icon={Activity} trend="2.1%" tone="orange" />
    </div>
    <div className="overview-grid">
      <section className="panel chart-panel"><div className="panel-header"><div><h2>Test execution activity</h2><p>Daily test executions over the last 7 days</p></div><button className="select-button" onClick={() => onNavigate('reports')}>Last 7 days <ChevronDown size={14}/></button></div><div className="chart-legend"><span><i className="legend-passed"/>Passed</span><span><i className="legend-failed"/>Failed</span></div><div className="bar-chart"><div className="y-labels"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div><div className="bar-area"><div className="chart-gridlines"><i/><i/><i/><i/><i/></div><div className="bars">{bars.map((bar, index) => <div className="bar-column" key={index}><div className="bar-stack" style={{ height: `${bar / max * 85}%` }}><span className="bar-pass" style={{ height: `${82 - (index % 3) * 6}%` }}/><span className="bar-fail" style={{ height: `${18 + (index % 3) * 6}%` }}/></div><small>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][index]}</small></div>)}</div></div></div></section>
      <section className="panel health-panel"><div className="panel-header"><div><h2>Suite health</h2><p>Current test case distribution</p></div><button className="icon-btn subtle" onClick={() => onNavigate('cases')}><MoreHorizontal size={18}/></button></div><div className="donut-wrap"><div className="donut" style={{ '--passed': `${cases.length ? passCount / cases.length * 100 : 0}%`, '--failed': `${cases.length ? (passCount + failCount) / cases.length * 100 : 0}%` }}><div className="donut-center"><strong>{cases.length}</strong><span>test cases</span></div></div></div><div className="health-legend"><div><i className="legend-passed"/><span>Passed</span><strong>{passCount}</strong></div><div><i className="legend-failed"/><span>Failed</span><strong>{failCount}</strong></div><div><i className="legend-flaky"/><span>Flaky / other</span><strong>{cases.length - passCount - failCount}</strong></div></div></section>
    </div>
    <div className="overview-grid lower-grid">
      <section className="panel"><SectionTitle title="Recent test runs" subtitle="Latest activity from your test suites" action="View all runs" onAction={() => onNavigate('runs')}/><div className="compact-table">{recentRuns.map(run => <button className="compact-row" key={run.id} onClick={() => onOpenRun(run)}><div className="run-icon"><FlaskConical size={16}/></div><div className="compact-main"><strong>{run.suite}</strong><span>{run.id} · {run.date}</span></div><div className="compact-result"><strong>{run.passed}/{run.total}</strong><span>passed</span></div><StatusPill status={run.failed ? 'Completed' : 'Passed'} /><ChevronRight size={15} className="row-arrow"/></button>)}</div></section>
      <section className="panel"><SectionTitle title="Needs attention" subtitle="Failures worth a closer look" action="View cases" onAction={() => onNavigate('cases')}/>{failureItems.length ? <div className="attention-list">{failureItems.map(item => <div className="attention-row" key={item.id}><div className={`attention-mark ${item.status === 'Failed' ? 'danger' : 'warning'}`}><AlertTriangle size={15}/></div><div className="attention-copy"><strong>{item.title}</strong><span>{item.id} · {item.suite}</span></div><StatusPill status={item.status}/></div>)}</div> : <EmptyState icon={ShieldCheck} title="All clear" description="No failed or flaky test cases right now."/>}</section>
    </div>
    {analyses.length > 0 && <section className="panel recent-analysis-panel"><SectionTitle title="Recent AI analyses" subtitle="Your latest failure investigations" action="Open analyzer" onAction={onAnalyze}/><div className="analysis-history-row">{analyses.slice(0, 3).map(item => <div className="history-mini" key={item.id}><div className="history-mini-icon"><WandSparkles size={15}/></div><div><strong>{item.title}</strong><span>{item.id} · {new Date(item.createdAt).toLocaleString()}</span></div><span className="history-count">{item.findings.length} finding{item.findings.length !== 1 ? 's' : ''}</span></div>)}</div></section>}
  </>;
}
function ArrowRightIcon() { return <ChevronRight size={15}/>; }
function CodeIcon() { return <FileCode2 size={13}/>; }
function EmptyState({ icon: Icon = Info, title, description }) { return <div className="empty-state"><div className="empty-icon"><Icon size={21}/></div><strong>{title}</strong><p>{description}</p></div>; }

function AnalyzerPage({ log, setLog, analysis, analyzing, onAnalyze, onLoadSample, onUpload, fileRef, onFile, onExport, onCopy, history, onOpenHistory, expanded, setExpanded, filter, setFilter, onClear }) {
  const [tab, setTab] = useState('suggestions');
  const findings = analysis?.findings || [];
  const visibleHistory = history.filter(item => filter === 'All' || item.findings.some(f => f.severity === filter));
  return <>
    <PageHeading eyebrow="SMART DIAGNOSTICS" title="Failure analyzer" subtitle="Turn confusing test output into actionable fixes with AI-assisted diagnostics." />
    <div className="analyzer-layout">
      <div className="analyzer-main-column">
        <section className="panel analyzer-input-panel"><div className="input-panel-head"><div><div className="panel-eyebrow"><span className="ai-spark"><Sparkles size={13}/></span> SMART LOG ANALYZER</div><h2>What's failing?</h2><p>Paste your test output or upload a log file to get started.</p></div><div className="engine-status"><span className="live-dot"/> Engine ready</div></div>
          <div className="sample-toolbar"><span>Try a sample</span>{sampleLogs.map((sample, index) => <button key={sample.name} className="sample-chip" onClick={() => onLoadSample(index)}>{sample.name}</button>)}</div>
          <div className="log-editor-wrap"><div className="editor-topline"><div><span className="editor-dot red"/><span className="editor-dot yellow"/><span className="editor-dot green"/><span className="editor-filename"><Terminal size={12}/> test-output.log</span></div><span className="line-indicator">{log ? log.split(/\r?\n/).length : 0} lines</span></div><textarea className="log-editor" value={log} onChange={e => setLog(e.target.value)} spellCheck="false" placeholder={'Paste your error logs here...\n\nExample:\n[ERROR] TimeoutError: locator.click: Timeout 30000ms exceeded\nTest failed: LoginPage.spec.ts:42:7'} aria-label="Paste test output or error log" /></div>
          <div className="input-footer"><div className="input-footer-left"><button className="btn btn-secondary" onClick={onUpload}><Upload size={15}/> Upload log</button><input ref={fileRef} type="file" accept=".log,.txt,.json,.out,text/*" onChange={onFile} hidden/><span className="file-hint">.log, .txt, .json · Max 5 MB</span></div><div className="input-footer-right"><button className="btn btn-ghost" onClick={onClear}><Trash2 size={14}/> Clear</button><button className="btn btn-primary analyze-btn" onClick={onAnalyze} disabled={analyzing || !log.trim()}>{analyzing ? <><Loader2 size={16} className="spin"/> Analyzing...</> : <><Sparkles size={16}/> Analyze failure</>}</button></div></div>
        </section>
        {analysis ? <section className="panel results-panel"><div className="results-heading"><div><div className="panel-eyebrow"><span className="ai-spark"><Sparkles size={13}/></span> ANALYSIS COMPLETE</div><h2>Here's what we found</h2><p>{analysis.summary}</p></div><button className="btn btn-secondary" onClick={() => onExport(analysis)}><Download size={14}/> Export report</button></div><div className="analysis-summary-strip"><div className="summary-stat"><strong>{findings.length}</strong><span>Likely patterns</span></div><div className="summary-divider"/><div className="summary-stat"><strong>{Math.max(...findings.map(f => f.confidence))}%</strong><span>Top confidence</span></div><div className="summary-divider"/><div className="summary-stat"><strong>{analysis.lineCount}</strong><span>Log lines scanned</span></div><div className="summary-status"><span className="summary-status-dot"/>{analysis.status}</div></div>
          <div className="result-tabs"><button className={tab === 'suggestions' ? 'selected' : ''} onClick={() => setTab('suggestions')}>Fix suggestions <span>{findings.length}</span></button><button className={tab === 'excerpt' ? 'selected' : ''} onClick={() => setTab('excerpt')}>Relevant log excerpt</button></div>
          {tab === 'suggestions' ? <div className="findings-list">{findings.map((finding, index) => <div className={`finding-card ${expanded === index ? 'expanded' : ''}`} key={finding.id}><button className="finding-header" onClick={() => setExpanded(expanded === index ? -1 : index)}><div className={`finding-number ${finding.severity.toLowerCase()}`}>{String(index + 1).padStart(2, '0')}</div><div className="finding-title"><strong>{finding.category}</strong><span>{finding.confidence}% confidence match</span></div><span className={`severity-tag severity-${finding.severity.toLowerCase()}`}>{finding.severity}</span><ChevronDown size={17} className={`finding-chevron ${expanded === index ? 'rotated' : ''}`}/></button>{expanded === index && <div className="finding-body"><div className="root-cause"><div className="subsection-label"><Info size={13}/> LIKELY ROOT CAUSE</div><p>{finding.cause}</p></div><div className="fixes-block"><div className="subsection-label"><WandSparkles size={13}/> RECOMMENDED FIXES</div><ol>{finding.fixes.map((fix, i) => <li key={i}>{fix}</li>)}</ol></div><div className="code-suggestion"><div className="code-head"><span><FileCode2 size={13}/> Suggested code / approach</span><button onClick={() => onCopy(finding.code, 'Code suggestion copied')}><Copy size={13}/> Copy</button></div><pre><code>{finding.code}</code></pre></div></div>}</div>)}</div> : <div className="log-excerpt"><div className="excerpt-label"><Terminal size={13}/> MATCHING LOG CONTEXT</div><pre>{analysis.excerpt || 'No excerpt available.'}</pre></div>}
          <div className="results-disclaimer"><Info size={14}/> These suggestions are generated from common error patterns. Validate each fix against your application and test environment before applying it.</div>
        </section> : <section className="panel analyzer-empty"><div className="empty-orbit"><div><WandSparkles size={25}/></div><span className="orbit-dot od-one"/><span className="orbit-dot od-two"/><span className="orbit-dot od-three"/></div><h3>Your diagnosis will appear here</h3><p>Paste a failure log above or choose one of the sample logs to see how SmartQA identifies likely causes and suggests fixes.</p><div className="capability-row"><span><CheckCircle2 size={14}/> Root cause hints</span><span><CheckCircle2 size={14}/> Actionable fixes</span><span><CheckCircle2 size={14}/> Code examples</span></div></section>}
        <section className="disclaimer-card"><div className="disclaimer-icon"><Info size={16}/></div><div><strong>About SmartQA analysis</strong><p>This frontend uses a local rule-based diagnostic engine to match recognizable error signatures. It does not send your logs to a server or call a live AI model. Connect a backend/LLM provider to enable model-based reasoning in production.</p></div></section>
      </div>
      <aside className="analyzer-side-column"><section className="panel side-info-panel"><div className="side-card-title"><div className="side-title-icon"><Gauge size={16}/></div><h3>Analysis engine</h3><span className="tiny-status">ACTIVE</span></div><p className="side-muted">Local diagnostic engine is ready to inspect your logs.</p><div className="engine-detail"><span>Pattern library</span><strong>8 categories</strong></div><div className="engine-detail"><span>Data processing</span><strong>Browser only</strong></div><div className="engine-detail"><span>External API</span><strong className="text-green">Not required</strong></div><div className="engine-progress"><span style={{ width: '100%' }}/></div><div className="engine-foot"><CheckCircle2 size={13}/> Ready to analyze</div></section>
        <section className="panel pattern-panel"><div className="side-card-title"><div className="side-title-icon"><Bug size={16}/></div><h3>Detectable patterns</h3></div><div className="pattern-list">{[{name:'Timeouts & waits',icon:Clock3},{name:'Selector issues',icon:Search},{name:'Assertion errors',icon:AlertCircle},{name:'API & network',icon:Activity},{name:'Null references',icon:CodeIcon},{name:'Auth & permissions',icon:ShieldCheck},{name:'Environment setup',icon:HardDrive},{name:'Flaky tests',icon:Zap}].map((item, i) => {const Icon = item.icon; return <div className="pattern-row" key={item.name}><Icon size={14}/><span>{item.name}</span><CheckCircle2 size={13} className="pattern-check"/></div>;})}</div></section>
        <section className="panel history-panel"><div className="side-card-title"><div className="side-title-icon"><Clock3 size={16}/></div><h3>Recent analyses</h3><span className="history-total">{history.length}</span></div><div className="history-filter"><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Critical</option><option>High</option><option>Medium</option></select><ChevronDown size={13}/></div>{visibleHistory.length ? <div className="history-list">{visibleHistory.slice(0, 5).map(item => <button key={item.id} className="history-row" onClick={() => onOpenHistory(item)}><div className="history-row-icon"><FileText size={14}/></div><div><strong>{item.title}</strong><span>{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {item.findings.length} findings</span></div><ChevronRight size={14}/></button>)}</div> : <p className="no-history">No analyses match this filter.</p>}</section>
      </aside>
    </div>
  </>;
}

function CasesPage({ cases, filter, setFilter, query, setQuery, onAdd, onEdit, onDelete, onStatus, onExport }) {
  const filtered = useMemo(() => cases.filter(c => (filter === 'All' || c.status === filter) && `${c.id} ${c.title} ${c.suite} ${c.owner}`.toLowerCase().includes(query.toLowerCase())), [cases, filter, query]);
  return <><PageHeading eyebrow="TEST MANAGEMENT" title="Test cases" subtitle="Organize, track, and maintain your quality checks in one place." action actionLabel="Create test case" onAction={onAdd}/>
    <div className="case-summary-row"><div><strong>{cases.length}</strong><span>Total cases</span></div><div><strong className="text-green">{cases.filter(c => c.status === 'Passed').length}</strong><span>Passed</span></div><div><strong className="text-red">{cases.filter(c => c.status === 'Failed').length}</strong><span>Failed</span></div><div><strong className="text-orange">{cases.filter(c => c.status === 'Flaky').length}</strong><span>Flaky</span></div><div className="case-summary-action"><button className="btn btn-secondary" onClick={onExport}><Download size={14}/> Export CSV</button></div></div>
    <section className="panel cases-panel"><div className="table-toolbar"><div className="filter-tabs">{['All','Passed','Failed','Flaky','Blocked'].map(s => <button className={filter === s ? 'active' : ''} onClick={() => setFilter(s)} key={s}>{s}<span>{s === 'All' ? cases.length : cases.filter(c => c.status === s).length}</span></button>)}</div><div className="table-actions"><div className="search-input"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search test cases..."/><kbd>⌘ K</kbd></div><button className="icon-btn bordered" onClick={() => { setQuery(''); setFilter('All'); }} title="Reset filters"><Filter size={15}/></button></div></div>
      <div className="table-wrap"><table className="data-table"><thead><tr><th>TEST CASE</th><th>SUITE</th><th>PRIORITY</th><th>STATUS</th><th>DURATION</th><th>LAST UPDATED</th><th></th></tr></thead><tbody>{filtered.map(item => <tr key={item.id}><td><div className="test-cell"><strong>{item.title}</strong><span>{item.id} · {item.owner}</span></div></td><td><span className="suite-tag">{item.suite}</span></td><td><PriorityPill value={item.priority}/></td><td><button className="status-select-button" onClick={() => onStatus(item.id, nextStatus(item.status))} title="Click to cycle status"><StatusPill status={item.status}/><ChevronDown size={12}/></button></td><td className="mono-cell">{item.duration}</td><td className="date-cell">{item.updated}</td><td><div className="row-menu"><button className="icon-btn tiny" onClick={() => onEdit(item)} title="Edit"><FileCode2 size={14}/></button><button className="icon-btn tiny danger-hover" onClick={() => onDelete(item.id)} title="Delete"><Trash2 size={14}/></button></div></td></tr>)}</tbody></table>{filtered.length === 0 && <EmptyState icon={Search} title="No test cases found" description="Try another search or change your status filter."/>}</div>
      <div className="table-footer"><span>Showing <strong>{filtered.length}</strong> of <strong>{cases.length}</strong> test cases</span><div><button className="pagination-btn" disabled><ChevronLeft size={15}/></button><button className="pagination-current">1</button><button className="pagination-btn" disabled><ChevronRight size={15}/></button></div></div>
    </section><p className="helper-line"><Info size={13}/> Tip: Click a test's status to cycle through Passed, Failed, Flaky, and Blocked.</p>
  </>;
}
function nextStatus(current) { const statuses = ['Passed','Failed','Flaky','Blocked']; return statuses[(statuses.indexOf(current) + 1) % statuses.length]; }

function RunsPage({ runs, filter, setFilter, onNew, onOpen, onExport }) {
  const visible = runs.filter(run => filter === 'All' || (filter === 'Failed' ? run.failed > 0 : run.failed === 0));
  return <><PageHeading eyebrow="EXECUTION HISTORY" title="Test runs" subtitle="Review execution history, compare outcomes, and investigate failures." action actionLabel="Run tests" onAction={onNew}/>
    <div className="run-kpis"><div className="run-kpi"><span className="run-kpi-icon purple-bg"><Activity size={16}/></span><div><strong>{runs.length}</strong><span>Total runs</span></div></div><div className="run-kpi"><span className="run-kpi-icon green-bg"><CheckCircle2 size={16}/></span><div><strong>{runs.reduce((sum, r) => sum + r.passed, 0)}</strong><span>Tests passed</span></div></div><div className="run-kpi"><span className="run-kpi-icon red-bg"><AlertCircle size={16}/></span><div><strong>{runs.reduce((sum, r) => sum + r.failed, 0)}</strong><span>Tests failed</span></div></div><div className="run-kpi"><span className="run-kpi-icon orange-bg"><Clock3 size={16}/></span><div><strong>{runs.length ? runs[0].duration : '—'}</strong><span>Latest duration</span></div></div></div>
    <section className="panel runs-panel"><div className="panel-header"><div><h2>Execution history</h2><p>A record of your recent test executions</p></div><div className="run-head-actions"><select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Failed</option><option>Passed</option></select><button className="btn btn-secondary" onClick={onExport}><Download size={14}/> Export</button></div></div>
      <div className="table-wrap"><table className="data-table runs-table"><thead><tr><th>RUN ID</th><th>TEST SUITE</th><th>DATE & TIME</th><th>RESULTS</th><th>DURATION</th><th>STATUS</th><th></th></tr></thead><tbody>{visible.map(run => <tr key={run.id} onClick={() => onOpen(run)} className="clickable-row"><td><strong className="mono-cell run-id">{run.id}</strong></td><td><div className="suite-cell"><span className="run-table-icon"><FlaskConical size={14}/></span><strong>{run.suite}</strong></div></td><td className="date-cell">{run.date}</td><td><div className="result-cell"><div className="result-progress"><span style={{ width: `${run.total ? run.passed / run.total * 100 : 0}%` }}/></div><strong>{run.passed}/{run.total}</strong><span className="result-fail">{run.failed ? `${run.failed} failed` : 'All passed'}</span></div></td><td className="mono-cell">{run.duration}</td><td><StatusPill status={run.failed ? 'Completed' : 'Passed'}/></td><td><ChevronRight size={16} className="row-arrow"/></td></tr>)}</tbody></table>{visible.length === 0 && <EmptyState icon={FlaskConical} title="No runs found" description="Start a new test run to populate this page."/>}</div><div className="table-footer"><span>Showing <strong>{visible.length}</strong> executions</span><span className="small-muted">Latest run first</span></div>
    </section>
  </>;
}

function ReportsPage({ cases, runs, analyses, range, setRange, onNavigate, onExport }) {
  const total = runs.reduce((sum, r) => sum + r.total, 0);
  const passed = runs.reduce((sum, r) => sum + r.passed, 0);
  const failed = runs.reduce((sum, r) => sum + r.failed, 0);
  const overall = total ? Math.round(passed / total * 100) : 0;
  const distribution = [
    { label: 'Passed', value: cases.filter(c => c.status === 'Passed').length, color: 'passed' },
    { label: 'Failed', value: cases.filter(c => c.status === 'Failed').length, color: 'failed' },
    { label: 'Flaky', value: cases.filter(c => c.status === 'Flaky').length, color: 'flaky' },
    { label: 'Blocked', value: cases.filter(c => c.status === 'Blocked').length, color: 'blocked' },
  ];
  const trendSets = {
    '7 days': [
      { day: 'Mon', pass: 34, fail: 5 }, { day: 'Tue', pass: 48, fail: 4 }, { day: 'Wed', pass: 41, fail: 8 },
      { day: 'Thu', pass: 57, fail: 5 }, { day: 'Fri', pass: 52, fail: 3 }, { day: 'Sat', pass: 69, fail: 4 }, { day: 'Sun', pass: 61, fail: 6 },
    ],
    '30 days': [
      { day: 'W1', pass: 39, fail: 8 }, { day: 'W2', pass: 53, fail: 6 }, { day: 'W3', pass: 61, fail: 7 }, { day: 'W4', pass: 70, fail: 4 },
    ],
    '90 days': [
      { day: 'M1', pass: 42, fail: 11 }, { day: 'M2', pass: 57, fail: 8 }, { day: 'M3', pass: 69, fail: 6 },
    ]
  };
  const trendData = trendSets[range] || trendSets['7 days'];
  return <><PageHeading eyebrow="QUALITY INSIGHTS" title="Reports & analytics" subtitle="A clear view of test health, execution trends, and your team's quality signals." action actionLabel="Export report" actionIcon={Download} onAction={onExport}/>
    <div className="report-toolbar"><div className="report-updated"><span className="live-dot"/> Saved workspace totals · trend chart uses illustrative sample data</div><div className="range-control"><span>Period</span><select value={range} onChange={e => setRange(e.target.value)}><option>7 days</option><option>30 days</option><option>90 days</option></select></div></div>
    <div className="report-metrics"><MetricCard label="Overall pass rate" value={`${overall}%`} detail={`${passed} passed of ${total} executions`} icon={ShieldCheck} trend="3.8%" tone="green"/><MetricCard label="Total executions" value={total} detail={`${runs.length} recorded test runs`} icon={Activity} trend="10.2%" tone="purple"/><MetricCard label="Failed executions" value={failed} detail="Across recorded runs" icon={AlertCircle} tone="red"/><MetricCard label="AI investigations" value={analyses.length} detail="Failure logs analyzed" icon={WandSparkles} tone="orange"/></div>
    <div className="overview-grid report-charts"><section className="panel chart-panel"><div className="panel-header"><div><h2>Execution trend</h2><p>Passed vs failed test executions</p></div><div className="chart-legend"><span><i className="legend-passed"/>Passed</span><span><i className="legend-failed"/>Failed</span></div></div><div className="bar-chart report-bar-chart"><div className="y-labels"><span>80</span><span>60</span><span>40</span><span>20</span><span>0</span></div><div className="bar-area"><div className="chart-gridlines"><i/><i/><i/><i/><i/></div><div className="bars">{trendData.map((item, i) => <div className="bar-column" key={item.day}><div className="bar-stack report-stack" style={{ height: `${(item.pass + item.fail) / 80 * 100}%` }}><span className="bar-pass" style={{ height: `${item.pass / (item.pass + item.fail) * 100}%` }}/><span className="bar-fail" style={{ height: `${item.fail / (item.pass + item.fail) * 100}%` }}/></div><small>{item.day}</small></div>)}</div></div></div></section>
      <section className="panel distribution-panel"><div className="panel-header"><div><h2>Test case status</h2><p>Current distribution by status</p></div></div><div className="distribution-list">{distribution.map(item => <div className="distribution-item" key={item.label}><div className="distribution-head"><span><i className={`dist-dot ${item.color}`}/>{item.label}</span><strong>{item.value}</strong></div><div className="distribution-track"><span className={`dist-fill ${item.color}`} style={{ width: `${cases.length ? item.value / cases.length * 100 : 0}%` }}/></div></div>)}</div><div className="distribution-total"><span>Total test cases</span><strong>{cases.length}</strong></div></section></div>
    <section className="panel report-table-panel"><SectionTitle title="Recent test run summary" subtitle="A quick breakdown of your latest executions" action="View test runs" onAction={() => onNavigate('runs')}/><div className="table-wrap"><table className="data-table"><thead><tr><th>RUN</th><th>SUITE</th><th>DATE</th><th>PASSED</th><th>FAILED</th><th>SKIPPED</th><th>DURATION</th></tr></thead><tbody>{runs.slice(0, 6).map(run => <tr key={run.id}><td className="mono-cell">{run.id}</td><td><strong>{run.suite}</strong></td><td className="date-cell">{run.date}</td><td className="text-green">{run.passed}</td><td className="text-red">{run.failed}</td><td>{run.skipped}</td><td className="mono-cell">{run.duration}</td></tr>)}</tbody></table></div></section>
  </>;
}

function SettingsPage({ data, updateData, notify, onExport, onImport, onReset }) {
  const importRef = useRef(null);
  const [displayName, setDisplayName] = useState(data.userName);
  const [confirmReset, setConfirmReset] = useState(false);
  const [preferences, setPreferences] = useState(() => {
    try { return JSON.parse(localStorage.getItem('smartqa-prefs') || '{"completion":true,"failure":true,"weekly":false,"compact":false}'); }
    catch { return { completion: true, failure: true, weekly: false, compact: false }; }
  });
  const togglePref = (key) => {
    const next = { ...preferences, [key]: !preferences[key] };
    setPreferences(next); localStorage.setItem('smartqa-prefs', JSON.stringify(next)); notify('Preference updated');
  };
  const handleImport = (event) => {
    const file = event.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.cases) || !Array.isArray(parsed.runs)) throw new Error('Invalid backup format');
        onImport({ ...data, ...parsed, analyses: Array.isArray(parsed.analyses) ? parsed.analyses : [], theme: parsed.theme === 'light' ? 'light' : 'dark', userName: typeof parsed.userName === 'string' ? parsed.userName : data.userName });
      } catch (e) { notify(`Import failed: ${e.message}`); }
    };
    reader.onerror = () => notify('Unable to read backup file');
    reader.readAsText(file); event.target.value = '';
  };
  return <><PageHeading eyebrow="PREFERENCES" title="Settings" subtitle="Manage your workspace preferences and local project data." />
    <div className="settings-layout"><div className="settings-main">
      <section className="panel settings-section"><div className="settings-section-head"><div className="settings-icon"><Settings size={17}/></div><div><h2>Workspace profile</h2><p>Personal details used in this local demo workspace.</p></div></div><div className="settings-form"><label>Display name<input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Your name"/></label><label>Email address<input value="prasangsingh0041@gmail.com" disabled/></label><label>Workspace name<input value="Acme workspace" disabled/></label><div className="settings-actions"><button className="btn btn-primary" onClick={() => { updateData({ userName: displayName.trim() || 'SmartQA user' }); notify('Profile saved'); }}>Save changes</button></div></div></section>
      <section className="panel settings-section"><div className="settings-section-head"><div className="settings-icon"><Bell size={17}/></div><div><h2>Notifications</h2><p>Choose which workspace updates you want to see.</p></div></div><div className="toggle-list"><ToggleRow title="Test run completed" description="Get notified when a test run finishes." checked={preferences.completion} onChange={() => togglePref('completion')}/><ToggleRow title="Failure alerts" description="Show alerts when tests fail or become flaky." checked={preferences.failure} onChange={() => togglePref('failure')}/><ToggleRow title="Weekly quality summary" description="A weekly overview of test health and trends." checked={preferences.weekly} onChange={() => togglePref('weekly')}/></div></section>
      <section className="panel settings-section"><div className="settings-section-head"><div className="settings-icon"><PaletteIcon/></div><div><h2>Appearance</h2><p>Customize how SmartQA looks on this device.</p></div></div><div className="appearance-options"><button className={`appearance-choice ${data.theme === 'dark' ? 'selected' : ''}`} onClick={() => updateData({ theme: 'dark' })}><div className="appearance-preview preview-dark"><span/><span/><span/></div><strong>Dark</strong>{data.theme === 'dark' && <CheckCircle2 size={15}/>}</button><button className={`appearance-choice ${data.theme === 'light' ? 'selected' : ''}`} onClick={() => updateData({ theme: 'light' })}><div className="appearance-preview preview-light"><span/><span/><span/></div><strong>Light</strong>{data.theme === 'light' && <CheckCircle2 size={15}/>}</button></div></section>
    </div><aside className="settings-aside"><section className="panel settings-section"><div className="settings-section-head"><div className="settings-icon"><HardDrive size={17}/></div><div><h2>Workspace data</h2><p>Your project data lives in this browser.</p></div></div><div className="data-info-list"><div><span>Test cases</span><strong>{data.cases.length}</strong></div><div><span>Test runs</span><strong>{data.runs.length}</strong></div><div><span>AI analyses</span><strong>{data.analyses.length}</strong></div></div><button className="btn btn-secondary full-btn" onClick={onExport}><Download size={14}/> Export workspace backup</button><button className="btn btn-secondary full-btn" onClick={() => importRef.current?.click()}><Upload size={14}/> Import workspace backup</button><input ref={importRef} type="file" accept="application/json,.json" onChange={handleImport} hidden/><p className="fine-print">Export includes test cases, runs, analysis history, and preferences. Do not share backups containing sensitive log data.</p></section>
      <section className="panel settings-section danger-zone"><div className="settings-section-head"><div className="settings-icon danger-icon"><Trash2 size={17}/></div><div><h2>Reset demo data</h2><p>Restore the original sample workspace.</p></div></div>{confirmReset ? <div className="confirm-reset"><p>This replaces your current test cases and runs with the starter demo data and clears saved analyses.</p><div><button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>Cancel</button><button className="btn btn-danger" onClick={() => { onReset(); setConfirmReset(false); }}>Confirm reset</button></div></div> : <button className="btn btn-danger-outline full-btn" onClick={() => setConfirmReset(true)}>Reset workspace data</button>}</section></aside></div>
  </>;
}
function PaletteIcon() { return <Sun size={17}/>; }
function ToggleRow({ title, description, checked, onChange }) { return <div className="toggle-row"><div><strong>{title}</strong><span>{description}</span></div><button className={`toggle-switch ${checked ? 'on' : ''}`} onClick={onChange} role="switch" aria-checked={checked}><i/></button></div>; }

function ModalShell({ title, subtitle, onClose, children, width = '560px' }) {
  useEffect(() => { const onKey = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><div className="modal-card" style={{ maxWidth: width }}><div className="modal-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-btn" onClick={onClose} aria-label="Close modal"><X size={18}/></button></div>{children}</div></div>;
}
function RunModal({ onClose, onRun, count }) {
  const [suite, setSuite] = useState('all');
  const [browser, setBrowser] = useState('chromium');
  const [environment, setEnvironment] = useState('staging');
  const [runName, setRunName] = useState('');
  return <ModalShell title="Start a test run" subtitle="Configure a local demo execution." onClose={onClose}><div className="modal-body"><label className="form-label">Run name <input value={runName} onChange={e => setRunName(e.target.value)} placeholder="e.g. Release candidate smoke test"/></label><label className="form-label">Test suite<select value={suite} onChange={e => setSuite(e.target.value)}><option value="all">All test cases ({count})</option><option value="smoke">Smoke tests</option><option value="regression">Regression suite</option><option value="checkout">Checkout suite</option></select></label><div className="form-two-col"><label className="form-label">Browser<select value={browser} onChange={e => setBrowser(e.target.value)}><option value="chromium">Chromium</option><option value="firefox">Firefox</option><option value="webkit">WebKit</option></select></label><label className="form-label">Environment<select value={environment} onChange={e => setEnvironment(e.target.value)}><option value="staging">Staging</option><option value="development">Development</option><option value="production">Production (read-only)</option></select></label></div><div className="run-config-note"><Info size={15}/><span>This frontend simulates a run and records sample results. Connect a test runner API to execute real automated tests.</span></div><div className="modal-actions"><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={() => onRun({ suite, browser, environment, runName })}><FlaskConical size={15}/> Start demo run</button></div></div></ModalShell>;
}
function CaseModal({ item, onClose, onSave }) {
  const [form, setForm] = useState(item ? { title: item.title, suite: item.suite, priority: item.priority, status: item.status, owner: item.owner } : { title: '', suite: 'Authentication', priority: 'Medium', status: 'Not run', owner: 'Prasang Singh' });
  const set = (key, value) => setForm(current => ({ ...current, [key]: value }));
  return <ModalShell title={item ? 'Edit test case' : 'Create test case'} subtitle={item ? `Update ${item.id}` : 'Add a new check to your test suite.'} onClose={onClose}><div className="modal-body"><label className="form-label">Test case title<input autoFocus value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. User can reset password"/></label><div className="form-two-col"><label className="form-label">Test suite<select value={form.suite} onChange={e => set('suite', e.target.value)}>{['Authentication','Checkout','Search','Profile','Notifications','API','Dashboard'].map(s => <option key={s}>{s}</option>)}</select></label><label className="form-label">Priority<select value={form.priority} onChange={e => set('priority', e.target.value)}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label></div><div className="form-two-col"><label className="form-label">Status<select value={form.status} onChange={e => set('status', e.target.value)}><option>Not run</option><option>Passed</option><option>Failed</option><option>Flaky</option><option>Blocked</option></select></label><label className="form-label">Owner<input value={form.owner} onChange={e => set('owner', e.target.value)} placeholder="Owner name"/></label></div><div className="modal-actions"><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={() => onSave(form)}><Check size={15}/>{item ? 'Save changes' : 'Create test case'}</button></div></div></ModalShell>;
}
function RunDetailModal({ run, onClose, onAnalyze }) {
  const [detailTab, setDetailTab] = useState('summary');
  return <ModalShell title={run.id} subtitle={`${run.suite} · ${run.date}`} onClose={onClose} width="620px"><div className="modal-body"><div className="run-detail-banner"><div><span>EXECUTION STATUS</span><h3>{run.failed ? 'Completed with failures' : 'All tests passed'}</h3></div><StatusPill status={run.failed ? 'Completed' : 'Passed'}/></div><div className="run-detail-stats"><div><strong>{run.total}</strong><span>Total tests</span></div><div><strong className="text-green">{run.passed}</strong><span>Passed</span></div><div><strong className="text-red">{run.failed}</strong><span>Failed</span></div><div><strong>{run.skipped}</strong><span>Skipped</span></div></div><div className="run-detail-tabs"><button className={detailTab === 'summary' ? 'active' : ''} onClick={() => setDetailTab('summary')}>Summary</button><button className={detailTab === 'config' ? 'active' : ''} onClick={() => setDetailTab('config')}>Run configuration</button></div>{detailTab === 'summary' ? <div className="run-detail-summary"><div className="detail-row"><span>Pass rate</span><strong>{run.total ? Math.round(run.passed / run.total * 100) : 0}%</strong></div><div className="detail-progress"><span style={{ width: `${run.total ? run.passed / run.total * 100 : 0}%` }}/></div><div className="detail-row"><span>Duration</span><strong>{run.duration}</strong></div><div className="detail-row"><span>Run ID</span><strong className="mono-cell">{run.id}</strong></div>{run.failed > 0 && <div className="failed-run-hint"><AlertTriangle size={15}/><div><strong>{run.failed} test(s) need investigation</strong><p>Use the failure analyzer to inspect error logs and find likely fixes.</p></div></div>}</div> : <div className="run-detail-summary"><div className="detail-row"><span>Suite</span><strong>{run.suite}</strong></div><div className="detail-row"><span>Execution mode</span><strong>Demo simulation</strong></div><div className="detail-row"><span>Environment</span><strong>{run.environment || 'Staging'}</strong></div><div className="detail-row"><span>Browser</span><strong>{run.browser || 'Chromium'}</strong></div></div>}<div className="modal-actions"><button className="btn btn-ghost" onClick={onClose}>Close</button>{run.failed > 0 && <button className="btn btn-primary" onClick={onAnalyze}><WandSparkles size={15}/> Analyze a failure</button>}</div></div></ModalShell>;
}
function HelpModal({ onClose }) {
  return <ModalShell title="SmartQA help center" subtitle="Quick tips for using this frontend demo." onClose={onClose}><div className="modal-body help-content"><div className="help-tip"><div><WandSparkles size={17}/></div><section><strong>Analyze a failure</strong><p>Open Failure analyzer, paste a test log, or load a sample. SmartQA matches patterns and provides suggested fixes.</p></section></div><div className="help-tip"><div><ListChecks size={17}/></div><section><strong>Manage test cases</strong><p>Create, edit, search, filter, and change test status. Updates are stored in this browser.</p></section></div><div className="help-tip"><div><BarChart3 size={17}/></div><section><strong>Review reports</strong><p>Use Reports to see status distribution and execution trends, then export a JSON snapshot.</p></section></div><div className="help-tip"><div><HardDrive size={17}/></div><section><strong>Keep your data</strong><p>Workspace data is saved to localStorage. Use Settings to export or import a JSON backup.</p></section></div><div className="help-callout"><Info size={15}/> Test runs are simulated in this frontend. Real browser automation requires integration with Playwright, Selenium, Cypress, or another test runner through a backend.</div><div className="modal-actions"><button className="btn btn-primary" onClick={onClose}>Got it</button></div></div></ModalShell>;
}

export default App;
