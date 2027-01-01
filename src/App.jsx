import { useEffect, useState } from 'react'
import DataMascot from './DataMascot.jsx'
import {
  ArchitectureExplorer,
  DataQualityCenter,
  DataUniverse,
  PipelineBuilder,
  ProjectArchitectureDialog,
  SqlQueryLab,
} from './PortfolioDemos.jsx'
import { answerFromPortfolio } from './portfolioKnowledge.js'

const terms = ['Spark', 'Airflow', 'Delta Lake', 'SQL', 'Fabric', 'AWS', 'PySpark', 'ETL / ELT', 'OneLake', 'Data quality']
const Tags = ({ items }) => <ul className="tags">{items.map(item => <li key={item}>{item}</li>)}</ul>

function YearsCounter({ value }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion || value <= 0) {
      setCount(value)
      return
    }

    let frame
    let start
    const animate = timestamp => {
      if (start === undefined) start = timestamp
      const progress = Math.min((timestamp - start) / 900, 1)
      setCount(Math.round(value * progress * 10) / 10)
      if (progress < 1) frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [value])

  return <>{count.toFixed(1)}</>
}

function projectMatchesFilter(project, filter) {
  if (filter === 'All') return true
  if (project.tags.includes(filter)) return true
  const projectText = `${project.name} ${project.about} ${project.points.join(' ')} ${project.tech.join(' ')}`.toLowerCase()
  const patterns = {
    'Microsoft Fabric': /\bfabric\b/i,
    'AI / RAG': /\b(?:ai|rag)\b|azure (?:openai|ai search)/i,
    PySpark: /\bpyspark\b/i,
    SQL: /\bsql\b|postgresql/i,
    Azure: /\bazure\b|\badf\b|\bsynapse\b|databricks|\badls\b/i,
    AWS: /\baws\b|\bs3\b|\bec2\b|\bsns\b/i,
  }
  return patterns[filter]?.test(projectText) ?? project.tech.some(technology => technology.toLowerCase().includes(filter.toLowerCase()))
}

function ChatAssistant({ data }) {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const suggestions = ['What are Harshit’s core skills?', 'Tell me about the healthcare pipeline', 'What is his experience with AWS?']

  const ask = prompt => {
    const cleanPrompt = prompt.trim()
    if (!cleanPrompt) return
    setMessages(previous => [...previous, { question: cleanPrompt, answer: answerFromPortfolio(cleanPrompt, data) }])
    setQuestion('')
  }

  return (
    <section id="ask" className="reveal">
      <div className="section-heading">
        <div><p className="eyebrow">A little context, on demand</p><h2>Ask about Harshit</h2></div>
        <span className="local-badge">Local · portfolio data only</span>
      </div>
      <p className="muted">No API key or external service. Answers are matched from the information on this page.</p>
      <div className="suggestions" aria-label="Suggested questions">
        {suggestions.map(item => <button className="suggestion" key={item} type="button" onClick={() => ask(item)}>{item}</button>)}
      </div>
      {messages.length > 0 && (
        <div className="chat-messages" aria-live="polite">
          {messages.map((message, index) => (
            <div className="chat-turn" key={`${message.question}-${index}`}>
              <p className="chat-question"><span>You</span>{message.question}</p>
              <p className="chat-answer"><span>Assistant</span>{message.answer}</p>
            </div>
          ))}
        </div>
      )}
      <form className="chat-form" onSubmit={event => { event.preventDefault(); ask(question) }}>
        <label className="sr-only" htmlFor="assistant-question">Ask about Harshit</label>
        <input id="assistant-question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask about skills, projects, or experience…" />
        <button className="btn" type="submit">Ask <span aria-hidden="true">↗</span></button>
      </form>
    </section>
  )
}

