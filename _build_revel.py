"""
Builds revel.html (books, hobbies, then films, on one page) and every page in films/ and books/ from the lists below.

To reorder: move a block up or down. The page shows them in this order.
To add your opinion: fill in "take".
To add one: copy a block, put its picture in images/films/<slug>.jpg or images/books/<slug>.jpg.
To remove one: delete its block, its page in films/ or books/, and its picture.
To rename or reorder a hobby: edit HOBBIES. hobbies.js draws the widget with that key.
Then run:   python3 _build_revel.py
(GitHub Pages skips files starting with "_", so this script is never published.)
"""
import html, os

FILMS = [
    dict(slug="the-namesake", title="The Namesake", by="Mira Nair", year="2006",
         cast="Kal Penn, Tabu, Irrfan Khan",
         plot="A Bengali family settles in America, and their son grows up caught between two worlds. Based on Jhumpa Lahiri's novel.",
         take=""),
    dict(slug="dexter", title="Dexter", by="Series, created by James Manos Jr.", year="2006–2013",
         cast="Michael C. Hall, Jennifer Carpenter, David Zayas",
         plot="A Miami police blood-spatter analyst lives a double life as a serial killer who only hunts other killers.",
         take=""),
    dict(slug="the-social-network", title="The Social Network", by="David Fincher", year="2010",
         cast="Jesse Eisenberg, Andrew Garfield, Justin Timberlake",
         plot="The founding of Facebook, told through the lawsuits that followed it.",
         take=""),
    dict(slug="fight-club", title="Fight Club", by="David Fincher", year="1999",
         cast="Edward Norton, Brad Pitt, Helena Bonham Carter",
         plot="An insomniac office worker and a reckless soap salesman start an underground fight club that grows into something far more dangerous.",
         take=""),
    dict(slug="schindlers-list", title="Schindler's List", by="Steven Spielberg", year="1993",
         cast="Liam Neeson, Ralph Fiennes, Ben Kingsley",
         plot="A German businessman in occupied Poland saves more than a thousand Jewish workers from the Holocaust by keeping them in his factories.",
         take=""),
    dict(slug="nayak", title="Nayak: The Hero", by="Satyajit Ray", year="1966",
         cast="Uttam Kumar, Sharmila Tagore",
         plot="A matinee idol on an overnight train to Delhi opens up to a young journalist about his mistakes, fears and regrets.",
         take=""),
    dict(slug="gulaal", title="Gulaal", by="Anurag Kashyap", year="2009",
         cast="Raj Singh Chaudhary, Kay Kay Menon, Abhimanyu Singh",
         plot="A quiet law student in Rajasthan gets pulled into campus elections and a violent movement to bring back a Rajput kingdom.",
         take=""),
    dict(slug="ugly", title="Ugly", by="Anurag Kashyap", year="2014",
         cast="Rahul Bhat, Ronit Roy, Tejaswini Kolhapure",
         plot="A young girl goes missing in Mumbai, and the adults around her care more about what they can gain from it than about finding her.",
         take=""),
    dict(slug="laal-rang", title="Laal Rang", by="Syed Ahmad Afzal", year="2016",
         cast="Randeep Hooda, Akshay Oberoi, Piaa Bajpai",
         plot="Two friends in Haryana get pulled into the illegal trade of blood stolen from blood banks.",
         take=""),
    dict(slug="dev-d", title="Dev.D", by="Anurag Kashyap", year="2009",
         cast="Abhay Deol, Mahie Gill, Kalki Koechlin",
         plot="A modern, drug-soaked retelling of Devdas, set in Punjab and Delhi.",
         take=""),
    dict(slug="that-girl-in-yellow-boots", title="That Girl in Yellow Boots", by="Anurag Kashyap", year="2011",
         cast="Kalki Koechlin, Naseeruddin Shah, Prashant Prakash",
         plot="A young British woman comes to Mumbai to find the father she never knew, and survives the city while she searches.",
         take=""),
    dict(slug="shagird", title="Shagird", by="Tigmanshu Dhulia", year="2011",
         cast="Nana Patekar, Mohit Ahlawat, Anurag Kashyap",
         plot="A corrupt Delhi police officer takes a young recruit under his wing and shows him how the city really works.",
         take=""),
    dict(slug="tirangaa", title="Tirangaa", by="Mehul Kumar", year="1993",
         cast="Raaj Kumar, Nana Patekar, Varsha Usgaonkar",
         plot="An army brigadier and a hot-headed police inspector join forces to stop a terrorist plot.",
         take=""),
    dict(slug="salaam-bombay", title="Salaam Bombay!", by="Mira Nair", year="1988",
         cast="Shafiq Syed, Hansa Vithal, Nana Patekar",
         plot="A boy abandoned by a travelling circus ends up on the streets of Bombay, trying to earn enough to go home.",
         take=""),
    dict(slug="nuremberg", title="Nuremberg", by="James Vanderbilt", year="2025",
         cast="Russell Crowe, Rami Malek, Michael Shannon",
         plot="Before the Nuremberg trials, a U.S. Army psychiatrist is assigned to assess Hermann Göring and other captured Nazi leaders. Based on Jack El-Hai's book The Nazi and the Psychiatrist.",
         take=""),
    dict(slug="the-triplets-of-belleville", title="The Triplets of Belleville", by="Sylvain Chomet", year="2003",
         cast="Béatrice Bonifassi, Lina Boudreau, Michel Robin",
         plot="When her cyclist grandson is kidnapped during the Tour de France, Madame Souza sets out with their dog Bruno to find him, helped by three aging music-hall singers. Animated, with almost no dialogue.",
         take=""),
    dict(slug="oppenheimer", title="Oppenheimer", by="Christopher Nolan", year="2023",
         cast="Cillian Murphy, Emily Blunt, Robert Downey Jr.",
         plot="The physicist J. Robert Oppenheimer leads the race to build the first atomic bomb, then faces what he has made and a hearing that turns on him. Based on the biography American Prometheus.",
         take=""),
]

