import Image from 'next/image'

// The speaker's view from behind a classroom lectern (gooseneck mic, laptop,
// notes) out to a softly blurred, warmly lit class. Sits just under the
// headline and main call to action, framed within the page width.
export default function HeroPhoto() {
  return (
    <div className="hero-photo">
      <Image
        src="/pov-audience.webp"
        alt="A speaker’s view from behind a classroom lectern with a microphone, a laptop and notes, looking out at a warmly lit class"
        fill
        preload
        sizes="(max-width: 1120px) 100vw, 1056px"
        className="hero-photo-img"
      />
    </div>
  )
}
