import fs from 'node:fs'
import path from 'node:path'
import Image from 'next/image'

const FILE = 'pov-audience.webp'

// Speaker's-eye view from behind a classroom lectern (mic, laptop, notes) out
// to a softly blurred, warmly lit class: the room the daily practice is
// preparing you for. Renders nothing until the photo is
// added to public/, so the page never shows a broken image.
export default function AudiencePhoto() {
  if (!fs.existsSync(path.join(process.cwd(), 'public', FILE))) return null

  return (
    <section className="section" aria-labelledby="audience-heading">
      <div className="wrap">
        <figure className="audience">
          <Image
            src={`/${FILE}`}
            alt="A speaker’s view from behind a classroom lectern with a microphone, a laptop and notes, looking out at a warmly lit class"
            width={2000}
            height={1131}
            sizes="(max-width: 1120px) 100vw, 1056px"
            className="audience-img"
          />
          <figcaption className="audience-caption">
            <h2 id="audience-heading" className="h2">The room you’re practising for</h2>
            <p className="lede">
              A minute a day at your desk, so the moment you step up to a real microphone
              already feels familiar.
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
