import { useEffect, useState } from 'react'

const architectureLayers = [
  { name: 'Sources', purpose: 'Capture structured and semi-structured inputs while retaining their origin.', examples: ['SQL databases', 'REST APIs', 'CSV / JSON', 'Cloud storage'], match: ['postgresql', 'mysql', 'oracle', 'rest api', 'json', 'csv', 's3', 'adls'] },
  { name: 'Ingestion', purpose: 'Schedule or stream source data into the platform with repeatable load patterns.', examples: ['Batch loads', 'Incremental loads', 'Event-driven ingestion'], match: ['data factory', 'glue', 'event hub', 'airflow', 'incremental', 'ingestion'] },
  { name: 'Bronze', purpose: 'Land source-aligned raw data and retain context for replay and traceability.', examples: ['Raw data', 'Source metadata', 'Historical loads'], match: ['bronze', 'raw', 's3', 'adls', 'historical'] },
  { name: 'Silver', purpose: 'Apply validation, standardization, cleansing, and deduplication.', examples: ['Data quality', 'Schema checks', 'Deduplication'], match: ['silver', 'validation', 'cleansing', 'deduplication', 'data quality', 'pyspark'] },
  { name: 'Gold', purpose: 'Shape curated data for analytical and business use cases.', examples: ['Fact and dimension models', 'Aggregations', 'Curated datasets'], match: ['gold', 'star schema', 'warehouse', 'synapse', 'snowflake'] },
  { name: 'Analytics', purpose: 'Make curated outputs available for reporting and downstream applications.', examples: ['Power BI', 'Reporting', 'ML / AI applications'], match: ['power bi', 'reporting', 'analytics', 'ai search', 'openai'] },
]

const qualityChecks = ['Null validation', 'Duplicate validation', 'Primary key validation', 'Schema validation', 'Referential integrity', 'Reconciliation']

const demoMetrics = [
  { label: 'Records processed', value: '12,480', percent: 100 },
  { label: 'Successful records', value: '12,301', percent: 98.6 },
  { label: 'Rejected records', value: '142', percent: 1.1 },
  { label: 'Duplicate records', value: '37', percent: 0.3 },
]

const sqlQueries = [
  { label: 'Portfolio projects', query: 'SELECT name, date, tags FROM projects;', headers: ['Project', 'Date', 'Areas'], rows: data => data.projects.map(project => [project.name, project.date, project.tags.join(', ')]) },
  { label: 'Experience timeline', query: 'SELECT company, title, period FROM experience;', headers: ['Company', 'Role', 'Period'], rows: data => data.experience.map(item => [item.company, item.title, item.period]) },
  { label: 'Skill groups', query: 'SELECT group, skill FROM skills;', headers: ['Group', 'Skill'], rows: data => Object.entries(data.skills).flatMap(([group, skills]) => skills.map(skill => [group, skill])).slice(0, 12) },
]

export function ArchitectureExplorer({ data }) {
  const [selected, setSelected] = useState(0)
  const [mode, setMode] = useState('Batch')
  const layer = architectureLayers[selected]
  const skills = Object.values(data.skills).flat().filter(skill => layer.match.some(term => skill.toLowerCase().includes(term)))
  const sampleByLayer = [
    '{ "source": "demo", "record": "raw", "metadata": "preserved" }',
    '{ "source": "demo", "record": "queued", "load_mode": "batch" }',
    '{ "source": "demo", "record": "raw", "schema": "original" }',
    '{ "source": "demo", "record": "validated", "duplicate": false }',
    '{ "source": "demo", "record": "curated", "model": "analytics" }',
    '{ "source": "demo", "record": "ready", "consumer": "dashboard" }',
  ]
  const sampleRecord = sampleByLayer[selected].replace('"batch"', mode === 'Batch' ? '"batch"' : '"streaming"')

  return (
    <section id="architecture" className="reveal">
      <div className="section-heading">
        <div><p className="eyebrow">Explore a reference design</p><h2>Data platform, layer by layer.</h2></div>
        <span className="section-index">01 — ARCHITECTURE</span>
      </div>
      <p className="section-intro">An interactive reference architecture, not a claim that every layer is used in every project.</p>
      <div className="architecture-toolbar">
        <div className="mode-switch" role="group" aria-label="Processing pattern">
          {['Batch', 'Real-time'].map(value => <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>{value}</button>)}
        </div>
        <span className="demo-label">REFERENCE MODEL</span>
      </div>
      <div className="architecture-flow">
        {architectureLayers.map((item, index) => (
          <div className="architecture-flow-step" key={item.name}>
            <button type="button" className={`architecture-node ${selected === index ? 'selected' : ''}`} aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <span>0{index + 1}</span><strong>{item.name}</strong>
            </button>
            {index < architectureLayers.length - 1 && <span className="architecture-link"><i /></span>}
          </div>
        ))}
      </div>
      <div className="architecture-detail">
        <div><span className="detail-label">LAYER 0{selected + 1} · {mode.toUpperCase()}</span><h3>{layer.name}</h3><p>{layer.purpose}</p><ul>{layer.examples.map(item => <li key={item}>{item}</li>)}</ul></div>
        <div><span className="detail-label">MATCHING SKILLS IN THE PORTFOLIO</span>{skills.length ? <div className="demo-tags">{skills.slice(0, 9).map(skill => <span key={skill}>{skill}</span>)}</div> : <p className="muted">No matching skill listed in the portfolio data.</p>}
          <span className="detail-label sample-label">SYNTHETIC SAMPLE RECORD · DISPLAY ONLY</span><pre className="record-sample">{sampleRecord}</pre>
        </div>
      </div>
    </section>
  )
}

