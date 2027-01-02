# Muhammad Sufyan, portfolio

Plain HTML, CSS and JavaScript. No install and no build step: open `index.html` in a browser.

## Files

- `index.html`: the portfolio page
- `css/style.css`: everything the portfolio page looks like
- `css/base.css`: colours, font, buttons, form fields and the top bar for the three tools in `projects/`
- `js/main.js`: phone menu, order demo, contact form and footer
- `projects/`: sample clothing shop, sample restaurant website, budget tracker, contrast checker and focus timer, each with its own HTML, CSS and JavaScript
- `images/work/`: project screenshots. Files with `small` in the name are shown on phones
- `fonts/`: Archivo, used by the portfolio and the tools, with its licence

## Common changes

- **Change the email:** search for `mailto:` in `index.html` and change both the link and the text.
- **Contact form:** messages go to the Formspree address in the `<form>` in `index.html`.
- **Change colours:** edit the values under `:root` in `css/style.css`. The tools use the same colours in `css/base.css`, plus one green. Karara and Thand have their own colours there too.
- **Change the order demo:** edit the dishes in the Karara section of `index.html`.
- **Add a project:** for a small project, copy one `<article>` in the tools part of `index.html`. A big project gets its own section and colours, like Karara and Thand.
- **Add a CV:** follow the note in the About section of `index.html`.

## Online

The site runs on GitHub Pages at https://muhammadsufyannn1.github.io. Every change pushed to the `main` branch goes live, usually within a few minutes.

## Search engines

- Titles, descriptions, share cards and structured data are in the `<head>` of each page.
- `sitemap.xml` lists the pages and `robots.txt` points to it. Add new project pages to the sitemap.
- If the site moves to a new address, replace `https://muhammadsufyannn1.github.io/` in every HTML file, `sitemap.xml` and `robots.txt`.
