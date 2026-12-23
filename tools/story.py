#!/usr/bin/env python3
"""Turn a story Markdown file into a free-story page for the site.

Usage: python3 tools/story.py STORY.md AUTHOR-SLUG BODY-CLASS

Writes AUTHOR-SLUG/<story-slug>/index.html. The Markdown is kept simple:
  # Title
  *by Author Name*
  *An italic opening note from the author.*   (optional, shown as a side note)
  > quoted lines, with `code`                 (an epigraph; a last short line is its source)
  paragraphs with *italic* and **bold**
  ---                                          (section break)
  the paragraph after the last --- is the closing note about the book
"""
import html, re, sys, pathlib


def quotes(t):
    t = re.sub(r"(\w)'(\w)", r"\1’\2", t).replace("'", "’")
    t = re.sub(r'(^|[\s(\[])"', r"\1“", t)
    return t.replace('"', "”")


def inline(t):
    t = html.escape(t, quote=False)
    codes = []
    t = re.sub(r"`([^`]+)`", lambda m: codes.append(m.group(1)) or f"\x00{len(codes)-1}\x00", t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", t)
    t = quotes(t)
    return re.sub(r"\x00(\d+)\x00", lambda m: f"<code>{codes[int(m.group(1))]}</code>", t)


def blockquote(b):
    lines = [re.sub(r"^>\s?", "", l) for l in b.splitlines()]
    paras = [p.strip() for p in "\n".join(lines).split("\n\n") if p.strip()]
    inner = "".join(f"<p>{inline(p)}</p>" for p in paras)
    return f'    <blockquote class="story-epigraph">{inner}</blockquote>'


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def main(src, author_slug, body_class):
    blocks = [b.strip() for b in pathlib.Path(src).read_text().strip().split("\n\n") if b.strip()]
    title = blocks.pop(0).lstrip("# ").strip()
    author = blocks.pop(0).strip("*").removeprefix("by ").strip()
    out = []
    if re.fullmatch(r"\*[^*]+\*", blocks[0]):
        out.append(f'    <p class="story-note">{inline(blocks.pop(0)[1:-1])}</p>')
    last_break = max(i for i, b in enumerate(blocks) if b == "---")
    for i, b in enumerate(blocks):
        if b.startswith(">"):
            out.append(blockquote(b))
        elif b == "---":
            out.append("    <hr>")
        elif i > last_break:
            out.append(f'    <p class="story-end">{inline(b)}</p>')
        else:
            out.append(f"    <p>{inline(b)}</p>")
    story_slug = slugify(title)
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)} · {html.escape(author)} · Pug de Plume</title>
<meta name="description" content="{html.escape(title)}: a short story by {html.escape(author)}, free to read.">
<link rel="icon" href="/favicon.png">
<link rel="stylesheet" href="/style.css">
</head>
<body class="{body_class}">
<header class="site"><div class="wrap"><a href="/"><img src="/images/pugplume-logo.svg" alt="" width="36" height="36">Pug de Plume</a></div></header>
<main class="wrap">
  <article class="story">
    <p class="kicker">A short story</p>
    <h1>{html.escape(title)}</h1>
    <p class="byline">by <a href="/{author_slug}/">{html.escape(author)}</a></p>
{chr(10).join(out)}
  </article>
  <p class="story-back"><a href="/{author_slug}/">More from {html.escape(author)}</a></p>
</main>
<footer><a href="/">Pug de Plume</a> · &copy; 2026</footer>
</body>
</html>
"""
    dest = pathlib.Path(author_slug) / story_slug / "index.html"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(page)
    print(dest)


if __name__ == "__main__":
    main(*sys.argv[1:4])