BOOKS = [
    dict(slug="the-brothers-karamazov", title="The Brothers Karamazov", by="Fyodor Dostoevsky", year="1880",
         about="Three brothers and their dissolute father are pulled toward a murder, and into Dostoevsky's deepest arguments about faith, doubt and freedom.",
         take=""),
    dict(slug="crime-and-punishment", title="Crime and Punishment", by="Fyodor Dostoevsky", year="1866",
         about="A poor former student in St Petersburg kills a pawnbroker to test a theory about extraordinary men, then has to live with what he has done.",
         take=""),
    dict(slug="demons", title="Demons", by="Fyodor Dostoevsky", year="1872",
         about="A circle of young radicals in a provincial Russian town plots revolution, and their nihilism ends in murder. Also published as The Possessed and Devils.",
         take=""),
    dict(slug="white-nights", title="White Nights", by="Fyodor Dostoevsky", year="1848",
         about="A lonely dreamer meets a young woman on the streets of St Petersburg, and over four summer nights he falls in love.",
         take=""),
    dict(slug="sapiens", title="Sapiens", by="Yuval Noah Harari", year="2011",
         about="A history of humankind, from foraging bands to empires and capitalism, built around the shared stories that let strangers cooperate.",
         take=""),
    dict(slug="1984", title="1984", by="George Orwell", year="1949",
         about="In a state that watches everyone and rewrites the past, a minor official named Winston Smith starts to think for himself, and falls in love.",
         take=""),
    dict(slug="the-stranger", title="The Stranger", by="Albert Camus", year="1942",
         about="Meursault, a detached clerk in Algiers, kills a man on a sunlit beach, and is judged as much for not weeping at his mother's funeral as for the crime.",
         take=""),
]

HOBBIES = [  # (widget in hobbies.js, name shown on it)
    ("coffee", "Coffee"),
    ("bike", "Biking"),
    ("food", "Food"),
    ("pets", "Pets"),
    ("sail", "Sailing"),
    ("archery", "Archery"),
    ("printer", "Building"),
    ("ideas", "Philosophy"),
    ("thrift", "Thrifting"),
    ("solder", "Electronics"),
]

