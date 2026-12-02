import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// The Screen Orientation API, typed loosely: lock() is missing from some TypeScript DOM versions and some browsers.
type Orientation = { type: string; lock?: (o: string) => Promise<void>; unlock?: () => void }
const orientation = (): Orientation | undefined => (globalThis.screen as { orientation?: Orientation } | undefined)?.orientation

// Locks the screen the way it is held now (upright or sideways). False where the device refuses: iPhone and iPad
// (Safari lets no web app lock it), or Android in a browser tab rather than the installed app.
export async function lockRotation(): Promise<boolean> {
  const o = orientation()
  if (!o?.lock) return false
  try {
    await o.lock(o.type.startsWith('landscape') ? 'landscape' : 'portrait')
    return true
  } catch {
    return false
  }
}

export function unlockRotation(): void {
  try {
    orientation()?.unlock?.()
  } catch {
    // nothing locked
  }
}

// While the reader is open and locked is on, keeps the screen from turning. refused: the device said no, the
// option is then turned off (onRefused) and the reader says how to lock it from the system.
export function useRotationLock(locked: boolean, onRefused: () => void) {
  const [refused, setRefused] = useState(false)
  const onRefusedRef = useRef(onRefused)
  useLayoutEffect(() => {
    onRefusedRef.current = onRefused
  })
  useEffect(() => {
    if (!locked) return
    let alive = true
    lockRotation().then((ok) => {
      if (!alive) return
      setRefused(!ok)
      if (!ok) onRefusedRef.current()
    })
    return () => {
      alive = false
      unlockRotation()
    }
  }, [locked])
  return refused
}
