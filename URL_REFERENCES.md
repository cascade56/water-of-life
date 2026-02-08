# URL & Domain References

Quick reference for switching from localhost to wateroflife.tech.

## No localhost references found

The project uses only relative paths (e.g. `/library`, `/shop`, `/api/blog/...`),
so no localhost-to-domain swaps are needed for internal navigation.

## External URLs (no changes needed)

- `app/globals.css:5-6` — Google Fonts imports
- `content/blogs/water-technology.txt` — YouTube and academic hyperlinks (7 links)
- `content/blogs/Testimonials & How-To.txt:163` — Princeton noosphere link
- `components/BlogRenderer.tsx:92` — helper that adds `https://` prefix to blog links

## Email references

- `app/library/page.tsx:92` — `inochwyss@proton.me` (clipboard copy)
- `app/shop/page.tsx:515` — `inochwyss@proton.me` (disclaimer text)

## Metadata to update for production

- `app/layout.tsx:5-6` — site title & description (currently "Water of Life" / "Arcane Technologies - Water of Life")
- `package.json:2` — project name (currently "water-of-life")

## When deploying to wateroflife.tech

No code changes are required for internal routing. Next.js uses relative paths automatically.
If you need to add a canonical URL, sitemap, or Open Graph tags, update `app/layout.tsx`.
