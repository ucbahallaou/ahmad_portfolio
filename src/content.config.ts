import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * One markdown file under src/content/projects/ = one project on the site.
 * Filename (minus .md) becomes the URL slug: my-project.md -> /work/my-project
 * Files starting with "_" are ignored (use for drafts/templates).
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    // One-liner shown on cards and list pages.
    summary: z.string(),
    category: z.enum([
      'software',
      'data-engineering',
      'data-science',
      'analytics',
      'business-intelligence',
    ]),
    tags: z.array(z.string()).default([]),
    stack: z.array(z.string()).default([]),
    // Used for sorting; year is shown on cards.
    date: z.coerce.date(),
    // Featured projects appear on the homepage.
    featured: z.boolean().default(false),
    // Lower = earlier within a list. Ties broken by date desc.
    order: z.number().default(99),
    // Path under /public, e.g. "/images/claims-app/cover.png".
    // When absent, a generated line-art cover is used based on coverArt.
    cover: z.string().optional(),
    // Optional override for the big image at the top of the project page
    // (e.g. an architecture diagram), while the card keeps `cover`/`coverArt`.
    hero: z.string().optional(),
    // Motion hero: a video rendered instead of `hero`/`cover` at the top of the
    // project page. `loop: true` = ambient loop (autoplay, muted, no controls);
    // otherwise a feature video with controls (starts muted so autoplay works).
    // `poster` is required: without it the player renders a black rectangle
    // until enough video has buffered, which reads as a broken page.
    heroVideo: z
      .object({
        src: z.string(),
        poster: z.string(),
        loop: z.boolean().default(false),
      })
      .optional(),
    // Card video: plays muted while the card is hovered/focused. `cover` doubles
    // as its poster, so cards still render without JavaScript.
    coverVideo: z.string().optional(),
    coverArt: z.enum(['line', 'bars', 'scatter', 'network', 'flow', 'grid']).default('line'),
    gallery: z
      .array(
        z
          .object({
            src: z.string().optional(),
            // Video tile (mp4 path), rendered inline with controls, or as a
            // silent auto-looping demo when `loop` is set.
            video: z.string().optional(),
            poster: z.string().optional(),
            // Short product-feature loop: plays muted on repeat while on screen,
            // no controls. Use for 5-20s captures; leave off for longer films.
            loop: z.boolean().default(false),
            caption: z.string().optional(),
          })
          .refine((g) => g.src || g.video, { message: 'gallery item needs src or video' })
          .refine((g) => !g.video || Boolean(g.poster), {
            message: 'a gallery video needs a `poster`, or the tile renders black',
          })
      )
      .default([]),
    // The five-second version, shown as a strip at the top of the project page.
    glance: z
      .object({ what: z.string(), who: z.string(), why: z.string() })
      .optional(),
    // Live usage, shown on the card and in the project meta row,
    // e.g. "3 dealerships · 30+ staff" or "700+ staff daily".
    adoption: z.string().optional(),
    // Outcome numbers shown big on the project page, e.g. {value: "78%", label: "fewer manual touches"}
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    links: z
      .object({
        github: z.string().optional(),
        live: z.string().optional(),
        docs: z.string().optional(),
      })
      .default({}),
    // Optional iframe URL (e.g. a Power BI publish-to-web demo report).
    embed: z.string().optional(),
    // Workplace projects: shows a "details abstracted" note on the page.
    confidential: z.boolean().default(false),
    draft: z.boolean().default(false),
  })
    // A card with `coverVideo` uses `cover` as its poster frame. Without one the
    // tile is a black rectangle until the visitor happens to hover it.
    .refine((d) => !d.coverVideo || Boolean(d.cover), {
      message: 'coverVideo requires `cover` (its poster frame), or the card renders black',
      path: ['cover'],
    }),
});

export const collections = { projects };
