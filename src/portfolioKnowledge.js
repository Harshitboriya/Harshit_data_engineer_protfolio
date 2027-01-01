const stopWords = new Set([
  'a', 'about', 'and', 'are', 'can', 'could', 'core', 'did', 'does', 'for', 'from',
  'have', 'he', 'her', 'his', 'how', 'in', 'is', 'it', 'me', 'my', 'of', 'on',
  'harshit', 'the', 'to', 'what', 'when', 'where', 'which', 'who', 'with', 'work', 'you', 'your', 'tell',
])

function normalizeWord(word) {
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`
  if (word.endsWith('s') && word.length > 3) return word.slice(0, -1)
  return word
}

export function getPortfolioRecords(data) {
  return [
    { title: 'Profile', text: `${data.name}, ${data.role}. ${data.summary} Based in ${data.location}.` },
    { title: 'Skills and technologies', text: `Skill groups: ${Object.keys(data.skills).join(', ')}. Examples: ${Object.values(data.skills).flat().slice(0, 20).join(', ')}.` },
    ...Object.entries(data.skills).map(([group, skills]) => ({ title: group, text: skills.join(', ') })),
    { title: 'Professional experience', text: data.experience.map(item => `${item.title} at ${item.company}, ${item.period}, ${item.place}. ${item.points.join(' ')}`).join(' ') },
    ...data.experience.map(item => ({
      title: `Experience: ${item.title} at ${item.company}`,
      text: `${item.period}, ${item.place}. ${item.points.join(' ')}`,
    })),
    { title: 'Portfolio projects', text: data.projects.map(item => item.name).join('. ') },
    ...data.projects.map(item => ({
      title: `Project: ${item.name}`,
      text: `${item.about} ${item.points.join(' ')} Technologies: ${item.tech.join(', ')}.`,
    })),
    ...data.education.map(item => ({ title: item.degree, text: `${item.school}, ${item.period}.` })),
  ]
}

export function retrievePortfolioData(question, data) {
  const keywords = (question.toLowerCase().match(/[a-z0-9+#-]+/g) ?? [])
    .filter(word => word.length > 1 && !stopWords.has(word))
    .map(normalizeWord)
  if (!keywords.length) return { keywords, matches: [] }

  const matches = getPortfolioRecords(data)
    .map(record => {
      const titleWords = new Set((record.title.toLowerCase().match(/[a-z0-9+#-]+/g) ?? []).map(normalizeWord))
      const words = new Set((record.text.toLowerCase().match(/[a-z0-9+#-]+/g) ?? []).map(normalizeWord))
      const coverage = keywords.reduce((total, keyword) => total + (titleWords.has(keyword) || words.has(keyword) ? 1 : 0), 0)
      const titleMatches = keywords.reduce((total, keyword) => total + (titleWords.has(keyword) ? 1 : 0), 0)
      const intentBoost = (keywords.includes('project') && titleWords.has('project') ? 1 : 0)
        + (keywords.includes('experience') && titleWords.has('experience') ? 1 : 0)
      return { ...record, score: coverage + titleMatches * 0.1 + intentBoost, coverage }
    })
    .filter(record => record.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, keywords.length === 1 ? 1 : 3)

  if (!matches.length || matches[0].coverage < Math.min(2, keywords.length)) return { keywords, matches: [] }
  return { keywords, matches }
}

export function answerFromPortfolio(question, data) {
  const { matches } = retrievePortfolioData(question, data)
  if (!matches.length) return "I don't know that from the portfolio data. Try asking about skills, projects, experience, or education."
  const excerpts = matches.slice(0, 2).map(entry => {
    const answer = `${entry.title}: ${entry.text}`
    return answer.length <= 420 ? answer : `${answer.slice(0, answer.lastIndexOf(' ', 420))}…`
  })
  return `From the portfolio data: ${excerpts.join(' ')}`
}
