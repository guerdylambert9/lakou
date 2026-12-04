import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import QRCode from 'qrcode'
import { SHOPS } from '../src/data/seed.js'

const root = dirname(fileURLToPath(import.meta.url))
const origin = 'https://lakou-app.vercel.app'
const qrDir = join(root, 'qr')
await mkdir(qrDir, { recursive: true })

const shops = [...SHOPS].sort((a, b) => (a.id === 'st-andre' ? -1 : b.id === 'st-andre' ? 1 : 0))

for (const sh of shops) {
  const url = `${origin}/shop/${sh.id}`
  await QRCode.toFile(join(qrDir, `${sh.id}.png`), url, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 900,
    color: { dark: '#1A1A1A', light: '#FFFFFF' },
  })
}

function card(sh) {
  const url = `${origin}/shop/${sh.id}`
  return `<article class="card">
    <p class="mark">Lakou</p>
    <h1>${sh.name}</h1>
    <p class="area">${sh.area}</p>
    <img src="qr/${sh.id}.png" alt="QR code for ${sh.name}" />
    <p class="kr">Eskane kòd la. Paj boutik la ap louvri nan telefòn ou.</p>
    <p class="en">Scan this code. The shop page opens on your phone.</p>
    <p class="url">${url}</p>
  </article>`
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Lakou shop door cards</title>
  <style>
    @page { size: letter; margin: 0.55in; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Georgia, "Times New Roman", serif; color: #1a1a1a; }
    .card { break-after: page; page-break-after: always; min-height: 9.4in; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .mark { letter-spacing: 0.28em; text-transform: uppercase; font-family: "Avenir Next", "Helvetica Neue", sans-serif; font-size: 13px; color: #4A2470; margin: 0 0 18px; }
    h1 { font-size: 34px; line-height: 1.15; font-weight: 600; margin: 0; max-width: 6.4in; }
    .area { font-family: "Avenir Next", "Helvetica Neue", sans-serif; font-size: 16px; color: #5c5346; margin: 8px 0 22px; }
    img { width: 3.5in; height: 3.5in; }
    .kr { font-size: 18px; margin: 22px 0 6px; max-width: 5.8in; }
    .en { font-family: "Avenir Next", "Helvetica Neue", sans-serif; font-size: 14px; color: #5c5346; margin: 0; max-width: 5.8in; }
    .url { font-family: "Avenir Next", "Helvetica Neue", sans-serif; font-size: 12px; margin-top: 22px; color: #1a1a1a; }
  </style>
</head>
<body>
${shops.map(card).join('\n')}
</body>
</html>
`
await writeFile(join(root, 'door-cards.html'), html)
const andre = shops.find((sh) => sh.id === 'st-andre')
await writeFile(
  join(root, 'st-andre-door-card.html'),
  html.replace(shops.map(card).join('\n'), card(andre)),
)
console.log(`wrote ${shops.length} codes`)
