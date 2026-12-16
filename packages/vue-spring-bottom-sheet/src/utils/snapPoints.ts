export function resolveSnapPoints(points: readonly number[], availableHeight: number): number[] {
  const invalidPoints = 'snapPoints must contain at least one finite number.'
  if (!points.length) throw new RangeError(invalidPoints)
  return Array.from(points, (point) => {
    if (!Number.isFinite(point)) throw new RangeError(invalidPoints)
    const height =
      point < 0 ? availableHeight + point : point <= 1 ? point * availableHeight : point
    return Math.max(0, Math.min(height, availableHeight))
  })
}

export function nearestSnapPoint(
  points: readonly number[],
  height: number,
  velocity = 0,
  allowClose = true,
): number {
  const projectedHeight = height + Math.max(-3, Math.min(velocity, 3)) * 180
  let closest = -1
  let distance = Infinity
  points.forEach((point, index) => {
    if (!allowClose && point === 0) return
    const nextDistance = Math.abs(point - projectedHeight)
    if (nextDistance < distance) {
      closest = index
      distance = nextDistance
    }
  })
  if (closest === -1) throw new RangeError('The sheet needs at least one available snap point.')
  return closest
}
