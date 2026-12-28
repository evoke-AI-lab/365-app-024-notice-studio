// Plain text and semantic HTML share the exact same ordered records.
export const headings = [
  ['活動日期', 'Date'],
  ['集合安排', 'Meeting point'],
  ['須帶物品', 'What to bring'],
  ['跟進事項', 'Action required'],
]
export const source = [
  ['學校旅行將於一月二十九日星期五舉行。', 'The spring picnic is on Friday, the twenty-ninth of January.'],
  ['請於上午八時十五分在學校正門集合。', 'Meet at the school gate at eight fifteen in the morning.'],
  ['請帶備水樽、帽子和午餐。', 'Bring your water bottle, a hat and a packed lunch.'],
  ['請於星期一或之前交回已簽署的回條。', 'Please return the signed slip by Monday.'],
]
export const regions = [
  [0.065, 0.42, 0.465, 0.175],
  [0.55, 0.42, 0.39, 0.175],
  [0.065, 0.638, 0.874, 0.13],
  [0.065, 0.798, 0.874, 0.141],
]
export const roles = [
  ['待核對', 'Pending'],
  ['教師', 'Teacher'],
  ['家長代表', 'Parent representative'],
  ['學生會', 'Student union'],
  ['校務處', 'Office'],
]
export function initial(sample = true) {
  return {
    sample,
    language: 0,
    title: sample ? ['春日旅行', 'Spring picnic'] : ['', ''],
    order: [0, 1, 2, 3],
    items: source.map((v, i) => ({
      text: sample ? v.slice() : ['', ''],
      review: [0, 0],
      rect: sample ? regions[i].slice() : null,
    })),
  }
}
export function move(s, index, to) {
  if (!Number.isInteger(index) || !Number.isInteger(to) || Math.min(index, to) < 0 || Math.max(index, to) > 3)
    return
  s.order.splice(to, 0, ...s.order.splice(index, 1))
}
export function edit(s, id, lang, text) {
  const item = s.items[id]
  if (item.text[lang] !== text) {
    item.text[lang] = text
    item.review[lang] = 0
  }
}
export function mark(s, id, lang, role) {
  if (Number.isInteger(role) && roles[role] && s.items[id].text[lang].trim()) s.items[id].review[lang] = role
}
export function reviewed(s, lang) {
  return !!s.title[lang].trim() && s.items.every((r) => r.text[lang].trim() && r.review[lang] > 0)
}
export function plain(s, lang) {
  return [
    s.title[lang],
    ...s.order.map((id) => headings[id][lang] + (lang === 0 ? '　' : ' — ') + s.items[id].text[lang]),
  ].join('\n\n')
}
export function clean(d) {
  const pair = (p, fn) => Array.isArray(p) && p.length === 2 && p.every(fn)
  const str = (v, max) => typeof v === 'string' && v.length <= max
  if (
    !d ||
    typeof d.sample !== 'boolean' ||
    ![0, 1].includes(d.language) ||
    !pair(d.title, (v) => str(v, 55))
  )
    return null
  if (
    !Array.isArray(d.order) ||
    d.order.length !== 4 ||
    [0, 1, 2, 3].some((i) => !d.order.includes(i)) ||
    !Array.isArray(d.items) ||
    d.items.length !== 4
  )
    return null
  const s = initial(d.sample)
  s.order = [...d.order]
  s.title = [...d.title]
  s.language = d.language
  for (let i = 0; i < 4; i++) {
    const r = d.items[i]
    if (
      !r ||
      !pair(r.text, (v) => str(v, 250)) ||
      !pair(
        r.review,
        (v, j) => Number.isInteger(v) && v >= 0 && v < roles.length && (!v || !!r.text[j].trim()),
      )
    )
      return null
    const a = r.rect
    if (
      a !== null &&
      (!Array.isArray(a) ||
        a.length !== 4 ||
        a.some((v) => !Number.isFinite(v) || v < 0 || v > 1) ||
        a[2] < 0.015 ||
        a[3] < 0.015 ||
        a[0] + a[2] > 1.000001 ||
        a[1] + a[3] > 1.000001)
    )
      return null
    s.items[i] = { text: [...r.text], review: [...r.review], rect: a && [...a] }
  }
  return s
}
const safe = (str) =>
  str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
export function html(s, langs) {
  const lang = (i) => (i ? 'en' : 'zh-HK'),
    first = langs[0]
  return `<!doctype html><html lang="${lang(first)}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe(s.title[first])}</title><style>body{margin:0 auto;padding:1.25rem;max-width:40rem;font:1.18rem/1.75 system-ui;color:#142b36;background:white;overflow-wrap:anywhere}article{margin-bottom:4rem}h1,h2,h3{line-height:1.3;color:#094f52}h2,h3{margin:1.5em 0 .4em;font-size:1.2em}p{white-space:pre-wrap;margin-top:.3em}article+article{border-top:2px solid #094f52}</style></head><body><main>${langs.map((l, n) => `<article lang="${lang(l)}"><h${n + 1}>${safe(s.title[l])}</h${n + 1}>${s.order.map((i) => `<section><h${n + 2}>${headings[i][l]}</h${n + 2}><p>${safe(s.items[i].text[l])}</p></section>`).join('')}</article>`).join('')}</main></body></html>`
}

// A second, unsolved activity for the same classroom. No student data in its URL.
export function nextLesson() {
  const draft = initial()
  draft.items[1].text[0] = ''
  draft.items[3].text[0] = ''
  draft.order = [3, 0, 2, 1]
  return draft
}
