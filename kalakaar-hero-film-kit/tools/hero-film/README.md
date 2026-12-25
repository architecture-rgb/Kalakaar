# Kalakaar hero film

12 s, 16:10, silent. Lives in `tools/hero-film/` at the repo root.

Needs Node 20+, ffmpeg, and Python 3 with Pillow and numpy.

    cd tools/hero-film
    npm install
    npx playwright install chromium
    npm run stills    # build/contact-sheet.jpg, a quick visual check
    npm run render    # build/kalakaar-film.mp4 and poster
    npm run preview   # prints a local URL to watch it live

Timing, text, colours and drawing geometry are all in `film.html`.
File size: `CRF=31 npm run render` for smaller, `CRF=27` for sharper.
