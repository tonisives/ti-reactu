import { RuleTester } from "eslint"
import tsParser from "@typescript-eslint/parser"
import { describe, it } from "vitest"
import plugin from "../eslint-plugin-react-style/index.js"

RuleTester.describe = describe
RuleTester.it = it
RuleTester.itOnly = it.only

let ruleTester = new RuleTester({
  languageOptions: {
    parser: tsParser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
})

let error = (messageId) => [{ messageId }]

ruleTester.run("prefer-concise-arrow-function", plugin.rules["prefer-concise-arrow-function"], {
  valid: [
    "let f = (x) => x * 2",
    "let f = () => { let a = 1; return a }",
    "let f = () => { log() }",
    "let f = () => { return }",
  ],
  invalid: [
    {
      code: "let f = (x) => { return x * 2 }",
      output: "let f = (x) => x * 2",
      errors: error("unnecessaryBracesReturn"),
    },
    {
      code: "let f = () => { return { a: 1 } }",
      output: "let f = () => ({ a: 1 })",
      errors: error("unnecessaryBracesReturn"),
    },
    {
      code: "let f = () => { return ({ a: 1 }) }",
      output: "let f = () => ({ a: 1 })",
      errors: error("unnecessaryBracesReturn"),
    },
    {
      code: "let f = (o) => { return { ...o }.a }",
      output: "let f = (o) => ({ ...o }.a)",
      errors: error("unnecessaryBracesReturn"),
    },
    {
      code: "let f = () => { return { a: 1 } as const }",
      output: "let f = () => ({ a: 1 } as const)",
      errors: error("unnecessaryBracesReturn"),
    },
    {
      code: "g(() => { return a, b }, c)",
      output: "g(() => (a, b), c)",
      errors: error("unnecessaryBracesReturn"),
    },
    {
      code: "let f = (cb: () => void): number => { return cb() }",
      output: "let f = (cb: () => void): number => cb()",
      errors: error("unnecessaryBracesReturn"),
    },
    {
      code: "let f = async () => { return await g() }",
      output: "let f = async () => await g()",
      errors: error("unnecessaryBracesReturn"),
    },
    {
      code: "let C = () => { return <div /> }",
      output: "let C = () => (<div />)",
      errors: error("unnecessaryBracesReturn"),
    },
    {
      code: "let f = () => { return { a /* kept */: 1 } }",
      output: "let f = () => ({ a /* kept */: 1 })",
      errors: error("unnecessaryBracesReturn"),
    },
    {
      code: "let f = () => {\n  // why\n  return 1\n}",
      output: null,
      errors: error("unnecessaryBracesReturn"),
    },
    {
      code: "let f = () => {\n  return 1 // why\n}",
      output: null,
      errors: error("unnecessaryBracesReturn"),
    },
  ],
})

ruleTester.run("no-class", plugin.rules["no-class"], {
  valid: ["let createStore = () => ({ get: () => 1 })"],
  invalid: [
    { code: "class Store {}", errors: error("noClass") },
    { code: "export class Store { get() { return 1 } }", errors: error("noClass") },
    { code: "let Store = class {}", errors: error("noClass") },
    { code: "class Failure extends Error {}", errors: error("noClass") },
  ],
})

ruleTester.run("no-interface", plugin.rules["no-interface"], {
  valid: ["type A = { a: number }"],
  invalid: [
    {
      code: "export interface A extends B { a: number }",
      output: "export type A = B & { a: number }",
      errors: error("preferType"),
    },
  ],
})

ruleTester.run("no-function-declaration", plugin.rules["no-function-declaration"], {
  valid: ["let f = () => 1"],
  invalid: [
    {
      code: "export function f(a: number) { return a }",
      output: "export let f = (a: number) => { return a }",
      errors: error("preferArrowFunction"),
    },
  ],
})

ruleTester.run("no-inline-handler", plugin.rules["no-inline-handler"], {
  valid: ["let C = () => <button onClick={() => go()} />"],
  invalid: [
    {
      code: "let C = () => <button onClick={() => { setLoading(true); fetchData().then(setData) }} />",
      errors: error("noInlineHandler"),
    },
  ],
})
