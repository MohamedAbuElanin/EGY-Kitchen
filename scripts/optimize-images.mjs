import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const directory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/images')
for (const file of await fs.readdir(directory)) {
  if (!/\.jpe?g$/i.test(file)) continue
  const input = path.join(directory, file)
  const output = path.join(directory, file.replace(/\.jpe?g$/i, '.webp'))
  const result = await sharp(input)
    .resize({ width: file === 'hero.jpg' ? 2200 : 1000, withoutEnlargement: true })
    .webp({ quality: file === 'hero.jpg' ? 85 : 82 })
    .toFile(output)
  if (!result.width || !result.height) throw new Error('Invalid output: ' + output)
  if (process.argv.includes('--remove-jpg')) await fs.unlink(input)
  console.log(file, '→', path.basename(output), result.size, 'bytes')
}
