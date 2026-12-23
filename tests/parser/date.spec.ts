/*
 * @poppinss/dumper
 *
 * (c) Poppinss
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { test } from '@japa/runner'
import { Parser } from '../../src/parser.js'
import { dump as consoleDump } from '../../formatters/console/main.js'
import { dump as htmlDump } from '../../formatters/html/main.js'

test.group('Parser | Date', () => {
  test('tokenize an invalid date', ({ expect }) => {
    const parser = new Parser()

    parser.parse(new Date('not a date'))

    expect(parser.flush()).toEqual([{ type: 'date', value: 'Invalid Date' }])
  })

  test('dump an object with an invalid date', ({ expect }) => {
    const record = { id: 1, createdAt: new Date('not a date') }

    expect(() => consoleDump(record)).not.toThrow()
    expect(() => htmlDump(record)).not.toThrow()
    expect(consoleDump(record)).toContain('Invalid Date')
    expect(htmlDump(record)).toContain('Invalid Date')
  })
})
