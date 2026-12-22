import { REASONS } from '../data.js'
import Reveal from './Reveal.jsx'
import SectionHeading from './SectionHeading.jsx'

const numerals = ['i.', 'ii.', 'iii.', 'iv.', 'v.', 'vi.']

export default function Reasons() {
  return (
    <section className="sec" id="reasons">
      <SectionHeading eyebrow="Constellation one" title="Why you're my favourite" />
      <ul className="reasons">
        {REASONS.map((reason, index) => (
          <Reveal as="li" className="reason" delay={(index % 3) * 120} key={reason.title}>
            <span className="n">{numerals[index]}</span>
            <h3>{reason.title}</h3>
            <p>{reason.text}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
