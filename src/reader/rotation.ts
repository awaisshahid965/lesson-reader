import { useEffect } from 'react'

type Lockable = ScreenOrientation & { lock?: (orientation: string) => Promise<void> }

/** While `on`, keeps the screen the way it was held when the lesson opened. Best effort:
 *  most browsers allow it only for an installed app or in fullscreen, and ignore it otherwise. */
export function useRotationLock(on: boolean) {
  useEffect(() => {
    if (!on || !('orientation' in screen)) return
    const orientation = screen.orientation as Lockable
    const held = orientation.type.startsWith('landscape') ? 'landscape' : 'portrait'
    orientation.lock?.(held).catch(() => {})
    return () => orientation.unlock?.()
  }, [on])
}