export function DataQualityCenter() {
  const [running, setRunning] = useState(false)
  const [runNumber, setRunNumber] = useState(0)
  const runDemo = () => {
    if (running) return
    setRunning(true)
    setRunNumber(value => value + 1)
    window.setTimeout(() => setRunning(false), 1700)
  }

  return (
    <section id="quality" className="reveal">
      <div className="section-heading">
        <div><p className="eyebrow">Observability, made visible</p><h2>Data quality &amp; monitoring.</h2></div>
        <span className="section-index">03 — MONITORING</span>
      </div>
      <div className="demo-banner"><span className="demo-label">DEMO DATA</span> Illustrative sample metrics only — not live pipeline telemetry or personal achievements.</div>
      <div className="monitor-toolbar"><div><span className={`monitor-status ${running ? 'is-running' : ''}`} />{running ? 'Demo run in progress' : 'Demo pipeline ready'}<small> · {runNumber ? `Run ${runNumber}` : 'No live system connected'}</small></div><button className="btn" type="button" onClick={runDemo} disabled={running}>{running ? 'Running…' : 'Run demo pipeline'}</button></div>
      <div className="metric-grid">{demoMetrics.map(metric => <article className="metric-card" key={metric.label}><span>{metric.label}</span><strong>{metric.value}</strong><div className="metric-track"><i style={{ width: `${metric.percent}%` }} /></div><small>Sample value · demo</small></article>)}</div>
      <div className="quality-panel"><div><span className="detail-label">SAMPLE QUALITY CHECKS</span><p>Checks represent common validation steps; green indicators do not represent a production run.</p></div><ul>{qualityChecks.map((check, index) => <li key={check}><span className={`check-mark ${running && index === runNumber % qualityChecks.length ? 'checking' : ''}`}>{running && index === runNumber % qualityChecks.length ? '…' : '✓'}</span>{check}<small>DEMO</small></li>)}</ul></div>
      <p className="execution-note"><span className="detail-label">EXECUTION DURATION</span><strong>{running ? 'Executing simulated steps…' : 'Sample duration: 00:00:08'}</strong><small>Display-only sample; no jobs are executed.</small></p>
    </section>
  )
}

export function DataUniverse({ data }) {
  const nodes = [
    { label: 'Python', type: 'Programming', x: 8, y: 29 },
    { label: 'APIs', type: 'Sources', x: 24, y: 14 },
    { label: 'AWS', type: 'Cloud', x: 43, y: 23 },
    { label: 'PySpark', type: 'Transform', x: 60, y: 13 },
    { label: 'Fabric', type: 'Platform', x: 77, y: 30 },
    { label: 'SQL', type: 'Modeling', x: 39, y: 57 },
    { label: 'Airflow', type: 'Orchestration', x: 67, y: 60 },
    { label: 'AI / RAG', type: 'Exploration', x: 89, y: 68 },
    { label: 'Power BI', type: 'Analytics', x: 17, y: 76 },
  ]
  const skills = Object.values(data.skills).flat().map(skill => skill.toLowerCase())
  const skillGroups = Object.keys(data.skills).map(group => group.toLowerCase())
  const isListed = label => {
    const normalized = label.toLowerCase()
    if (normalized === 'aws') return skillGroups.some(group => group === 'aws')
    if (normalized === 'fabric') return skillGroups.some(group => group.includes('fabric'))
    if (normalized === 'apis') return skills.some(skill => skill.includes('rest api'))
    if (normalized === 'ai / rag') return skills.some(skill => /rag|azure openai|ai search/i.test(skill))
    return skills.includes(normalized)
  }
  const links = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 7], [5, 8], [4, 6], [3, 5]]
  return (
    <section id="data-universe" className="reveal">
      <div className="section-heading"><div><p className="eyebrow">Connected systems, shared context</p><h2>Data universe.</h2></div><span className="section-index">02 — SKILL MAP</span></div>
      <p className="section-intro">A visual map of technologies already listed in the portfolio. Connections are illustrative, not a project deployment diagram.</p>
      <div className="universe-board">
        <svg viewBox="0 0 100 90" preserveAspectRatio="none" aria-hidden="true">{links.map(([from, to]) => <line key={`${from}-${to}`} x1={nodes[from].x} y1={nodes[from].y} x2={nodes[to].x} y2={nodes[to].y} />)}</svg>
        {nodes.map(node => <div key={node.label} className={`universe-node ${isListed(node.label) ? 'verified' : ''}`} style={{ left: `${node.x}%`, top: `${node.y}%` }}><strong>{node.label}</strong><small>{node.type}{isListed(node.label) ? ' · in portfolio' : ' · concept'}</small></div>)}
      </div>
    </section>
  )
}

