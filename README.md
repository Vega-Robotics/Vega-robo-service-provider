# Vega Robotics Pvt. Ltd. - Company Website

A premium, light-themed, fully responsive company website built with **only HTML5, CSS3 and vanilla JavaScript** (no frameworks, no build step).

## Run locally

Open `index.html` in any modern browser, or serve the folder:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

Fonts (Inter, Manrope) load from Google Fonts; the site falls back to system fonts when offline.

## Structure

```
vega-robotics/
├── index.html
├── css/style.css
├── js/script.js
├── assets/
│   ├── images/team/      <- member-1.jpg, member-2.jpg, member-3.jpg
│   ├── projects/         <- optional real project screenshots
│   └── icons/favicon.svg <- placeholder favicon
└── README.md
```

## What you need to fill in

Everything below is marked in the page with a highlighted `[PLACEHOLDER]` and nothing has been invented.

| Item | Where |
|------|-------|
| Team names and designations (3 cards) | `index.html`, section `#about` |
| Team photos | Save as `assets/images/team/member-1.jpg`, `member-2.jpg`, `member-3.jpg` (square, about 480x480). Until then, a neutral icon shows. |
| Official email and phone | `index.html`, section `#contact` and the footer |
| Social links (LinkedIn, GitHub, others) | Search `data-placeholder` in `index.html`, replace `href="#"` with the real URL and delete the `data-placeholder` attribute. Copy an `<a class="social">` to add more networks. |
| Open Graph image and URL | `<head>` of `index.html` (`assets/images/og-image.jpg`, 1200x630) |
| Favicon | Replace `assets/icons/favicon.svg` with your logo |

## Editing content

All text lives directly in `index.html`. Project popup content is in the hidden `<div class="project-detail">` inside each project article.

## Project visuals

The phone and browser mockups are built in HTML/CSS as UI illustrations, with no real data on them. To use real screenshots, put the images in `assets/projects/` and replace the contents of the `.phones` / `.browser` element in the matching `.project-visual` with an `<img>` tag.

## Connecting the contact form

The form validates on the frontend only. **Until it is connected, it does not claim that anything was sent.**

1. Create an endpoint (Formspree, Web3Forms, EmailJS-style REST endpoint, or your own API).
2. Set it on the form: `<form id="contact-form" data-endpoint="https://your-endpoint">`
3. The script POSTs JSON (`name`, `email`, `company`, `service`, `budget`, `message`) and shows a success message only after the server answers with an OK status. A hidden honeypot field is included for basic spam protection.

## Design tokens

Colors, radii, shadows and fonts are CSS variables at the top of `css/style.css`.

## Accessibility and performance

- Respects `prefers-reduced-motion` (animations, tilt and parallax are disabled).
- Semantic landmarks, skip link, keyboard-friendly menu, accordion and modal (native `<dialog>`).
- Scroll animations use `IntersectionObserver`; mouse effects only run on devices with a fine pointer.
- No images or libraries to download; icons are an inline SVG sprite.
