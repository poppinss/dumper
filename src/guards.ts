/*
 * @poppinss/dumper
 *
 * (c) Poppinss
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

export type TypeName = string

const knownObjectTags: ReadonlySet<string> = new Set([
  'RegExp',
  'Date',
  'Error',
  'Map',
  'Set',
  'WeakMap',
  'WeakSet',
  'WeakRef',
  'ArrayBuffer',
  'SharedArrayBuffer',
  'DataView',
  'Promise',
  'URL',
  'URLSearchParams',
  'FormData',
  'Blob',
  'Generator',
  'AsyncGenerator',
  'Int8Array',
  'Uint8Array',
  'Uint8ClampedArray',
  'Int16Array',
  'Uint16Array',
  'Int32Array',
  'Uint32Array',
  'Float32Array',
  'Float64Array',
  'BigInt64Array',
  'BigUint64Array',
])

/**
 * Detect observable values implementing the observable protocol,
 * e.g. RxJS observables.
 */
function isObservable(value: object): boolean {
  const observable = (Symbol as { observable?: symbol }).observable
  if (observable !== undefined && (value as any)[observable]?.() === value) {
    return true
  }

  return (value as any)['@@observable']?.() === value
}

/**
 * Check if a value is a Node.js Buffer without referencing the
 * Buffer global directly.
 */
function isBuffer(value: object): boolean {
  const constructor = (value as any)?.constructor
  return constructor?.isBuffer?.(value) ?? false
}

/**
 * Check if a value is a boxed String, Number or Boolean from
 * the current realm.
 */
function isBoxedPrimitive(value: object): boolean {
  for (let proto = Object.getPrototypeOf(value); proto; proto = Object.getPrototypeOf(proto)) {
    if (proto === String.prototype || proto === Number.prototype || proto === Boolean.prototype) {
      return true
    }
  }

  return false
}

/**
 * Check if a value is a plain object, i.e. created using an object
 * literal or with a null prototype.
 */
export function isPlainObject<Value = unknown>(
  value: unknown
): value is Record<PropertyKey, Value> {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const prototype = Object.getPrototypeOf(value)
  const hasPlainPrototype =
    prototype === null ||
    prototype === Object.prototype ||
    Object.getPrototypeOf(prototype) === null

  return hasPlainPrototype && !(Symbol.toStringTag in value) && !(Symbol.iterator in value)
}

/**
 * Returns the type name of a value. The names are used as keys
 * inside the tokenizers registry.
 */
export function detectTypeName(value: unknown): TypeName {
  if (value === null) {
    return 'null'
  }

  const type = typeof value
  if (
    type === 'undefined' ||
    type === 'string' ||
    type === 'boolean' ||
    type === 'bigint' ||
    type === 'symbol'
  ) {
    return type
  }
  if (type === 'number') {
    return Number.isNaN(value) ? 'NaN' : 'number'
  }
  if (type === 'function') {
    return 'Function'
  }

  const objectValue = value as object
  if (isObservable(objectValue)) {
    return 'Observable'
  }
  if (Array.isArray(objectValue)) {
    return 'Array'
  }
  if (isBuffer(objectValue)) {
    return 'Buffer'
  }

  const tag = Object.prototype.toString.call(objectValue).slice(8, -1)
  if (knownObjectTags.has(tag)) {
    return tag
  }

  const promiseLike = objectValue as { then?: unknown; catch?: unknown }
  if (typeof promiseLike.then === 'function' && typeof promiseLike.catch === 'function') {
    return 'Promise'
  }

  if (isBoxedPrimitive(objectValue)) {
    throw new TypeError("Please don't use object wrappers for primitive types")
  }

  return 'Object'
}

/**
 * Checks if a function was declared using the class syntax.
 */
export function isClassFunction(value: unknown): value is Function {
  return typeof value === 'function' && /^class(?:\s|{)/.test(value.toString())
}
