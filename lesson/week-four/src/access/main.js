// icons: Megaphone ClipboardList Ear FileCode2 SquareDashedMousePointer ArrowUp ArrowDown Mic Volume2 FileText ListOrdered Play Pause CalendarDays MapPin Backpack ClipboardCheck Check Headphones Copy Camera ShieldCheck MonitorPlay ScanText CircleStop
import {
  $,
  $$,
  btn,
  ib,
  icon,
  esc,
  tx,
  en,
  chosen,
  select,
  segments,
  modal,
  listen,
  cleanup,
  run,
  show,
  toast,
  download,
  clamp,
} from '../shared/ui.js'
import { poster, coords } from '../shared/art.js'
import { photo, photoInput, invalidPhoto, asText, copy, confirm } from '../shared/local.js'
import { mp3, play, stop, chooseClip } from '../shared/audio.js'
import {
  nextLesson,
  headings,
  source,
  roles,
  initial,
  move,
  edit,
  mark,
  reviewed,
  plain,
  html,
  clean,
} from './model.js'
import { picnic } from './poster.js'
import a from './notice0.mp3'
import b from './notice1.mp3'
import c from './notice2.mp3'
import d from './notice3.mp3'
import cover from '../../art/class.webp'
const voices = [a, b, c, d].map(mp3)
let s = initial(),
  id = 0,
  reviewer = 1,
  img = picnic(),
  sound = {},
  draft = null,
  trial = 0,
  chosenLang = 'one',
  impressions = ['', '', '', ''],
  drawing = false
const h = (i) => headings[i][+en()],
  lang = () => s.language,
  full = () => s.items.every((r) => r.text[lang()].trim())
const label = (i) => s.items[i].text[lang()],
  fmt = (i) => String(i + 1).padStart(2, '0')
const selection = () =>
  segments(
    'language',
    [
      [0, '繁體中文'],
      [1, 'English'],
    ],
    lang(),
  )
const voice = (i, l = lang()) =>
  sound[i + '-' + l] || (l === 1 && s.sample && s.items[i].text[l] === source[i][1] ? voices[i] : null)
