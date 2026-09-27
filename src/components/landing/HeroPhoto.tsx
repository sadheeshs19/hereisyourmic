import Image from 'next/image'

// Opening image: the speaker's view from behind a classroom lectern (gooseneck
// mic, laptop, notes) out to a softly blurred, warmly lit class. Full-bleed,
// with the headline set below it so nothing covers the mic.
export default function HeroPhoto() {
  return (
    <div className="hero-photo">
      <Image
        src="/pov-audience.webp"
        alt="A speaker’s view from behind a classroom lectern with a microphone, a laptop and notes, looking out at a warmly lit class"
        fill
        preload
        sizes="100vw"
        className="hero-photo-img"
      />
    </div>
  )
}
