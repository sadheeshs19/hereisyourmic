import fs from 'node:fs'
import path from 'node:path'
import Image from 'next/image'

// Speaker's-eye photos from the rooms people actually speak in. Each shot is
// only shown once its file exists in public/gallery, and the whole section
// stays hidden until at least one does.
const SHOTS = [
  { file: '01-keynote.webp', caption: 'The keynote stage', alt: 'A speaker’s view from behind a lectern and microphone on a conference stage, facing a large blurred audience' },
  { file: '02-boardroom.webp', caption: 'The boardroom', alt: 'A speaker’s view from the head of a boardroom table with a conference microphone, colleagues blurred along both sides' },
  { file: '03-toast.webp', caption: 'The wedding toast', alt: 'A speaker’s view from a microphone stand at a wedding reception, guests blurred at round tables under string lights' },
  { file: '04-open-mic.webp', caption: 'Open-mic night', alt: 'A speaker’s view from a microphone on a small café stage, a blurred crowd at little tables' },
  { file: '05-graduation.webp', caption: 'Graduation day', alt: 'A speaker’s view from an outdoor podium with microphones, graduates in caps and gowns blurred in the sun' },
  { file: '06-town-hall.webp', caption: 'The town hall', alt: 'A speaker’s view from a lectern with a gooseneck microphone in a community hall, neighbors blurred on folding chairs' },
]

export default function MicGallery() {
  const dir = path.join(process.cwd(), 'public', 'gallery')
  const shots = SHOTS.filter((s) => fs.existsSync(path.join(dir, s.file)))
  if (shots.length === 0) return null

  return (
    <section id="rooms" className="section" aria-labelledby="rooms-heading">
      <div className="wrap">
        <div className="section-head">
          <h2 id="rooms-heading" className="h2">Every room you’ll speak in</h2>
          <p className="lede">
            The meeting, the toast, the stage. A minute of practice a day, so whichever
            microphone you step up to already feels familiar.
          </p>
        </div>
      </div>
      <ul className="gallery" data-lenis-prevent-horizontal>
        {shots.map((s) => (
          <li key={s.file} className="gallery-item">
            <figure>
              <div className="gallery-frame">
                <Image
                  src={`/gallery/${s.file}`}
                  alt={s.alt}
                  fill
                  sizes="(max-width: 760px) 78vw, (max-width: 1120px) 33vw, 352px"
                  className="gallery-img"
                />
              </div>
              <figcaption>{s.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
