import Image from 'next/image'

/** Wordmark (isotipo + "Formio") o solo el isotipo, desde los SVG de la app Android. */
export function Logo({ variante = 'completo', alto = 28 }: { variante?: 'completo' | 'isotipo'; alto?: number }) {
  if (variante === 'isotipo') {
    return <Image src="/brand/isotipo.svg" alt="Formio" width={alto} height={alto} priority unoptimized />
  }
  return <Image src="/brand/wordmark.svg" alt="Formio" width={Math.round((alto * 385.516) / 100)} height={alto} priority unoptimized />
}