function forget(i, l) {
  const k = i + '-' + l
  if (sound[k]) URL.revokeObjectURL(sound[k])
  delete sound[k]
}
function resetAudio() {
  stop()
  for (const url of Object.values(sound)) URL.revokeObjectURL(url)
  sound = {}
}
function resetTrial() {
  trial = 0
  impressions = ['', '', '', '']
}
function openState(v, pic = null) {
  resetAudio()
  resetTrial()
  s = v
  id = 0
  img = pic || (s.sample ? picnic() : null)
  chosenLang = 'one'
  drawing = false
}
// Playback follows the proposed *reading order*. It is independent of the editor's
// selected field, so comparing spoken and printed information never changes a draft.
let activePreview = null
function playLanguage() {
  const complete = (l) => s.order.every((i) => voice(i, l))
  return complete(lang()) ? lang() : s.sample && complete(1) ? 1 : -1
}
function monitor() {
  const l = playLanguage()
  if (l === -1)
    return `<div class="partnerHint">${icon('BookOpen')} ${tx("ke5227a4356f0")}</div>`
  const caption = l === 1 ? tx("k003110b90649") : tx("k5038d02e6f28")
  return `<button type="button" class="listenAlong" data-act="along" aria-pressed="false">
  <b>${icon('Play', 22)}</b><span><strong>${caption}</strong><small>${tx("kc2cc93e246cb")}</small></span>
  <i aria-hidden="true">${s.order.map(() => '<u></u>').join('')}</i>
  </button>`
}
function cancelPreview() {
  const run = activePreview
  activePreview = null
  stop()
  if (!run || !run.isConnected) return
  $$('.onAir').forEach((v) => v.classList.remove('onAir'))
  $('#soundDesk').innerHTML = monitor()
  $('[data-act="along"]')?.focus({ preventScroll: true })
}
function follow() {
  if (activePreview) {
    cancelPreview()
    return
  }
  const l = playLanguage(),
    button = $('[data-act="along"]')
  if (l < 0 || !button) return
  activePreview = button
  button.setAttribute('aria-pressed', 'true')
  button.querySelector('b').innerHTML = icon('CircleStop', 24)
  const title = button.querySelector('strong'),
    sub = button.querySelector('small'),
    wave = button.querySelectorAll('u')
  sub.setAttribute('lang', l ? 'en' : 'zh-HK')
  const list = s.order.map((i) => voice(i, l))
  play(list, {
    start: (n) => {
      const j = s.order[n]
      for (const v of $$('[data-act^="field:"]')) v.classList.toggle('onAir', v.dataset.act === 'field:' + j)
      title.textContent = tx("k44d63313c333") + '   ·   ' + fmt(n) + ' / 04   ' + h(j)
      sub.textContent = s.items[j].text[l]
      for (let k = 0; k < 4; k++) wave[k].style.setProperty('--pos', k < n ? '100%' : '0%')
    },
    tick: (n, t, d) => {
      if (d > 0) wave[n].style.setProperty('--pos', (100 * t) / d + '%')
    },
    end: (finished) => {
      if (activePreview !== button) return
      const focus = document.activeElement === button
      activePreview = null
      $$('.onAir').forEach((v) => v.classList.remove('onAir'))
      const mount = $('#soundDesk')
      if (!mount) return
      mount.innerHTML = monitor()
      if (finished)
        mount.querySelector('small').textContent = tx("k030a1366c75c")
      if (focus) mount.querySelector('button')?.focus({ preventScroll: true })
    },
  })
}
function sourceView() {
  return `<div class="noticeFrame">
 <div id="soundDesk">${monitor()}</div>
 ${img ? `<div class="noticeSource ${drawing ? 'drawing' : ''}" id="original"><canvas width="${img.width}" height="${img.height}" id="pic" aria-label="${tx("k5d870793c5af")}"></canvas><div id="regions">${masks()}</div></div>` : `<div class="emptyPhoto">${icon('FileText', 56)}<h3>${tx("k5a4fe1b313c2")}</h3><p>${tx("k3cc040683516")}</p></div>`}
 <div class="actions previewTools">${btn('upload', tx("kd6f917a34e7c"), 'Camera', 'small')}${img ? btn('draw', drawing ? tx("kbd15f25f107e") : tx("kad29d88475dc"), 'SquareDashedMousePointer', 'small', chosen(drawing)) : ''}${btn('new', tx("ka84ba4a89505"), 'Plus', 'small')}</div>
 <p class="note">${drawing ? tx("k3a4930ef7be3") : tx("k4f3ded485374")}</p>${photoInput}</div>`
}
function masks() {
  return s.items
    .map((r, i) => {
      const rect = i === id && draft ? draft : r.rect
      return rect
        ? `<button data-act="field:${i}" aria-label="${h(i)}" tabindex="${drawing ? -1 : 0}" ${chosen(i === id)} style="left:${rect[0] * 100}%;top:${rect[1] * 100}%;width:${rect[2] * 100}%;height:${rect[3] * 100}%"><b>${s.order.indexOf(i) + 1}</b></button>`
        : ''
    })
    .join('')
}
function reviewedCount() {
  return s.items.reduce((v, r) => v + Number(!!r.review[lang()]), 0)
}
function reviews() {
  const by = s.items[id].review[lang()],
    valid = !!label(id).trim()
  const next = [...s.order, ...s.order].slice(s.order.indexOf(id) + 1).find((j) => !s.items[j].review[lang()])
  return `<div class="reviewRow">
 ${select(
   'reviewer',
   tx("kf440e074e72d"),
   roles.slice(1).map((a, i) => [i + 1, a[+en()]]),
   reviewer,
 )}
 ${btn('mark', by ? tx("k27e8b2b951ba") : tx("k0403be186892"), by ? 'Undo2' : 'ShieldCheck', by ? 'tinted' : 'solid', valid ? '' : 'disabled')}
 </div>
 <div class="verifiedNote"><p id="marked" class="note">${by ? icon('CircleCheck', 18) + ' ' + tx("kda16bdcaa8e1") + ' · ' + roles[by][+en()] : tx("kb4f6938d037e")}</p>
 ${by && next !== undefined ? btn('field:' + next, tx("kc057b44dc839"), 'ArrowRight', 'small ghost') : ''}</div>`
}
function write() {
  const icons = ['CalendarDays', 'MapPin', 'Backpack', 'ClipboardCheck']
  return `<div class="titleRow noticeIntro"><h2>${tx("k31b691360901")}</h2><div class="languageStrip">${tx("kfa4d999c3d66")}${selection()}</div></div>
 <div class="noticeLayout noticeEditor">${sourceView()}
 <section class="editSlip">
 <div class="draftHead"><label class="field"><span>${tx("k0ed5b733090d")}</span><input id="title" maxlength="55" value="${esc(s.title[lang()])}" placeholder="${tx("k571748a08e4a")}"></label>
 <div class="stamped"><b id="verifiedCount" aria-live="polite">${reviewedCount()} / 4</b>${tx("kda16bdcaa8e1")}</div></div>
 <div class="noticeFields">${s.order.map((i, n) => `<button type="button" data-act="field:${i}" ${chosen(i === id)}><small>${n + 1}</small>${icon(icons[i], 19)}<span>${h(i)}</span><i id="seal${i}">${s.items[i].review[lang()] ? icon('CircleCheck', 16) : ''}</i></button>`).join('')}</div>
 <div class="currentText">
 ${img && s.items[id].rect ? `<button class="cropReturn" data-act="backToPoster" aria-label="${tx("kc6225490daba")}"><canvas aria-hidden="true" id="fieldCrop"></canvas>${icon('ScanText', 20)}</button>` : ''}
 <label class="field"><span class="fieldCaption"><strong>${fmt(s.order.indexOf(id))}　${h(id)}</strong>${tx("k7e8185e9b44a")}</span><textarea id="content" rows="2" lang="${lang() ? 'en' : 'zh-HK'}" maxlength="250" placeholder="${tx("k13596bd208b2")}">${esc(label(id))}</textarea></label>
 <div class="recordBar"><div class="actions">${btn('hear', tx("k98e9e1ee9977"), 'Volume2', 'small', voice(id) ? '' : 'disabled')}${btn('record', tx("kf29948af436a"), 'Mic', 'small')}${ib('attach', tx("kf9b52b662d96"), 'FolderOpen', 'small')}<input type="file" hidden id="clip" accept="audio/*"></div><span id="soundStatus">${voice(id) ? (sound[id + '-' + lang()] ? tx("k825b74b55f57") : tx("kb52a22e95761")) : tx("k89b1a5edc9ab")}</span></div>
 </div>
 <p class="note stayLocal">${tx("k6d457ed7464d")}</p>
 <div id="review">${reviews()}</div>
 ${btn('arrange', tx("k98267c049753"), 'ArrowRight', 'orderStep')}</section></div>`
}
function ordered(readOnly = false) {
  return `<div class="readFlow" lang="${lang() ? 'en' : 'zh-HK'}">${s.order.map((i, j) => `<section class="readOne" data-row="${j}" draggable="${!readOnly}"><strong class="num">${fmt(j)}</strong><div><h3>${headings[i][lang()]}</h3><p>${esc(label(i)) || '—'}</p></div>${readOnly ? '' : `<div class="stepArrows">${ib('up:' + j, h(i) + ' ' + tx("ka7a924e50220"), 'ArrowUp', 'small', j ? '' : 'disabled')}${ib('down:' + j, h(i) + ' ' + tx("k4bb51708d2b0"), 'ArrowDown', 'small', j < 3 ? '' : 'disabled')}</div>`}</section>`).join('')}</div>`
}
function staged() {
  const all = s.order.every((i) => voice(i))
  return `<div class="titleRow"><h2>${tx("k2afdeafd5aa6")}</h2>${selection()}</div><div class="noticeLayout">
 <section class="panel pad stack"><p class="note">${tx("k516e8abdbfce")}</p>${ordered()}</section>
 <div class="earCard stack"><div class="hearPic" style="background-image:url(${cover})"></div><div class="stack pad">
 <div class="over">${tx("kfc409b90e873")}</div><h3>${all ? tx("k696273a82546") : tx("k8bb6e98241b9")}</h3>
 <p>${all ? tx("keb29a958495e") : tx("k49b2ed00d515")}</p>
 <div class="actions">${all ? btn('listen', tx("kfd197378bbed"), 'Headphones', 'solid', full() ? '' : 'disabled') : ''}${btn('partner', tx("kfe89fe04bcf6"), 'BookOpen', all ? '' : 'solid', full() ? '' : 'disabled')}${btn('screen', tx("k6ff8b12edd93"), 'FileText')}</div>${!full() ? `<p class="note">${tx("kd24a51d7e543")}</p>` : ''}</div></div></div>`
}
function closed() {
  return `<div class="blackout" role="status"><div class="earCircle">${icon('Headphones', 53)}</div><h2 id="playing">${tx("k0e546fed8be2")}</h2><div class="playbar"><i id="listenProgress"></i></div>${btn('recall', tx("k1a9878475263"), 'ArrowRight')}${btn('return', tx("kdcf14499b648"), 'ArrowLeft')}</div>`
}
function quiz() {
  return `<div class="quiz stack"><div class="titleRow"><div><h2>${tx("k0e874315d420")}</h2><p class="note">${tx("kf7223f692555")}</p></div></div>
 ${headings.map((v, i) => `<section class="panel pad"><label class="field"><span>${h(i)}</span><input maxlength="100" data-recall="${i}" value="${esc(impressions[i])}"></label>${trial === 3 ? `<div class="actions between"><p class="grow">${esc(label(i))}</p>${btn('amend:' + i, tx("kf70cfe1ca167"), 'ArrowRight', 'small')}</div>` : ''}</section>`).join('')}
 <div class="actions">${trial === 2 ? btn('match', tx("kb8e3651771e7"), 'Eye', 'solid') : btn('deliver', tx("ke193da50339f"), 'FileText', 'solid')}${btn('return', tx("ke0d448a5880e"), 'RotateCcw')}</div></div>`
}

