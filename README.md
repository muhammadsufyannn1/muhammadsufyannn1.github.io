# Muhammad Sufyan, portfolio

Plain HTML, CSS and JavaScript. No install and no build step: open `index.html` in a browser.

## Files

- `index.html`: the portfolio page
- `css/base.css`: colours, font, buttons and form fields, shared by every page
- `css/style.css`: the portfolio layout
- `js/main.js`: contact form, email, header and footer
- `projects/`: sample clothing shop, sample restaurant website, budget tracker, contrast checker and focus timer, each with its own HTML, CSS and JavaScript
- `images/`: project screenshots
- `fonts/`: the Archivo font and its licence

## Common changes

- **Change the email:** search for `mailto:` in `index.html` and change both the link and the text.
- **Contact form:** messages go to the Formspree address in the `<form>` in `index.html`.
- **Change colours:** edit the values under `:root` in `css/base.css`.
- **Add a project:** copy one `<article>` in the Work section of `index.html`.

## Online

The site runs on GitHub Pages at https://muhammadsufyannn1.github.io. Every change pushed to the `main` branch goes live, usually within a few minutes.

## Search engines

- Titles, descriptions, share cards and structured data are in the `<head>` of each page.
- `sitemap.xml` lists the pages and `robots.txt` points to it. Add new project pages to the sitemap.
- If the site moves to a new address, replace `https://muhammadsufyannn1.github.io/` in every HTML file, `sitemap.xml` and `robots.txt`.
