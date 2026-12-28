import type { BedPicture } from "@/domain/fixtures/bed-photo"
import { fromBase64, toBase64 } from "@/formats/base64-json"
import type { ProjectBedPhoto } from "@/formats/project/bed-photo"

/** The bed's picture as a project saves it. */
export async function encodeBedPhoto({
  area,
  columns,
  rows,
  pixels,
}: BedPicture): Promise<ProjectBedPhoto> {
  const canvas = new OffscreenCanvas(columns, rows)
  const context = canvas.getContext("2d")
  if (!context) throw new Error("The bed's photo could not be written.")
  const image = new ImageData(columns, rows)
  image.data.set(pixels)
  context.putImageData(image, 0, 0)
  const png = await canvas.convertToBlob({ type: "image/png" })
  return {
    area: { min: [...area.min], max: [...area.max] },
    columns,
    rows,
    image: toBase64(new Uint8Array(await png.arrayBuffer())),
  }
}

/** The bed's picture from a saved project; throws when its image is not what it says. */
export async function decodeBedPhoto({
  area,
  columns,
  rows,
  image,
}: ProjectBedPhoto): Promise<BedPicture> {
  const png = new Blob([new Uint8Array(fromBase64(image))], {
    type: "image/png",
  })
  const bitmap = await createImageBitmap(png)
  try {
    if (bitmap.width !== columns || bitmap.height !== rows)
      throw new Error("The bed's photo is not the size the project gives.")
    const context = new OffscreenCanvas(columns, rows).getContext("2d")
    if (!context) throw new Error("The bed's photo could not be read.")
    context.drawImage(bitmap, 0, 0)
    const { data } = context.getImageData(0, 0, columns, rows)
    return { area, columns, rows, pixels: data }
  } finally {
    bitmap.close()
  }
}
