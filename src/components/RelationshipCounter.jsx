import Reveal from './Reveal.jsx'

export default function RelationshipCounter({ startDate }) {
  if (!startDate) return null

  const elapsed = Date.now() - new Date(`${startDate}T00:00:00`).getTime()
  if (elapsed <= 0) return null

  const days = Math.floor(elapsed / 86_400_000)
  const hours = Math.floor(elapsed / 3_600_000).toLocaleString()

  return (
    <Reveal className="count" id="count">
      <span><b>{days}</b>days of us</span>
      <span><b>{hours}</b>hours, and counting</span>
    </Reveal>
  )
}
