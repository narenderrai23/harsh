import { imageUrl } from '../data.js'
import Reveal from './Reveal.jsx'
import SectionHeading from './SectionHeading.jsx'

export default function Gallery({ shots, onOpenReel }) {
  return (
    <section className="sec center" id="stars-gallery" style={{ paddingTop: 0 }}>
      <SectionHeading eyebrow="Constellation two" title="The frames I keep" />
      <ul className="gallery">
        {shots.map((shot, index) => (
          <Reveal as="li" delay={(index % 3) * 90} key={shot.slug}>
            <button
              type="button"
              onClick={() => onOpenReel(index)}
              aria-label={`Play photo reel starting with ${shot.alt}`}
            >
              <img src={imageUrl(shot.slug)} loading="lazy" alt={shot.alt} />
            </button>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
