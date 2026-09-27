import Image from 'next/image'

// The speaker's view from behind a classroom lectern (gooseneck mic, laptop,
// notes) out to a softly blurred, warmly lit class. The "stage" on the first
// screen: the rolling topic and the start button sit on top of it.
export default function HeroPhoto() {
  return (
    <div className="hero-photo">
      <Image
        src="/pov-audience.webp"
        alt="A speaker’s view from behind a classroom lectern with a microphone, a laptop and notes, looking out at a warmly lit class"
        fill
        preload
        sizes="(max-width: 800px) 100vw, 760px"
        className="hero-photo-img"
      />
    </div>
  )
}