const delivery = () => (chosenLang === 'both' ? [0, 1] : [lang()])
const ready = () => delivery().every((l) => reviewed(s, l))
const deliveryBody = () =>
  delivery()
    .map((l) => plain(s, l))
    .join('\n\n─────────\n\n')
function publish() {
  return `<div class="titleRow"><h2>${tx("k59ac8314a328")}</h2>${selection()}</div><div class="noticeLayout"><div class="panel pad stack">${delivery()
    .map(
      (l) =>
        `<article lang="${l ? 'en' : 'zh-HK'}" class="message"><h2>${esc(s.title[l]) || '—'}</h2>${s.order.map((i) => `<h3>${headings[i][l]}</h3><p>${esc(s.items[i].text[l]) || '—'}</p>`).join('')}</article>`,
    )
    .join('')}</div>
 <section class="panel pad stack">${segments(
   'deliverLang',
   [
     ['one', tx("ka50c68fb5831")],
     ['both', tx("kd74cac298316")],
   ],
   chosenLang,
 )}
 ${delivery()
   .map(
     (l) =>
       `<div class="stack"><div class="over">${l ? 'ENGLISH' : '繁體中文'}  ／  ${s.items.filter((r) => r.review[l]).length} / 4</div>${!s.title[l].trim() ? btn('amend:0:' + l, tx("kfa1117de86cb"), 'PencilLine') : ''}${s.order.map((i) => `<button data-act="amend:${i}:${l}" class="rCheck">${icon(s.items[i].review[l] ? 'CircleCheck' : 'CircleAlert')}<span>${h(i)}</span><b>${roles[s.items[i].review[l]][+en()]}</b></button>`).join('')}</div>`,
   )
   .join('')}
 <p class="note">${ready() ? tx("k86cffe15f50b") : tx("k67483d48d9cd")}</p>
 <div class="actions">${btn('html', tx("kfff8e74596fb"), 'FileCode2', 'solid', ready() ? '' : 'disabled')}${btn('plain', tx("ke210b05f876a"), 'FileText', '', ready() ? '' : 'disabled')}${btn('copy', tx("k20f1b0212e0f"), 'Copy', '', ready() ? '' : 'disabled')}</div></section></div>`
}
function listenTrial() {
  const list = s.order.map((i) => voice(i))
  if (!list.every(Boolean)) return
  trial = 1
  show('order', true)
  play(list, {
    start: (i) => {
      $('#playing').textContent = tx("k31c805417ba9") + '  ' + (i + 1) + ' / 4'
    },
    tick: (i, t, d) => {
      if (Number.isFinite(d)) $('#listenProgress').style.width = (i + t / d) * 25 + '%'
    },
    end: (ok) => {
      trial = ok ? 2 : 0
      show('order', true)
    },
  })
}
async function record() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    modal(
      tx("k77021b0603c5"),
      `<p>${tx("k984279abd8a1")}</p>`,
    )
    return
  }
  const langAtStart = lang(),
    at = id
  modal(
    tx("kfeab49e31c08"),
    `<div class="stack"><p>${esc(label(id))}</p><p class="note">${tx("k2a73e2d4084d")}</p><button id="startRecord" class="solid">${tx("kc824cb53f945")}</button><span role="status" id="recTime"></span></div>`,
  )
  const start = $('#startRecord')
  start.onclick = async () => {
    let stream,
      rec,
      timeout,
      keep = false
    function close() {
      clearInterval(timeout)
      if (rec?.state === 'recording') rec.stop()
      stream?.getTracks().forEach((t) => t.stop())
    }
    $('#sheet').addEventListener('close', close, { once: true })
    start.disabled = true
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
      if (!start.isConnected || !$('#sheet').open) {
        close()
        return
      }
      rec = new MediaRecorder(stream)
      const chunks = []
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      rec.onstop = () => {
        close()
        if (!keep || !chunks.length || !start.isConnected) return
        forget(at, langAtStart)
        sound[at + '-' + langAtStart] = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }))
        resetTrial()
        show()
      }
      rec.start()
      let counter = 0
      start.disabled = false
      start.textContent = tx("kd49b5ef78c75")
      start.onclick = () => {
        keep = true
        close()
      }
      timeout = setInterval(() => {
        counter++
        if ($('#recTime')) $('#recTime').textContent = counter + ' / 45 s'
        if (counter >= 45) {
          keep = true
          close()
        }
      }, 1000)
    } catch {
      close()
      if (start.isConnected) {
        start.textContent = tx("ka962c949e882")
        start.disabled = true
      }
    }
  }
}
function markRegion(rect) {
  s.items[id].rect = rect
  s.items[id].review = [0, 0]
  drawing = false
  draft = null
  show()
}
function attachEvents() {
  listen($('#title'), 'input', (e) => (s.title[lang()] = e.target.value))
  listen($('#content'), 'input', (e) => {
    cancelPreview()
    resetTrial()
    edit(s, id, lang(), e.target.value)
    forget(id, lang())
    $('#seal' + id).innerHTML = s.items[id].review[lang()] ? icon('CircleCheck', 16) : ''
    $('#verifiedCount').textContent = reviewedCount() + ' / 4'
    $('#soundDesk').innerHTML = monitor()
    $('#review').innerHTML = reviews()
    $('[data-act="hear"]').disabled = !voice(id)
    $('#soundStatus').textContent = voice(id)
      ? tx("kb52a22e95761")
      : tx("kefbdc78bc2e5")
  })
  listen($('#review'), 'change', (e) => {
    if (e.target.id === 'reviewer') reviewer = +e.target.value
  })
  listen($('#photoFile'), 'change', async (e) => {
    const el = e.target,
      f = el.files[0]
    if (!f) return
    try {
      const pic = await photo(f)
      if (!el.isConnected) return
      modal(
        tx("k5961c25af757"),
        `<p>${tx("k49eaf8bb29b5")}</p><div class="actions"><button id="keepText">${tx("k55d9b611b5c9")}</button><button class="solid" id="startBlank">${tx("kb9008c142217")}</button></div>`,
      )
      $('#keepText').onclick = () => {
        s.items.forEach((r) => (r.review = [0, 0]))
        s.sample = false
        const active = id
        openState(s, pic)
        id = active
        show()
      }
      $('#startBlank').onclick = () => {
        openState(initial(false), pic)
        show()
      }
    } catch {
      invalidPhoto()
    }
  })
  listen($('#clip'), 'change', async (e) => {
    const el = e.target
    try {
      if (!el.files[0]) return
      const url = await chooseClip(el.files[0])
      if (!el.isConnected) {
        URL.revokeObjectURL(url)
        return
      }
      forget(id, lang())
      sound[id + '-' + lang()] = url
      show()
    } catch {
      toast(
        tx("k9fab20222835"),
      )
    }
  })
  const pic = $('#pic')
  if (pic) {
    const paint = () => {
      pic.getContext('2d').drawImage(img, 0, 0)
      const crop = $('#fieldCrop'),
        r = s.items[id].rect
      if (!crop || !r) return
      const [x, y, w, h] = r.map((n, j) => n * (j % 2 ? img.height : img.width))
      const zoom = Math.min(1, 850 / w, 320 / h)
      crop.width = Math.max(1, Math.round(w * zoom))
      crop.height = Math.max(1, Math.round(h * zoom))
      crop.getContext('2d').drawImage(img, x, y, w, h, 0, 0, crop.width, crop.height)
    }
    if (s.sample) listen(img, 'ready', paint)
    paint()
    if (drawing) {
      let origin
      const el = $('#original')
      const point = (e) =>
        coords(e, pic).map((x, j) => clamp(x / (j ? pic.clientHeight : pic.clientWidth), 0, 1))
      listen(el, 'pointerdown', (e) => {
        origin = point(e)
        el.setPointerCapture(e.pointerId)
      })
      listen(el, 'pointermove', (e) => {
        if (!origin) return
        const [x, y] = point(e),
          [a, b] = origin
        draft = [Math.min(x, a), Math.min(y, b), Math.abs(x - a), Math.abs(y - b)]
        $('#regions').innerHTML = masks()
      })
      listen(el, 'pointerup', () => {
        origin = null
        if (draft && draft[2] > 0.015 && draft[3] > 0.015) markRegion(draft)
        else {
          draft = null
          $('#regions').innerHTML = masks()
          toast(tx("k0a53efc02fc5"))
        }
      })
      listen(el, 'pointercancel', () => {
        origin = draft = null
        $('#regions').innerHTML = masks()
      })
    }
  }
  let sourceIndex = -1
  for (const el of $$('[data-row]')) {
    listen(el, 'dragstart', (e) => {
      sourceIndex = +el.dataset.row
      e.dataTransfer.setData('text/plain', String(sourceIndex))
    })
    listen(el, 'dragover', (e) => e.preventDefault())
    listen(el, 'drop', (e) => {
      e.preventDefault()
      if (sourceIndex >= 0) {
        move(s, sourceIndex, +el.dataset.row)
        resetTrial()
        show()
      }
    })
  }
  for (const input of $$('[data-recall]'))
    listen(input, 'input', () => (impressions[+input.dataset.recall] = input.value))
  cleanup(() => {
    activePreview = null
    stop()
  })
}

