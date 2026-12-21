import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = file => JSON.parse(fs.readFileSync(path.join(root,file),'utf8').replace(/^\uFEFF/,''))
const commons = read('scripts/photo-sources.json')
const pexels = read('scripts/pexels-sources.json')
const raw = read('photo-credits.json')
const licenseLink = license => {
  if (license === 'CC0') return 'https://creativecommons.org/publicdomain/zero/1.0/'
  if (license === 'Public domain') return 'https://creativecommons.org/publicdomain/mark/1.0/'
  const match = license.match(/CC BY(-SA)? ([\d.]+)/)
  return match ? `https://creativecommons.org/licenses/by${match[1] ? '-sa' : ''}/${match[2]}/` : ''
}
const cleanAuthor = author => author.replace(/\r/g,'').split('\n')[0].trim().slice(0,150)
const records = Object.entries(commons).map(([id,file]) => {
  const match = raw.filter(r => r.id === id && r.file === file.replaceAll(' ','_')).at(-1)
  if (!match) throw new Error('Missing attribution for '+id+' / '+file)
  return {id, file, author:cleanAuthor(match.author), license:match.license, licenseUrl:licenseLink(match.license), url:match.url}
})
for (const [id,p] of Object.entries(pexels)) {
  records.push({id,file:p.title,author:p.author,license:'Pexels License',licenseUrl:'https://www.pexels.com/license/',url:`https://www.pexels.com/photo/${p.id}/`})
}
const unknown = records.filter(r => !r.licenseUrl)
if (unknown.length) throw new Error('Review licenses: '+unknown.map(r=>r.id).join(', '))
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const rows = records.sort((a,b)=>a.id.localeCompare(b.id)).map(r =>
  `<li><strong>${escape(r.id.replaceAll('-',' '))}</strong><span><a href="${escape(r.url)}">${escape(r.file)}</a> · ${escape(r.author)} · <a href="${escape(r.licenseUrl)}">${escape(r.license)}</a></span></li>`
).join('\n')
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Photography credits | EGY Kitchen</title><style>
body{background:#f7f1e7;color:#25221f;font:16px/1.5 system-ui,sans-serif;max-width:900px;margin:40px auto;padding:0 20px}h1{font-family:Georgia,serif;font-size:clamp(36px,6vw,64px);font-weight:400}a{color:#a93424}ul{padding:0;list-style:none}li{border-top:1px solid #d9cdbb;padding:12px 0;display:grid;grid-template-columns:160px 1fr;gap:12px}strong{text-transform:capitalize}@media(max-width:600px){li{grid-template-columns:1fr;gap:2px}}
</style></head><body><a href="/">← EGY Kitchen</a><h1>Photography credits</h1><p>Photographs are credited below. Images have been resized and may be cropped in the website layout. Creative Commons images retain their respective licenses. The linked source pages provide the original files and license details.</p><ul>${rows}</ul></body></html>`
fs.writeFileSync(path.join(root,'public/photo-credits.html'),html)
fs.writeFileSync(path.join(root,'public/photo-credits.json'),JSON.stringify(records,null,2)+'\n')
console.log('Credited '+records.length+' photographs')
