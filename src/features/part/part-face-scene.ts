import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { viewerPalette } from "@/components/workspace/viewer/palette"
import { CLICK_TOLERANCE } from "@/components/workspace/viewer/setup-arranger"
import { ViewerStage } from "@/components/workspace/viewer/viewer-stage"
import type { PartFace } from "@/domain/cutting/part/source"
import { FACE_NORMALS, faceTowards } from "./part-faces"

const FIELD_OF_VIEW = 30
/** Seen from the front, right and well above, as the model lies under the cutter. */
const VIEW = new THREE.Vector3(0.45, -1, 1.1).normalize()
const UP = new THREE.Vector3(0, 0, 1)
/** Triangles within this of a face's direction are the flat areas the cutter leaves. */
const FLAT = 0.999

type Events = {
  /** A face was clicked: it is to look up at the cutter. */
  pick: (face: PartFace) => void
  /** The 3D view could not start: neither WebGPU nor WebGL 2 is available. */
  unavailable: () => void
}

/**
 * A model as it will lie in the stock: the chosen face up, its flat areas coloured. Clicking
 * another face turns that one up; orbiting shows the faces underneath.
 */
export class PartFaceScene {
  private readonly stage: ViewerStage
  private readonly camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1)
  private readonly controls: OrbitControls
  private readonly raycaster = new THREE.Raycaster()
  private readonly metal = new THREE.MeshStandardMaterial({
    color: 0xb9c0c9,
    metalness: 0.1,
    roughness: 0.7,
    flatShading: true,
  })
  private readonly chosen = new THREE.MeshStandardMaterial({
    metalness: 0.1,
    roughness: 0.7,
    flatShading: true,
  })
  private readonly hovered = new THREE.MeshStandardMaterial({
    metalness: 0.1,
    roughness: 0.7,
    flatShading: true,
  })
  private model: THREE.Mesh | null = null
  /** The face each triangle belongs to, and whether it is one of its flat areas. */
  private sides: { face: PartFace; flat: boolean }[] = []
  private face: PartFace = "top"
  private hover: PartFace | null = null
  private pressed: { x: number; y: number } | null = null

  constructor(
    container: HTMLElement,
    private readonly events: Events
  ) {
    this.stage = new ViewerStage(
      container,
      () => {
        this.stage.renderer.render(this.stage.scene, this.camera)
        return false
      },
      {
        unavailable: () => events.unavailable(),
        resize: (width, height) => {
          this.camera.aspect = width / height
          this.camera.updateProjectionMatrix()
        },
      }
    )
    const { primary } = viewerPalette(container)
    this.chosen.color.copy(primary)
    this.hovered.color.copy(primary).lerp(new THREE.Color(0xffffff), 0.6)
    this.camera.up.copy(UP)
    this.controls = new OrbitControls(this.camera, this.stage.canvas)
    this.controls.enableDamping = false
    this.controls.enablePan = false
    this.controls.addEventListener("change", this.stage.invalidate)
    this.stage.resize()
    const { canvas } = this.stage
    canvas.addEventListener("pointerdown", this.pointerDown)
    canvas.addEventListener("pointerup", this.pointerUp)
    canvas.addEventListener("pointermove", this.pointerMove)
    canvas.addEventListener("pointerleave", this.pointerLeave)
  }

  setMesh(mesh: { positions: Float32Array; indices: Uint32Array }) {
    this.clear()
    const indexed = new THREE.BufferGeometry()
    indexed.setAttribute(
      "position",
      new THREE.BufferAttribute(mesh.positions, 3)
    )
    indexed.setIndex(new THREE.BufferAttribute(mesh.indices, 1))
    // Each triangle on its own, so a face can take a colour of its own.
    const geometry = indexed.toNonIndexed()
    indexed.dispose()
    geometry.computeVertexNormals()
    geometry.center()
    const normals = geometry.getAttribute("normal")
    this.sides = Array.from({ length: normals.count / 3 }, (_, triangle) => {
      const normal = [
        normals.getX(triangle * 3),
        normals.getY(triangle * 3),
        normals.getZ(triangle * 3),
      ] as const
      const face = faceTowards(normal)
      const [x, y, z] = FACE_NORMALS[face]
      const flat = normal[0] * x + normal[1] * y + normal[2] * z > FLAT
      return { face, flat }
    })
    this.model = new THREE.Mesh(geometry, [
      this.metal,
      this.chosen,
      this.hovered,
    ])
    this.stage.scene.add(this.model)
    this.paint()
    this.fit()
  }

  /** Turns a face up. */
  show(face: PartFace) {
    this.face = face
    this.hover = null
    this.paint()
    this.fit()
  }

  dispose() {
    const { canvas } = this.stage
    canvas.removeEventListener("pointerdown", this.pointerDown)
    canvas.removeEventListener("pointerup", this.pointerUp)
    canvas.removeEventListener("pointermove", this.pointerMove)
    canvas.removeEventListener("pointerleave", this.pointerLeave)
    this.controls.dispose()
    this.clear()
    this.metal.dispose()
    this.chosen.dispose()
    this.hovered.dispose()
    this.stage.dispose()
  }

  private clear() {
    this.model?.removeFromParent()
    this.model?.geometry.dispose()
    this.model = null
  }

  private paint() {
    const geometry = this.model?.geometry
    if (!geometry) return
    geometry.clearGroups()
    let start = 0
    const material = (triangle: number) => {
      const { face, flat } = this.sides[triangle]
      if (flat && face === this.face) return 1
      return flat && face === this.hover ? 2 : 0
    }
    for (let at = 1; at <= this.sides.length; at++) {
      if (at < this.sides.length && material(at) === material(start)) continue
      geometry.addGroup(start * 3, (at - start) * 3, material(start))
      start = at
    }
    this.stage.invalidate()
  }

  private fit() {
    const { model } = this
    if (!model) return
    model.quaternion.setFromUnitVectors(
      new THREE.Vector3(...FACE_NORMALS[this.face]),
      UP
    )
    const geometry = model.geometry
    if (!geometry.boundingSphere) geometry.computeBoundingSphere()
    const radius = geometry.boundingSphere?.radius ?? 1
    const distance =
      (radius * 1.05) / Math.sin(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))
    this.controls.target.set(0, 0, 0)
    this.camera.position.copy(VIEW).multiplyScalar(distance)
    this.camera.near = distance / 100
    this.camera.far = distance * 20
    this.camera.updateProjectionMatrix()
    this.controls.update()
    this.stage.invalidate()
  }

  private under(event: PointerEvent): PartFace | null {
    if (!this.model) return null
    const rect = this.stage.canvas.getBoundingClientRect()
    this.stage.scene.updateMatrixWorld(true)
    this.raycaster.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((event.clientY - rect.top) / rect.height) * 2
      ),
      this.camera
    )
    const hit = this.raycaster.intersectObject(this.model, false).at(0)
    return hit?.faceIndex == null ? null : this.sides[hit.faceIndex].face
  }

  private highlight(face: PartFace | null) {
    this.stage.canvas.style.cursor = face ? "pointer" : ""
    if (face === this.hover) return
    this.hover = face
    this.paint()
  }

  private readonly pointerMove = (event: PointerEvent) => {
    // Orbiting moves the view, not the pointer over the model.
    if (!event.buttons) this.highlight(this.under(event))
  }
  private readonly pointerLeave = () => this.highlight(null)
  private readonly pointerDown = (event: PointerEvent) => {
    this.pressed = { x: event.clientX, y: event.clientY }
  }
  private readonly pointerUp = (event: PointerEvent) => {
    const { pressed } = this
    this.pressed = null
    // A press that travelled orbited the view; it was not a click.
    if (
      !pressed ||
      event.button !== 0 ||
      Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) >
        CLICK_TOLERANCE
    )
      return
    const face = this.under(event)
    if (face) this.events.pick(face)
  }
}
