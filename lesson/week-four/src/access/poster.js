import { surface, line, box, text, dot, font, rand } from '../shared/art.js'
import { regions } from './model.js'
import coast from '../../art/picnic.webp'

const photo = new Image()
photo.src = coast

// Keep the printed poster and percentage hit regions on a single coordinate grid.
export function picnic() {
  const can = surface(1440, 1620)
  const c = can.getContext('2d')
  c.scale(2, 2)
  const paper = '#fff8e6',
    green = '#13443b',
    orange = '#ac3a20'
  box(c, 0, 0, 720, 810, 0, paper)
  const random = rand(39)
  for (let j = 0; j < 6300; j++)
    dot(c, 720 * random(), 317 + 492 * random(), 0.22 + random() * 0.74, '#88462610')
  const paint = () => {
    if (!photo.naturalWidth) return
    c.drawImage(photo, 0, 0, 720, 307)
    c.save()
    c.translate(40, 81)
    c.rotate(-0.06)
    c.lineJoin = 'round'
    c.lineWidth = 10
    c.font = '950 66px ' + font
    c.textBaseline = 'middle'
    c.textAlign = 'left'
    c.strokeStyle = paper
    c.strokeText('春日旅行', 0, 0)
    c.fillStyle = green
    c.fillText('春日旅行', 0, 0)
    box(c, 12, 41, 238, 30, 5, orange)
    text(c, 'S P R I N G   P I C N I C', 131, 57, 17, paper, 940, 'center')
    c.restore()
    can.dispatchEvent(new Event('ready'))
  }
  if (photo.complete) paint()
  else photo.addEventListener('load', paint, { once: true })
  for (let i = 0; i < 40; i++) box(c, 18 * i, 307, 18, 8, 0, i % 2 ? '#1b7169' : '#fff0bf')
  const area = (i, col) => {
    const [x, y, w, h] = regions[i].map((a, k) => a * (k % 2 ? 810 : 720))
    box(c, x, y, w, h, 13, col)
    return [x, y, w, h]
  }
  let [x, y] = area(0, '#ffe4a7')
  text(c, '1 月 29 日', x + 20, y + 54, 45, green, 930, 'left', 205)
  text(c, '星期五   FRIDAY', x + 26, y + 109, 23, '#684021', 770)
  box(c, x + 249, y + 42, 65, 72, 8, paper)
  box(c, x + 249, y + 42, 65, 20, [8, 8, 0, 0], orange)
  for (const v of [266, 297]) box(c, x + v, y + 31, 5, 20, 2, green)
  text(c, '29', x + 281, y + 89, 31, orange, 890, 'center')
  ;[x, y] = area(1, '#d0ebd6')
  text(c, '08:15', x + 23, y + 53, 52, green, 890)
  text(c, '學校正門集合', x + 23, y + 108, 25, green, 760)
  const cx = x + 218,
    cy = y + 58
  dot(c, cx, cy, 33, paper, green, 4)
  for (let i = 0; i < 12; i++)
    dot(
      c,
      cx + 26 * Math.sin((i * Math.PI) / 6),
      cy - 26 * Math.cos((i * Math.PI) / 6),
      i % 3 ? 1.2 : 2,
      green,
    )
  const t = (Math.PI * 8.25) / 6
  line(
    c,
    [
      [cx + 16 * Math.sin(t), cy - 16 * Math.cos(t)],
      [cx, cy],
      [cx + 22, cy],
    ],
    green,
    4,
  )
  dot(c, cx, cy, 4, orange)
  ;[x, y] = area(2, '#fffcf5')
  box(c, x + 34, y + 24, 36, 62, 9, '#278679')
  box(c, x + 42, y + 15, 20, 16, 4, green)
  box(c, x + 33, y + 43, 38, 21, 2, '#ffce63')
  text(c, '帶備水樽、帽子及午餐', x + 96, y + 54, 35, green, 810)
  ;[x, y] = area(3, orange)
  text(c, '星期一或之前', x + 28, y + 32, 23, '#ffdfa1', 760)
  text(c, '請交回已簽署的回條', x + 28, y + 79, 35, paper, 850)
  line(
    c,
    [
      [x + 497, y + 8],
      [x + 497, y + 107],
    ],
    '#ffc698a6',
    2,
    [5, 6],
  )
  dot(c, x + 562, y + 58, 35, '#ffd891')
  line(
    c,
    [
      [x + 545, y + 57],
      [x + 557, y + 69],
      [x + 581, y + 43],
    ],
    orange,
    7,
  )
  text(c, 'DD365      •      SCHOOL TRIP      /      2027', 360, 787, 14, '#635947', 720, 'center')
  return can
}
