import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { keyForViewer } from "@/components/workspace/viewer/setup-arranger"
import {
  MACHINE_DRAWER_ID,
  closeMachineDrawerOnEscape,
  followMachineDrawerUse,
  machineDrawerInUse,
} from "./machine-drawer-state"

let stops: (() => void)[] = []
beforeEach(() => {
  document.body.innerHTML = `<button id="page"></button><aside id="${MACHINE_DRAWER_ID}" data-over-page><button id="own"></button><input id="field"></aside>`
  stops = [followMachineDrawerUse(), closeMachineDrawerOnEscape()]
})
afterEach(() => stops.forEach((stop) => stop()))

const element = (id: string) => document.getElementById(id)!

/** Presses a key and tells whether the viewer would take it, and whether the drawer did. */
function press(key: string, target: HTMLElement = document.body) {
  const viewer = vi.fn(keyForViewer)
  const listen = (event: KeyboardEvent) => void viewer(event)
  window.addEventListener("keydown", listen)
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
  })
  target.dispatchEvent(event)
  window.removeEventListener("keydown", listen)
  return {
    viewer: viewer.mock.results[0].value as boolean,
    drawer: event.defaultPrevented,
  }
}

test("the drawer keeps the keys once its focused button is gone", () => {
  element("own").focus()
  element("own").remove()
  expect(machineDrawerInUse()).toBe(true)
  expect(press("l")).toEqual({ viewer: false, drawer: false })
  expect(press("Escape")).toEqual({ viewer: false, drawer: true })
})

test("Escape is a dialog's while one is open above the drawer", () => {
  element("own").focus()
  element("own").remove()
  document.body.insertAdjacentHTML("beforeend", `<div role="dialog"></div>`)
  expect(press("Escape").drawer).toBe(false)
})

test("the page keeps its keys while it is in use", () => {
  element("own").focus()
  element("page").focus()
  expect(press("l")).toEqual({ viewer: true, drawer: false })
  expect(press("Escape")).toEqual({ viewer: true, drawer: false })
})

test("Escape in a field of the drawer is the field's", () => {
  element("field").focus()
  expect(press("Escape", element("field")).drawer).toBe(false)
})
