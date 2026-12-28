// @vitest-environment jsdom

import { afterEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { connect } from "../src/radio-group.connect"
import { machine } from "../src/radio-group.machine"

let service: VanillaMachine<any>
let form: HTMLFormElement
let inputs: Record<string, HTMLInputElement>

function render(props: Record<string, any>) {
  service = new VanillaMachine(machine, { id: "r", name: "fruit", ...props })
  const api = connect(service.service, normalizeProps)
  form = document.body.appendChild(document.createElement("form"))
  const root = form.appendChild(document.createElement("div"))
  spreadProps(root, api.getRootProps())
  inputs = {}
  for (const value of ["apple", "mango"]) {
    inputs[value] = root.appendChild(document.createElement("input"))
    spreadProps(inputs[value], api.getItemHiddenInputProps({ value }))
  }
  service.start()
}

async function flush() {
  await new Promise((resolve) => setTimeout(resolve))
}

const submitted = () => new FormData(form).get("fruit")

afterEach(() => {
  service.stop()
  form.remove()
})

describe("radio-group / hidden inputs", () => {
  test("submits the current value when the parent rejects a change", async () => {
    const onValueChange = vi.fn()
    render({ value: "apple", onValueChange })

    inputs.mango.click()
    await flush()

    expect(onValueChange).toHaveBeenCalledWith({ value: "mango" })
    expect(submitted()).toBe("apple")
  })

  test("submits the value the parent accepts", async () => {
    render({
      value: "apple",
      onValueChange({ value }: { value: string }) {
        service.updateProps({ value })
      },
    })

    inputs.mango.click()
    await flush()

    expect(submitted()).toBe("mango")
  })

  test("submits the chosen value when uncontrolled", async () => {
    render({ defaultValue: "apple" })

    inputs.mango.click()
    await flush()

    expect(submitted()).toBe("mango")
  })
})
