import { test, expect } from 'vitest'
// @ts-expect-error Editable JavaScript for this lesson.
import * as model from './model.js'
const { initial, mark, move, plain, html, clean, reviewed, edit } = model
test('changing a fact invalidates its check and nothing else', () => {
  const s = initial()
  for (let i = 0; i < 4; i++) mark(s, i, 0, 2)
  expect(reviewed(s, 0)).toBe(true)
  edit(s, 2, 0, '<img src=x onerror="x">')
  expect(reviewed(s, 0)).toBe(false)
  expect(s.items[1].review[0]).toBe(2)
  expect(html(s, [0])).not.toContain('<img')
  expect(html(s, [0])).toContain('&lt;img')
})
test('shared order and project validation', () => {
  const s = initial()
  move(s, 3, 0)
  expect(plain(s, 1).indexOf('Please return')).toBeLessThan(plain(s, 1).indexOf('spring picnic is'))
  expect(clean(s)).toEqual(s)
  expect(clean({ ...s, order: [1, 1, 2, 3] })).toBeNull()
})
