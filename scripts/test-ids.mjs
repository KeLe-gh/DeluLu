import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const source = readFileSync(new URL('../src/shared/ids/createId.ts', import.meta.url), 'utf8')
const output = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext } }).outputText
const { createId } = await import('data:text/javascript;base64,' + Buffer.from(output).toString('base64'))
const original = Object.getOwnPropertyDescriptor(globalThis, 'crypto')
const crypto = globalThis.crypto
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

function withCrypto(value, run) {
    Object.defineProperty(globalThis, 'crypto', { configurable: true, value })
    try { run() } finally {
        if (original) Object.defineProperty(globalThis, 'crypto', original)
        else delete globalThis.crypto
    }
}

const expected = crypto.randomUUID()
withCrypto({ randomUUID: () => expected, getRandomValues: () => assert.fail('native path should not use fallback') }, () => assert.equal(createId(), expected))

for (const [fill, expectedId] of [[0, '00000000-0000-4000-8000-000000000000'], [255, 'ffffffff-ffff-4fff-bfff-ffffffffffff']]) {
    withCrypto({ getRandomValues: (bytes) => bytes.fill(fill) }, () => assert.equal(createId(), expectedId, 'fallback keeps UUID v4 version/variant bits and standard layout'))
}

withCrypto({ getRandomValues: crypto.getRandomValues.bind(crypto) }, () => {
    const random = Math.random
    Math.random = () => assert.fail('IDs must not use Math.random')
    try {
        const ids = Array.from({ length: 5000 }, createId)
        assert.ok(ids.every((id) => uuid.test(id)))
        assert.equal(new Set(ids).size, ids.length)
    } finally { Math.random = random }
})

withCrypto(undefined, () => assert.throws(createId, /sicheren IDs/))
console.log('PASS: native UUID preserved; HTTP-compatible CSPRNG fallback, UUID v4 layout/version/variant, unique sample and no Math.random.')
