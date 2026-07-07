import { createContext, Show, useContext, type ParentProps } from "solid-js"

export function createSimpleContext<T, Props extends Record<string, any>>(input: {
  name: string
  init: ((input: Props) => T) | (() => T)
}) {
  const ctx = createContext<T>()

  return {
    context: ctx,
    provider: (props: ParentProps<Props>) => {
      let init: T
      try {
        init = input.init(props)
      } catch (error) {
        throw new Error(
          `Context "${input.name}" init() failed: ${error instanceof Error ? error.message : String(error)}`,
        )
      }
      if (init == null) {
        throw new Error(`Context "${input.name}" init() returned null or undefined`)
      }
      return (
        // @ts-expect-error
        <Show when={init.ready === undefined || init.ready === true}>
          <ctx.Provider value={init}>{props.children}</ctx.Provider>
        </Show>
      )
    },
    use() {
      const value = useContext(ctx)
      if (!value) throw new Error(`${input.name} context must be used within a context provider`)
      return value
    },
  }
}
