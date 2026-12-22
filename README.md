# Personal site

Plain HTML/CSS. No build step. Hosted on GitHub Pages.

- `index.html` is the About page (and the homepage).
- `books.html`, `films.html`, `blog.html` are the other pages. Look for `<!-- EDIT -->` comments.
- `style.css` has the colors at the top under `:root`.
- `posts/` holds one HTML file per blog post. Copy `siliguri.html` to start a new one.
- `about.html` and `work.html` just forward old links (to the homepage and Work).
- `experience.html` is Work: logos of the labs and ventures. Logos live in `images/logos/`; places without one show an empty box. `experience.js` draws the neurons in the background.
- `experience/` holds pages opened from Work (Heltzer, Biotech GTM). Heltzer's photos are in `images/heltzer/`; `viewer.js` opens them full screen. `flow.js` fits the Biotech GTM flowchart to the page.
- `brain.html` is My brain: a 3D model of my brain you can turn. `brain.js` draws `models/brain.glb` with three.js (loaded from a CDN).

- `hobbies.html` is Hobbies: one small widget per hobby. `hobbies.js` draws and runs them.
- `lamplight.html` is the typewriter, opened by the Typewrite button on About. Pages are saved in the visitor's own browser.
- `_build_books.py` does the same for Books.
- `_build_films.py` holds the ranked film list. Reorder or edit it, then run `python3 _build_films.py` to rebuild the Films pages.
