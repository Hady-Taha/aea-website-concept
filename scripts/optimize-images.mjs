// Turns the original photos in src/assets/source (downloaded from the academy's
// Facebook page) into web-sized WebP files in src/assets/images.
// Run with: npm run images
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = (p) => path.join(root, 'src/assets/source', p)
const out = (p) => path.join(root, 'src/assets/images', p)

// Photos: [source, output name, max width]. A 2x-ish and a small variant are written for each.
const photos = [
  ['graduation/grad-01.jpg', 'graduation/grad-01'],
  ['graduation/grad-02.jpg', 'graduation/grad-02'],
  ['graduation/grad-03.jpg', 'graduation/grad-03'],
  ['graduation/grad-04.jpg', 'graduation/grad-04'],
  ['graduation/grad-05.jpg', 'graduation/grad-05'],
  ['graduation/grad-06.jpg', 'graduation/grad-06'],
  ['classroom/kids-01.jpg', 'classroom/kids-01'],
  ['classroom/kids-02.jpg', 'classroom/kids-02'],
  ['classroom/kids-03.jpg', 'classroom/kids-03'],
  ['classroom/kids-04.jpg', 'classroom/kids-04'],
  ['classroom/kids-05.jpg', 'classroom/kids-05'],
]

// The logo only exists inside the academy's own graphics, so it is cropped out of them.
// [source, output, { left, top, width, height }]
const logos = [
  // White-background logo, from a "Real Feedback" post graphic.
  ['feedback/fb-29.jpg', 'brand/logo-light.png', { left: 72, top: 62, width: 324, height: 170 }],
  // Navy-background logo, from the page cover.
  ['brand/cover.jpg', 'brand/logo-navy.png', { left: 100, top: 262, width: 440, height: 232 }],
]

await Promise.all(
  ['graduation', 'classroom', 'brand'].map((d) => mkdir(out(d), { recursive: true })),
)

for (const [from, name] of photos) {
  for (const [suffix, width] of [['', 1280], ['-sm', 640]]) {
    const info = await sharp(src(from))
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 76, effort: 6 })
      .toFile(out(`${name}${suffix}.webp`))
    console.log(`${name}${suffix}.webp`, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)}kB`)
  }
}

for (const [from, name, region] of logos) {
  const info = await sharp(src(from)).extract(region).png({ compressionLevel: 9 }).toFile(out(name))
  console.log(name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)}kB`)
}

// Social sharing image: the group graduation photo, cropped to 1200x630.
const og = await sharp(src('graduation/grad-02.jpg'))
  .resize({ width: 1200, height: 630, fit: 'cover', position: 'attention' })
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(path.join(root, 'public/og-image.jpg'))
console.log('og-image.jpg', `${og.width}x${og.height}`, `${Math.round(og.size / 1024)}kB`)

// Browser tab icon: the page's own square profile picture.
const icon = await sharp(src('brand/logo-200.jpg'))
  .resize({ width: 96, height: 96 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(root, 'public/favicon.png'))
console.log('favicon.png', `${icon.width}x${icon.height}`, `${Math.round(icon.size / 1024)}kB`)