ROOT = os.path.dirname(os.path.abspath(__file__))
e = html.escape


def head(title, up, wide=False):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} · Shreshta Sinha</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{up}style.css">
</head>
<body>
<div class="wrap{' wide' if wide else ''}">
  <aside class="side"><nav>
    <a href="{up}index.html">About</a>
    <a href="{up}experience.html">Work</a>
    <a href="{up}revel.html" class="on">Revel</a>
    <a href="{up}blog.html">Blog</a>
    <a href="{up}photography.html">Photography</a>
    <a href="{up}brain.html">My brain</a>
    <a href="{up}stillpine.html">Stillpine</a>
  </nav></aside>
"""


TAIL = "</div>\n</body>\n</html>\n"


def picture(x, folder, prefix, cls):
    kind = "poster" if folder == "films" else "cover"
    return f'<img class="{cls}" src="{prefix}images/{folder}/{x["slug"]}.jpg" alt="{e(x["title"])} {kind}">'


def section(name, folder, entries):
    """One titled grid on revel.html, in the order of the list."""
    items = "\n".join(f"""      <a class="poster" href="{folder}/{x['slug']}.html">
        {picture(x, folder, "", "poster-img")}
        <b>{e(x['title'])}</b>
      </a>""" for x in entries)
    return f"""    <section>
      <h2>{name}</h2>
      <div class="posters">
{items}
      </div>
    </section>
"""


def hobbies():
    cards = "\n".join(f"""        <article class="hb" id="hb-{w}" data-w="{w}"><header><b>{e(name)}</b></header><div class="hb-art"></div><p class="hb-say" aria-live="polite"></p></article>""" for w, name in HOBBIES)
    return f"""    <section id="hobbies">
      <h2>Hobbies</h2>
      <div class="hobbies">
{cards}
      </div>
    </section>
"""


def pages(folder, entries):
    """One page per film or book."""
    os.makedirs(os.path.join(ROOT, folder), exist_ok=True)
    for i, x in enumerate(entries):
        prev_, next_ = entries[i - 1], entries[(i + 1) % len(entries)]
        take = e(x["take"]) if x["take"] else '<span class="quiet">Coming soon.</span>'
        cast = f'\n        <p class="quiet">{e(x["cast"])}</p>' if x.get("cast") else ""
        with open(os.path.join(ROOT, folder, x["slug"] + ".html"), "w") as out:
            out.write(head(x["title"], "../") + f"""
  <main class="film">
    <a class="back" href="../revel.html">← Revel</a>
    <div class="film-top">
      {picture(x, folder, "../", "big")}
      <div>
        <h1>{e(x['title'])}</h1>
        <p class="quiet">{e(x['by'])} · {x['year']}</p>{cast}
      </div>
    </div>

    <p>{e(x.get('plot') or x['about'])}</p>

    <h2>My take</h2>
    <p>{take}</p>

    <nav class="pager">
      <a class="u" href="{prev_['slug']}.html">← {e(prev_['title'])}</a>
      <a class="u" href="{next_['slug']}.html">{e(next_['title'])} →</a>
    </nav>
  </main>
""" + TAIL)


def build():
    with open(os.path.join(ROOT, "revel.html"), "w") as out:
        out.write(head("Revel", "", wide=True) + """
  <!-- This page is generated by _build_revel.py. Edit the lists there, then run it. -->
  <main class="revel">
    <h1>Revel</h1>
""" + section("Books", "books", BOOKS) + hobbies() + section("Film Favorites", "films", FILMS)
            + "  </main>\n" + TAIL.replace("</body>", '<script src="hobbies.js" defer></script>\n</body>'))
    pages("films", FILMS)
    pages("books", BOOKS)
    print(f"built revel.html, {len(FILMS)} film pages and {len(BOOKS)} book pages")


if __name__ == "__main__":
    build()
