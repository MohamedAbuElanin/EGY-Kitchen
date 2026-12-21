# EGY Kitchen

A responsive, English-language portfolio concept for an Egyptian kitchen. Built with React, TypeScript and Vite.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To build and preview the production site, run `npm run build` and `npm run preview`.

## Configuration

Edit `src/data.ts` to change the core products, prices, add-ons, offers and demo delivery settings. Additional regional dishes are in `src/expanded-menu.json`, with a name, price, category, description and Wikimedia source filename for each entry. Set `config.whatsapp` to an international number using digits only to open a direct chat. The default is empty, so WhatsApp asks the visitor to choose a recipient. Social links can be configured in the same file.

The menu covers a broad selection of Egyptian dishes and regional variations. Egyptian home cooking has no single exhaustive list, and recipes vary by region and household.

The cart is stored in the browser. Checkout and catering prepare WhatsApp drafts for the visitor to review and send. There is no ordering or booking backend. Delivery settings, package prices and feedback are illustrative.

## Photography

Optimized WebP images are stored in `public/images`. Source details and licenses are available at `/photo-credits.html` and in `public/photo-credits.json`. Wikimedia source filenames and Pexels IDs are maintained in `scripts/photo-sources.json` and `scripts/pexels-sources.json`. The cheese hawawshi image is a representative stuffed-flatbread photograph of arayes. The casserole uses a representative beef stew photograph.

The PowerShell download scripts require network access and Windows System.Drawing. Run `node scripts/sync-expanded-menu.mjs` after changing Wikimedia source filenames in the expanded menu. For Pexels photos, set the source to null and add the ID and attribution to `scripts/pexels-sources.json`. After downloading JPEGs, run `node scripts/optimize-images.mjs` to generate WebP files. Once verified, remove the intermediate JPEGs from `public/images`. After updating source attribution, run `node scripts/build-credits.mjs` to regenerate the public credits.
