import fs from 'node:fs'
const read = file => JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
const menu = read('src/expanded-menu.json')
const sources = read('scripts/photo-sources.json')
const ids = new Set()
const files = new Set()
for (const {id,source:file} of menu) {
  if (ids.has(id) || (file && files.has(file))) throw new Error('Duplicate expanded entry: '+id)
  ids.add(id)
  if (file) {
    files.add(file)
    sources[id] = file
  } else {
    delete sources[id]
  }
}
fs.writeFileSync('scripts/photo-sources.json',JSON.stringify(sources,null,2)+'\n')
console.log('Synced '+ids.size+' expanded menu photographs')
