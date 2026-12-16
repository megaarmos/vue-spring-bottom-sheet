import { expect, test } from 'bun:test'
import { nearestSnapPoint, resolveSnapPoints } from '../src/utils/snapPoints'

test('map snap heights combine pixels, viewport fractions, and offsets', () => {
  expect(resolveSnapPoints([0, 80, 0.5, -40, 1], 800)).toEqual([0, 80, 400, 760, 800])
  expect(resolveSnapPoints([0, 80, 0.5, 1], 600)).toEqual([0, 80, 300, 600])
  expect(resolveSnapPoints([0, 300, -900, 1], 200)).toEqual([0, 200, 0, 200])
})

test('releasing a slow drag settles at the nearest visible height', () => {
  const points = resolveSnapPoints([0, 80, 0.5, 1], 800)
  expect(nearestSnapPoint(points, 290)).toBe(2)
  expect(nearestSnapPoint(points, 700)).toBe(3)
  expect(nearestSnapPoint(points, 120)).toBe(1)
})

test('swipe momentum can expand or collapse beyond the release position', () => {
  const points = resolveSnapPoints([0, 80, 0.5, 1], 800)
  expect(nearestSnapPoint(points, 120, 2)).toBe(2)
  expect(nearestSnapPoint(points, 700, -2)).toBe(2)
  expect(nearestSnapPoint(points, 500, 100)).toBe(3)
})

test('persistent and swipe-locked sheets never settle at the closed snap', () => {
  const points = resolveSnapPoints([0, 80, 0.5, 1], 800)
  expect(nearestSnapPoint(points, 10, -3, false)).toBe(1)
  expect(nearestSnapPoint(points, 10, -3, true)).toBe(0)
})

test('snap selection preserves supplied indices, including points clamped on resize', () => {
  expect(nearestSnapPoint([0, 200, 100, 200], 190)).toBe(1)
  expect(nearestSnapPoint([200, 0, 80], 70)).toBe(2)
})

test('invalid snap configuration reports an error', () => {
  expect(() => resolveSnapPoints([], 800)).toThrow(RangeError)
  expect(() => resolveSnapPoints([0, NaN, 1], 800)).toThrow(RangeError)
  expect(() => resolveSnapPoints([Infinity], 800)).toThrow(RangeError)

  const sparsePoints = new Array<number>(3)
  sparsePoints[0] = 0
  sparsePoints[2] = 1
  expect(() => resolveSnapPoints(sparsePoints, 800)).toThrow(RangeError)

  expect(() => nearestSnapPoint([0], 20, 0, false)).toThrow(RangeError)
})
