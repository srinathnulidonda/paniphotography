<!-- README.md -->
<div align="center">

<img src="public/branding/logo.png" alt="Pani Photography" width="280" />

**Storytelling. Real Emotions.**

Portrait, fashion and architecture photography portfolio based in Hyderabad.

[![Live Site](https://img.shields.io/badge/VIEW_LIVE_SITE-paniphotography.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://paniphotography.vercel.app)


![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![CSS Modules](https://img.shields.io/badge/CSS-Modules-1572B6?style=flat-square&logo=css3&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

[![Features](https://img.shields.io/badge/Features-1a1a1a?style=for-the-badge)](#features)
[![Getting started](https://img.shields.io/badge/Getting_started-1a1a1a?style=for-the-badge)](#getting-started)
[![Customize](https://img.shields.io/badge/Customize-1a1a1a?style=for-the-badge)](#customize)
[![Structure](https://img.shields.io/badge/Structure-1a1a1a?style=for-the-badge)](#project-structure)
[![SEO](https://img.shields.io/badge/SEO-1a1a1a?style=for-the-badge)](#seo)
[![Contact](https://img.shields.io/badge/Contact-1a1a1a?style=for-the-badge)](#contact)

</div>


<h3 id="features">Features</h3>

| Feature | Details |
| :--- | :--- |
| **Highlights** | A curated masonry grid with album filters |
| **Portfolio** | Browse by album, with a justified gallery layout |
| **Lightbox** | Keyboard, swipe and focus-trap support |
| **Light and dark theme** | Follows the system setting, with a manual toggle |
| **Contact form** | Opens a ready-to-send email or WhatsApp message |
| **Responsive** | Floating mobile navigation and touch-friendly controls |
| **Accessible** | Skip link, ARIA labels, reduced-motion support |
| **SEO** | Structured data, image sitemap, Open Graph, manifest |

<details>
<summary><h2 id="tech-stack" style="display:inline-block;margin:8px 0;padding:0;border:0">Tech stack</h2></summary>



| Layer | Choice |
| :--- | :--- |
| **Framework** | Next.js (App Router) with React |
| **Language** | TypeScript |
| **Styling** | CSS Modules and global CSS variables |
| **Fonts** | Instrument Serif and Manrope via `next/font` |
| **Hosting** | Vercel |

</details>

<details>
<summary><h2 id="getting-started" style="display:inline-block;margin:8px 0;padding:0;border:0">Getting started</h2></summary>



```bash
# install dependencies
npm install

# start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
# production build
npm run build
npm run start
```

</details>

<details>
<summary><h2 id="customize" style="display:inline-block;margin:8px 0;padding:0;border:0">Customize</h2></summary>



| What | Where |
| :--- | :--- |
| Site name, title, description, keywords | `src/config/site.ts` |
| Email, Instagram, WhatsApp, city | `src/config/site.ts` |
| Shoot types in the contact form | `src/config/site.ts` |
| Photos, titles, alt text | `src/data/photos.ts` |
| About text and pillars | `src/data/about.ts` |
| Colors and theme tokens | `src/app/globals.css` |

**Add a photo**

1. Put the image in `public/images/albums/<album>/`.
2. Import it and add an entry in `src/data/photos.ts`.
3. Add `highlight: true` to show it in the Highlights section.

Albums are built automatically from each photo's `album` value.

</details>

<details>
<summary><h2 id="project-structure" style="display:inline-block;margin:8px 0;padding:0;border:0">Project structure</h2></summary>



```
src/
├── app/                 layout, page, robots, sitemap, manifest
├── components/
│   ├── gallery/         AlbumCard, PhotoCard, PhotoGrid, JustifiedGallery, Lightbox
│   ├── layout/          Navbar, Footer
│   ├── sections/        Hero, SelectedWork, Portfolio, About, Contact
│   └── ui/              Button, ChipGroup, Toast, ThemeToggle, and more
├── config/              fonts and site settings
├── data/                photos, albums, about
├── hooks/               useLightbox, useScrolledPast
├── lib/                 contact, justify, structuredData, utils
└── types/               gallery types
public/
├── branding/            logos and favicon
└── images/              hero, about, albums, og-image
```

</details>

<details>
<summary><h2 id="seo" style="display:inline-block;margin:8px 0;padding:0;border:0">SEO</h2></summary>



- Metadata, canonical URL, Open Graph and Twitter cards
- Linked JSON-LD graph: WebSite, WebPage, Person, ProfessionalService, ImageGallery
- Image sitemap, `robots.txt` and web manifest
- Geo tags and `en-IN` language targeting

**Environment variables**

All are optional. Add them in Vercel under **Settings → Environment Variables**.

| Variable | Purpose |
| :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Custom domain, if you add one later |
| `GOOGLE_SITE_VERIFICATION` | Google Search Console verification |
| `BING_SITE_VERIFICATION` | Bing Webmaster verification |

</details>

<div align="center">

<a id="contact"></a>



**Chakrapani** · Hyderabad, Telangana


[![Instagram](https://img.shields.io/badge/Instagram-@pani__photography-000000?style=for-the-badge&logo=instagram&logoColor=white)](https://instagram.com/pani_photography)
[![Email](https://img.shields.io/badge/Email-chakrapanireddy180@gmail.com-000000?style=for-the-badge&logo=gmail&logoColor=white)](mailto:chakrapanireddy180@gmail.com)

© Pani Photography. All photographs and branding are all rights reserved.

</div>