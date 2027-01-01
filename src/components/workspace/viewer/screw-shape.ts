import * as THREE from "three"
import { SCREW_SHANK_RADIUS } from "@/domain/fixtures/bed-screws"
import type { ViewerBounds } from "../bed-viewer-layout"

/** A screw's head, in millimetres: how high it is, and its socket's radius and depth. */
const HEAD_HEIGHT = 5
const SOCKET_RADIUS = 2
const SOCKET_DEPTH = 2.5
const EDGE = 0.5
const SIDES = 36

/** How dark the socket is drawn, of the screw's colour. */
const SOCKET_SHADE = 0.15

/** The outline of a screw turned about its axis, from its foot to the bottom of its socket. */
export function screwProfile(
  radius: number,
  height: number
): readonly (readonly [number, number])[] {
  const head = Math.min(HEAD_HEIGHT, height / 2)
  const shank = Math.min(SCREW_SHANK_RADIUS, radius)
  const socket = Math.min(SOCKET_RADIUS, radius / 2)
  const depth = Math.min(SOCKET_DEPTH, head / 2)
  const edge = Math.min(EDGE, head / 4, radius / 4)
  return [
    [0, 0],
    [shank, 0],
    [shank, height - head],
    [radius, height - head],
    [radius, height - edge],
    [radius - edge, height],
    [socket, height],
    [socket, height - depth],
    [0, height - depth],
  ]
}

/** Colours a screw's faces white, those of its socket dark: from above its head would be a disc. */
function shade(
  shape: THREE.BufferGeometry,
  profile: ReturnType<typeof screwProfile>
) {
  const position = shape.getAttribute("position")
  const rim = profile[profile.length - 2][0] + 0.01
  const bottom = profile[profile.length - 1][1] - 0.01
  const inSocket = (index: number) =>
    position.getY(index) > bottom &&
    Math.hypot(position.getX(index), position.getZ(index)) < rim
  const colors = new Float32Array(position.count * 3).fill(1)
  for (let face = 0; face < position.count; face += 3)
    if (inSocket(face) && inSocket(face + 1) && inSocket(face + 2))
      colors.fill(SOCKET_SHADE, face * 3, face * 3 + 9)
  shape.setAttribute("color", new THREE.BufferAttribute(colors, 3))
}

/**
 * A screw with a round head on its shank, as wide and as high as the box it is kept clear of as:
 * its head at the top, since how high it stands is not known better.
 */
export function screwShape({ min, max }: ViewerBounds): THREE.BufferGeometry {
  const radius = Math.min(max[0] - min[0], max[1] - min[1]) / 2
  const profile = screwProfile(radius, max[2] - min[2])
  const turned = new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    SIDES
  )
  // Each face has its own normals, so that the head's edges stay sharp.
  const shape = turned.toNonIndexed()
  turned.dispose()
  shape.computeVertexNormals()
  shade(shape, profile)
  shape.rotateX(Math.PI / 2)
  shape.translate((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, min[2])
  return shape
}