function action(a, n, rest = []) {
  const j = +n
  if (a === 'along') return follow()
  if (a === 'backToPoster') {
    $('#original')?.scrollIntoView({ block: 'center' })
    document.querySelector('#regions [aria-pressed=true]')?.focus({ preventScroll: true })
    return
  }
  if (activePreview) cancelPreview()
  if (a === 'language') {
    s.language = j
    resetTrial()
    show()
  }
  if (a === 'field') {
    id = j
    draft = null
    drawing = false
    show()
    if (innerWidth <= 750) $('.currentText').scrollIntoView({ block: 'center' })
  }
  if (a === 'upload') $('#photoFile').click()
  if (a === 'new')
    confirm(
      tx("kfc10f00d9515"),
      tx("kfa09ac876d59"),
      'blank',
      tx("k39f665995d3f"),
    )
  if (a === 'blank') {
    openState(initial(false))
    show()
  }
  if (a === 'mark') {
    mark(s, id, lang(), s.items[id].review[lang()] ? 0 : reviewer)
    show()
  }
  if (a === 'draw') {
    drawing = !drawing
    draft = null
    show()
  }
  if (a === 'arrange') {
    resetTrial()
    show('order', true)
  }
  if (a === 'attach') $('#clip').click()
  if (a === 'record') record()
  if (a === 'hear' && voice(id)) play([voice(id)])
  if (a === 'up' || a === 'down') {
    move(s, j, j + (a === 'up' ? -1 : 1))
    resetTrial()
    show()
  }
  if (a === 'listen') listenTrial()
  if (a === 'screen') modal(s.title[lang()] || tx("ke5fd31621eea"), ordered(true))
  if (a === 'partner')
    modal(
      tx("k827cbd5220fe"),
      ordered(true) + btn('recall', tx("k6d43d365c86d"), 'Ear', 'solid'),
    )
  if (a === 'recall') {
    trial = 2
    show('order', true)
  }
  if (a === 'return') {
    resetTrial()
    show('order', true)
  }
  if (a === 'match') {
    trial = 3
    show('order', true)
  }
  if (a === 'amend') {
    id = j
    if (rest.length) s.language = +rest[0]
    resetTrial()
    show('write', true)
  }
  if (a === 'deliver') {
    resetTrial()
    show('publish', true)
  }
  if (a === 'deliverLang') {
    chosenLang = n
    show()
  }
  if (ready()) {
    if (a === 'html')
      download(new Blob([html(s, delivery())], { type: 'text/html;charset=utf-8' }), 'DD365-024-notice.html')
    if (a === 'copy') copy(deliveryBody())
    if (a === 'plain') asText('DD365-024-notice', deliveryBody())
  }
}
function output() {
  const l = lang()
  return poster({
    heading: s.title[l] || tx("k3989af68af2b"),
    tag: reviewed(s, l) ? tx("k3ffd36de1079") : tx("kff2a026ac760"),
    color: '#853825',
    back: '#fff8ea',
    rows: s.order.map((i) => [headings[i][l], s.items[i].text[l] || '—']),
    credit: tx("kb13e54698187"),
  })
}
function help() {
  return {
    intro: tx("k89c48ecec524"),
    steps: [
      [
        tx("k0841ba80c453"),
        tx("k0d3297bdb67c"),
      ],
      [
        tx("kd460fff5b344"),
        tx("k97e24613d99f"),
      ],
      [
        tx("k05f8914f86d5"),
        tx("kcf58d9cb1276"),
      ],
    ],
    limit: tx("ke2080fb3a433"),
    sources: [
      ['W3C｜圖片與替代文字', 'https://www.w3.org/WAI/tutorials/images/'],
      [
        '數字政策辦公室｜圖形文字',
        'https://www.digitalpolicy.gov.hk/tc/our_work/digital_infrastructure/digital_inclusion/accessibility/promulgating_resources/handbook/appendix_a/a9_149_images_of_text.html',
      ],
    ].concat([
      ['W3C · Meaningful Sequence', 'https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html'],
    ]),
    credit: tx("k1d6ff11cc1f7"),
  }
}
run({
  nextLesson,
  start: 'write',
  icon: 'Megaphone',
  tabs: () => [
    ['write', tx("kbc3998bd0c77"), 'ClipboardList'],
    ['order', tx("kfb8fb3792616"), 'Headphones'],
    ['publish', tx("k05f8914f86d5"), 'FileCode2'],
  ],
  before: () => {
    resetTrial()
    drawing = false
    draft = null
  },
  render: (k) =>
    k === 'write'
      ? write()
      : k === 'publish'
        ? publish()
        : trial === 1
          ? closed()
          : trial >= 2
            ? quiz()
            : staged(),
  save: () => s,
  validate: clean,
  load: (v) => {
    openState(v)
    return 'write'
  },
  reset: () => openState(initial()),
  output,
  action,
  help,
  mount: attachEvents,
})
