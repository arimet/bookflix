import { afterEach, expect, test, vi } from 'vitest'
import { lockRotation, unlockRotation } from './orientation'

const withOrientation = (orientation: object | undefined) => vi.stubGlobal('screen', { orientation })
afterEach(() => vi.unstubAllGlobals())

test('lockRotation locks the way the screen is held', async () => {
  const lock = vi.fn().mockResolvedValue(undefined)
  withOrientation({ type: 'landscape-primary', lock })
  expect(await lockRotation()).toBe(true)
  expect(lock).toHaveBeenCalledWith('landscape')
  withOrientation({ type: 'portrait-primary', lock })
  await lockRotation()
  expect(lock).toHaveBeenLastCalledWith('portrait')
})

test('lockRotation is false where the device refuses or has no lock (iPhone, iPad)', async () => {
  withOrientation({ type: 'portrait-primary', lock: vi.fn().mockRejectedValue(new DOMException('', 'NotSupportedError')) })
  expect(await lockRotation()).toBe(false)
  withOrientation({ type: 'portrait-primary' })
  expect(await lockRotation()).toBe(false)
  withOrientation(undefined)
  expect(await lockRotation()).toBe(false)
  expect(() => unlockRotation()).not.toThrow()
})
