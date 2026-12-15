import { CatmullRomCurve3, Vector3 } from 'three'

// Metres. The waterfront is z=45 and the street corridor is clear within ±6m.
export const route = new CatmullRomCurve3([
  [-39, 36, 195], [-17, 30, 125], [0, 26, 53], [2, 19, 18],
  [-2, 10, -25], [1, 4, -71], [0, 2.1, -112], [-1, 1.75, -150],
].map(point => new Vector3(...point)), false, 'centripetal')
route.arcLengthDivisions = 1000

const target = new Vector3()
export function placeCamera(camera, progress) {
  route.getPointAt(progress, camera.position)
  const { x, y, z } = camera.position
  target.set(x * .70, y * .78 + 3.4, z - 40)
  camera.lookAt(target)
}