export default function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [job, setJob] = useState(0)
  const [dark, setDark] = useState(true)
  const [animationsPaused, setAnimationsPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [roleText, setRoleText] = useState('')
  const [scrollProgress, setScrollProgress] = useState(0)
  const [selectedSkillGroup, setSelectedSkillGroup] = useState('All')
  const [architectureProject, setArchitectureProject] = useState(null)
  const [mascotEnabled, setMascotEnabled] = useState(false)

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data.json`)
      .then(response => { if (!response.ok) throw new Error('Unable to load portfolio data'); return response.json() })
      .then(setData)
      .catch(() => setError(true))
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#101914' : '#f5f7f4')
  }, [dark])

  useEffect(() => {
    if (!data) return undefined
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (animationsPaused || reducedMotion) {
      setRoleText(data.role)
      return undefined
    }

    let index = 0
    let deleting = false
    let timeout
    const tick = () => {
      index += deleting ? -1 : 1
      setRoleText(data.role.slice(0, index))
      if (index >= data.role.length) {
        deleting = true
        timeout = window.setTimeout(tick, 1500)
      } else if (index <= 0) {
        deleting = false
        timeout = window.setTimeout(tick, 350)
      } else {
        timeout = window.setTimeout(tick, deleting ? 55 : 105)
      }
    }
    timeout = window.setTimeout(tick, 250)
    return () => window.clearTimeout(timeout)
  }, [data, animationsPaused])

  useEffect(() => {
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(scrollable > 0 ? window.scrollY / scrollable : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [data])

  useEffect(() => {
    if (!data || !('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12 })
    document.querySelectorAll('.reveal, .timeline').forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [data])

  if (error) return <p className="wrap load-state">Couldn’t load data.json. Check the file and reload.</p>
  if (!data) return <p className="wrap load-state">Loading portfolio…</p>

  const [year, month] = data.careerStart.split('-').map(Number)
  const now = new Date()
  const years = Math.floor(((now.getFullYear() - year) * 12 + now.getMonth() + 1 - month) / 12 * 10) / 10
  const filters = [...new Set(['All', 'Azure', 'AWS', 'Microsoft Fabric', 'PySpark', 'SQL', 'AI / RAG', ...data.projects.flatMap(project => project.tags)])]
  const projects = data.projects.filter(project => projectMatchesFilter(project, filter))
  const skills = Object.entries(data.skills)
    .filter(([group]) => selectedSkillGroup === 'All' || group === selectedSkillGroup)
    .map(([group, list]) => [group, list.filter(skill => skill.toLowerCase().includes(query.toLowerCase()))])
    .filter(([, list]) => list.length)
  const current = data.experience[job]
  return (
    <div className={animationsPaused ? 'app motion-paused' : 'app'}>
      <div className="scroll-progress" aria-hidden="true"><span style={{ transform: `scaleX(${scrollProgress})` }} /></div>
      <div className="ambient-terms" aria-hidden="true">
        {terms.map((term, index) => <span className={`ambient-term term-${index + 1}`} key={term}>{term}</span>)}
      </div>
      <nav className="wrap top-nav" aria-label="Main navigation">
        <a className="brand" href="#top"><span className="brand-mark">HB</span><span>{data.name}</span></a>
        <div className="nav-links">
          {[
            ['top', 'Home'], ['architecture', 'Architecture'], ['projects', 'Projects'],
            ['skills', 'Skills'], ['experience', 'Experience'], ['ask', 'Ask me'], ['contact', 'Contact'],
          ].map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </div>
        <div className="nav-actions">
          <button className="icon-button" type="button" onClick={() => setAnimationsPaused(value => !value)} aria-pressed={animationsPaused} aria-label={animationsPaused ? 'Resume animations' : 'Pause animations'} title={animationsPaused ? 'Resume animations' : 'Pause animations'}>{animationsPaused ? '▶' : 'Ⅱ'}</button>
          <button className="icon-button mascot-nav-toggle" type="button" onClick={() => setMascotEnabled(value => !value)} aria-pressed={mascotEnabled} aria-label={mascotEnabled ? 'Hide animated data companion' : 'Show animated data companion'} title={mascotEnabled ? 'Hide data companion' : 'Show data companion'}>✳</button>
          <button className="theme-button" type="button" onClick={() => setDark(value => !value)} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>{dark ? '☼' : '◐'}<span>{dark ? 'Light' : 'Dark'}</span></button>
        </div>
      </nav>

      <main className="wrap" id="top">
        <header className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="status-dot" /> {data.role.toUpperCase()} · {data.location.toUpperCase()}</p>
            <h1>Turning <span className="accent-text">complex data</span> into something people can trust.</h1>
            <p className="hero-role"><span className="role-label">Currently:</span> <span className="typed-role">{roleText || data.role}</span><span className="typing-cursor" aria-hidden="true">|</span></p>
            <p className="hero-focus">Cloud Data Platforms <span>·</span> AI &amp; Data Engineering</p>
            <p className="hero-summary">{data.summary}</p>
            <p className="hero-years"><span className="counter"><YearsCounter value={years} /></span> years building data solutions <span className="hero-location">· {data.location}</span></p>
            <div className="hero-actions">
              <a className="btn" href={`${import.meta.env.BASE_URL}resume.pdf`} download>Download resume <span aria-hidden="true">↓</span></a>
              <a className="text-link" href={`mailto:${data.email}`}>Let’s talk <span aria-hidden="true">↗</span></a>
            </div>
            <div className="hero-socials"><a href={data.github} target="_blank" rel="noreferrer">GitHub ↗</a><a href={data.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></div>
          </div>
          <div className="hero-portrait">
            <div className="portrait-ring"><img src={`${import.meta.env.BASE_URL}${(data.profileImage || '/profile.svg').replace(/^\/+/, '')}`} alt={`${data.name} profile photo`} /></div>
            <div className="portrait-note"><span className="note-dot" /> DATA · SYSTEMS · INSIGHT</div>
            <span className="portrait-orbit orbit-one" /><span className="portrait-orbit orbit-two" />
          </div>
          <div className="hero-index"><span>01</span> / ENGINEERING WITH INTENT</div>
        </header>

        <ArchitectureExplorer data={data} />
        <DataUniverse data={data} />
        <DataQualityCenter />

        <section id="experience" className="reveal">
          <div className="section-heading">
            <div><p className="eyebrow">Building, learning, delivering</p><h2>Career timeline</h2></div>
            <span className="section-index">04 — EXPERIENCE</span>
          </div>
          <div className="timeline">
            {data.experience.map((item, index) => (
              <article className={`timeline-item ${job === index ? 'active' : ''}`} key={item.company}>
                <span className="timeline-marker" aria-hidden="true" />
                <button className="timeline-select" type="button" aria-pressed={job === index} onClick={() => setJob(index)}>
                  <span className="timeline-period">{item.period}</span><span className="timeline-company">{item.company}</span>
                  <span className="timeline-title">{item.title} <span>· {item.place}</span></span>
                </button>
                {job === index && <ul className="timeline-points">{item.points.map(point => <li key={point}>{point}</li>)}</ul>}
              </article>
            ))}
          </div>
        </section>

        <section id="projects" className="reveal">
          <div className="section-heading">
            <div><p className="eyebrow">Selected work</p><h2>Projects with a purpose.</h2></div>
            <span className="section-index">05 — PROJECTS</span>
          </div>
          <div className="filters" aria-label="Filter projects">{filters.map(item => <button className="filter-button" key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
          <div className="project-grid">
            {projects.map((project, index) => (
              <article className="project-card" key={project.name} style={{ '--card-index': index }}>
                <div className="project-topline"><span>PROJECT / 0{index + 1}</span><span>{project.date}</span></div>
                <h3>{project.name}</h3><p className="project-about">{project.about}</p>
                <ul className="project-points">{project.points.map(point => <li key={point}>{point}</li>)}</ul>
                <Tags items={project.tech} />
                <button className="architecture-link-button" type="button" onClick={() => setArchitectureProject(project)}>Explore Architecture <span aria-hidden="true">↗</span></button>
              </article>
            ))}
          </div>
        </section>

        <section id="skills" className="reveal">
          <div className="section-heading">
            <div><p className="eyebrow">Tools and techniques</p><h2>Skills, by toolkit.</h2></div>
            <span className="section-index">06 — SKILLS</span>
          </div>
          <label className="sr-only" htmlFor="skill-search">Search skills</label>
          <input id="skill-search" className="skill-search" placeholder="Search a skill, e.g. PySpark" value={query} onChange={event => setQuery(event.target.value)} />
          <div className="filters skill-filters" aria-label="Filter skill groups">
            {['All', ...Object.keys(data.skills)].map(group => <button className="filter-button" key={group} type="button" aria-pressed={selectedSkillGroup === group} onClick={() => setSelectedSkillGroup(group)}>{group}</button>)}
          </div>
          <div className="skill-groups">{skills.map(([group, list], index) => <div className="skill-group" key={group} style={{ '--skill-index': index }}><h3>{group}</h3><Tags items={list} /></div>)}</div>
          {!skills.length && <p className="muted">No matching skill. Try another word.</p>}
        </section>

        <ChatAssistant data={data} />
        <PipelineBuilder />
        <SqlQueryLab data={data} />

        <section id="education" className="reveal">
          <div className="section-heading">
            <div><p className="eyebrow">Learning foundations</p><h2>Education</h2></div>
            <span className="section-index">07 — EDUCATION</span>
          </div>
          <div className="education-grid">{data.education.map(item => <article className="education-card" key={item.school}><span className="education-period">{item.period}</span><h3>{item.degree}</h3><p>{item.school}</p></article>)}</div>
        </section>

        <footer id="contact" className="contact-section reveal">
          <p className="eyebrow">Have a data challenge?</p>
          <h2>Let’s make it<br /><span className="accent-text">make sense.</span></h2>
          <a className="contact-email" href={`mailto:${data.email}`}>{data.email} <span aria-hidden="true">↗</span></a>
          <div className="contact-bottom">
            <span>{data.name} · {data.role}</span>
            <div><a href={`tel:${data.phone.replace(/\s/g, '')}`}>{data.phone}</a><a href={data.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a><a href={data.github} target="_blank" rel="noreferrer">GitHub ↗</a></div>
          </div>
        </footer>
      </main>
      <DataMascot enabled={mascotEnabled} onToggle={() => setMascotEnabled(value => !value)} paused={animationsPaused} />
      <ProjectArchitectureDialog project={architectureProject} onClose={() => setArchitectureProject(null)} />
      <a className="back-top" href="#top" aria-label="Back to top">↑</a>
    </div>
  )
}
