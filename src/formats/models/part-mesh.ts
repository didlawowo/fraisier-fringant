import * as THREE from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { disposeObjects, glbInBedSpace } from "@/lib/three-assets"

/** A model's triangles in one list, in millimetres with Z up, node transforms applied. */
export async function partMesh(glb: Uint8Array) {
  const gltf = await new GLTFLoader().parseAsync(new Uint8Array(glb).buffer, "")
  try {
    const world = glbInBedSpace(gltf.scene)
    world.updateMatrixWorld(true)
    const positions: number[] = []
    const indices: number[] = []
    const point = new THREE.Vector3()
    world.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      const geometry = child.geometry as THREE.BufferGeometry
      const position = geometry.getAttribute("position")
      const index = geometry.getIndex()
      const first = positions.length / 3
      for (let at = 0; at < position.count; at++) {
        point.fromBufferAttribute(position, at).applyMatrix4(child.matrixWorld)
        positions.push(point.x, point.y, point.z)
      }
      // A mirrored mesh turns its triangles inside out.
      const order = child.matrixWorld.determinant() < 0 ? [0, 2, 1] : [0, 1, 2]
      const count = index?.count ?? position.count
      for (let at = 0; at + 2 < count; at += 3)
        for (const corner of order)
          indices.push(first + (index?.getX(at + corner) ?? at + corner))
    })
    return {
      positions: new Float32Array(positions),
      indices: new Uint32Array(indices),
    }
  } finally {
    disposeObjects(gltf.scene)
  }
}