export function PipelineBuilder() {
  const [steps, setSteps] = useState(['Source data', 'Validate & transform', 'Publish output'])
  const [newStep, setNewStep] = useState('Deduplicate')
  const [status, setStatus] = useState('Ready to simulate')
  const [running, setRunning] = useState(false)
  const addStep = () => {
    setSteps(current => [...current, newStep])
    setStatus('Pipeline edited — ready to simulate')
  }
  const run = () => {
    if (running) return
    setRunning(true)
    setStatus('Simulating the selected steps…')
    window.setTimeout(() => {
      setRunning(false)
      setStatus('Demo complete — no data was processed')
    }, 1300)
  }
  return (
    <section id="pipeline-builder" className="reveal">
      <div className="section-heading"><div><p className="eyebrow">Arrange a simple flow</p><h2>Pipeline builder demo.</h2></div><span className="section-index">08 — BUILD A FLOW</span></div>
      <div className="demo-banner"><span className="demo-label">SIMULATION</span> This browser-only builder models a sequence; it does not connect to a data platform.</div>
      <div className="builder-controls"><label htmlFor="builder-step">Add a transformation</label><select id="builder-step" value={newStep} onChange={event => setNewStep(event.target.value)}>{['Deduplicate', 'Validate schema', 'Standardize fields', 'Aggregate', 'Enrich records'].map(item => <option key={item}>{item}</option>)}</select><button type="button" className="filter-button" onClick={addStep}>Add step +</button><button type="button" className="btn" onClick={run} disabled={running}>{running ? 'Simulating…' : 'Run demo'}</button></div>
      <ol className="builder-flow">{steps.map((step, index) => <li key={`${step}-${index}`}><span>STEP 0{index + 1}</span><strong>{step}</strong>{index > 0 && index < steps.length - 1 && <button type="button" aria-label={`Remove ${step}`} onClick={() => { setSteps(current => current.filter((_, position) => position !== index)); setStatus('Pipeline edited — ready to simulate') }}>×</button>}</li>)}</ol>
      <p className="builder-status" aria-live="polite"><span className={running ? 'status-pulse' : ''} />{status}</p>
    </section>
  )
}

export function SqlQueryLab({ data }) {
  const [selected, setSelected] = useState(0)
  const query = sqlQueries[selected]
  const rows = query.rows(data)
  return (
    <section id="sql-lab" className="reveal">
      <div className="section-heading"><div><p className="eyebrow">Read-only examples</p><h2>SQL query lab.</h2></div><span className="section-index">09 — QUERY EXPLORER</span></div>
      <div className="demo-banner"><span className="demo-label">LOCAL DATA VIEW</span> Preset query labels show portfolio records; SQL text is illustrative and no SQL engine runs here.</div>
      <label className="sr-only" htmlFor="sql-query-choice">Choose a preset SQL example</label>
      <select className="sql-select" id="sql-query-choice" value={selected} onChange={event => setSelected(Number(event.target.value))}>{sqlQueries.map((item, index) => <option key={item.label} value={index}>{item.label}</option>)}</select>
      <pre className="sql-code"><code>{query.query}</code></pre>
      <div className="sql-table-wrap"><table><thead><tr>{query.headers.map(header => <th key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>
      <p className="sql-result-count">Showing {rows.length} portfolio-derived rows · read-only demo</p>
    </section>
  )
}

export function ProjectArchitectureDialog({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined
    const previousFocus = document.activeElement
    const closeButton = window.requestAnimationFrame(() => document.querySelector('.dialog-close')?.focus())
    const onKeyDown = event => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(closeButton)
      window.removeEventListener('keydown', onKeyDown)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [project, onClose])

  if (!project) return null
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <section className="architecture-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title">
        <button className="dialog-close" type="button" onClick={onClose} aria-label="Close project details">×</button>
        <span className="eyebrow">PROJECT OVERVIEW · {project.date}</span>
        <h2 id="project-dialog-title">{project.name}</h2>
        <span className="detail-label">BUSINESS CONTEXT</span>
        <p>{project.about}</p>
        <span className="detail-label">DOCUMENTED IMPLEMENTATION DETAILS</span>
        <ul>{project.points.map(point => <li key={point}>{point}</li>)}</ul>
        <span className="detail-label">LISTED TECHNOLOGIES</span>
        <div className="demo-tags">{project.tech.map(technology => <span key={technology}>{technology}</span>)}</div>
        <p className="dialog-note">This view restates the project information provided in the portfolio. No additional client outcomes or architecture details have been inferred.</p>
      </section>
    </div>
  )
}
