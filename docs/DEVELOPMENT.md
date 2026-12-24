# Developer Setup & Dependencies

This project is a static Jekyll site deployed to GitHub Pages via a custom
GitHub Actions workflow (not the native Pages Jekyll build), which is what
lets us use plugins outside GitHub's built-in plugin whitelist.

If you're here to add or edit a post, you almost certainly don't need
most of this document — start with the next section. The full local
development environment (further down) is only needed to preview the
site locally before pushing; everything about writing and organizing
posts works without it.

## Adding a post from a lightweight machine (no dev setup)

Everything under "Local development environment" (further down this
document — `rbenv`, Bundler, the Jekyll gem, `vendor/bundle`) exists only
so you can *preview the site locally* before pushing. The actual site
build and deploy happens automatically on GitHub's servers (see
`docs/GITHUB_ACTIONS.md`) every time you push to `main` — so a smaller
machine that can just edit text, organize files, and run one Ruby script
is enough to add real posts.

### What that machine actually needs

- **Ruby** — any reasonably modern version (3.x). It does *not* need to
  match the exact pinned `3.4.10`, and it does not need `rbenv` — the
  scaffolding scripts (`script/new_post.rb`, `script/edit_post.rb`) only
  use Ruby's built-in standard library, no gems, so there's nothing to
  `bundle install`.
- **git** — to save your new post and PDF and send them to GitHub.
- **`poppler-utils`** — **required for any post with a PDF.** It provides
  two tools the script uses: `pdfinfo`, which reads the PDF's page count
  (stored as `pages:` in the post and summed into the PDF/page totals on
  the homepage), and `pdftoppm`, which renders the cover-image thumbnail.
  Without `pdfinfo` the script refuses to add the PDF rather than write a
  post with no page count, which would quietly throw the homepage totals
  off. (`pdftoppm` alone is still soft: if just that is missing the
  script warns and skips the thumbnail.) Text-only posts don't need it.
- A plain text editor (anything — Notepad, TextEdit, VS Code, `nano`,
  whatever's on hand).

On a fresh Ubuntu/Debian machine, that's just:

```bash
sudo apt update
sudo apt install -y ruby-full git poppler-utils
```

(`ruby-full` rather than bare `ruby` — Debian/Ubuntu sometimes splits
parts of Ruby's standard library into separate packages, and `ruby-full`
avoids having to figure out which ones; it's still a much smaller ask
than the full rbenv toolchain used to compile a pinned Ruby version from
source.)

You do **not** need to run `script/setup.sh`, install `rbenv`, or run
`bundle install` on this machine. You also won't be able to run
`bundle exec jekyll serve` to preview locally — see step 6 below for what
to do instead.

### Step-by-step: adding a new post

This walks through the whole process end to end, assuming no prior
experience with this project's tooling.

**1. Get the project folder onto the machine (only once, the first time).**

If it's not already there:

```bash
git clone git@github.com:SymbioticInTheory/SymbioticInTheory.github.io.git
cd SymbioticInTheory.github.io
```

If it's already there from before, just make sure it's up to date:

```bash
cd SymbioticInTheory.github.io
git pull
```

**2. Have your PDF ready somewhere on the machine (skip this if the post
doesn't need one — see step 4).**

It doesn't need to be inside the project folder — anywhere is fine (your
Downloads folder, Desktop, a USB drive, wherever). The script copies it
into the right place for you; you just need to know the file's path,
e.g. `~/Downloads/chem-lab-3.pdf`.

**3. Decide three things before you type the command:**

- **Title** — plain English, whatever you'd want as the post's heading.
  E.g. `"Lab Notebook, Week 3"`.
- **Topic** — think of this as which *folder/shelf* the note belongs on.
  It becomes part of the file path (`assets/pdfs/<topic>/`) and the post's
  URL. Look at `assets/pdfs/` to see topics already in use (e.g.
  `journal`) — reuse one of those if it fits, or invent a new one if it
  doesn't; the folder gets created automatically. Pick one topic per post.
  It can be **several words** — just put it in quotes, e.g.
  `--topic "Linear Algebra"`. See ["Multi-word category
  names"](#multi-word-category-names) for what happens to the spaces.
- **Tags** (optional) — unlike topic, a post can have *several* tags, and
  tags are for labels that cut *across* topics rather than defining a new
  shelf of their own. Example: a `midterm-review` tag could apply to notes
  from several different topics/classes, so it's a tag, not a topic.

**4. Run the scaffolding script.**

From inside the project folder:

```bash
ruby script/new_post.rb "Lab Notebook, Week 3" \
  --topic chemistry \
  --pdf ~/Downloads/chem-lab-3.pdf \
  --tags "lab-notes,week-3"
```

Leave off `--pdf` entirely for a text-only post (no scanned note, just
writing) — everything else about the process is the same, just without
the PDF/cover files and the embedded viewer. Leave off `--tags` if this
post doesn't need any. There's also an optional `--date 2026-07-15` if
you want a date other than today.

With a PDF, you'll see output like:

```
Created post:  _posts/2026-07-16-lab-notebook-week-3.md
Copied PDF to: assets/pdfs/chemistry/2026-07-16-lab-notebook-week-3.pdf
Cover image:   assets/pdfs/chemistry/2026-07-16-lab-notebook-week-3.png
```

Three new files now exist in the project folder — a text file (the post)
and two copies related to your PDF (the PDF itself, and a small preview
image of its first page). You don't need to touch the PDF or image
files again; everything from here happens in the text file.

(Without `--pdf`, you'll just see `Created post: ...` and a note that
it's a text-only post — there's no PDF or cover image to copy, just the
one file.)

**5. Open the new post file in your text editor and add context text.**

The file is at the path printed above, e.g.
`_posts/2026-07-16-lab-notebook-week-3.md`. Open it in whatever text
editor you like. You'll see something like this at the top — **don't
edit this part**, the script already filled it in correctly:

```
---
layout: pdf-post
title: "Lab Notebook, Week 3"
date: 2026-07-16
category: chemistry
tags: [lab-notes, week-3]
pdf: /assets/pdfs/chemistry/2026-07-16-lab-notebook-week-3.pdf
pages: 4
cover: /assets/pdfs/chemistry/2026-07-16-lab-notebook-week-3.png
---
```

(Without `--pdf`, this block is shorter — `layout: post` instead of
`layout: pdf-post`, and no `pdf:`/`pages:`/`cover:` lines.)

Below that block is a placeholder comment. Delete it and replace it with
a few sentences of plain English describing the note — this text appears
on the page above the embedded PDF (or, for a text-only post, it's simply
the whole page). It's normal writing; you don't need to know any special
syntax, though a few things work if you want them:

- A blank line between paragraphs starts a new paragraph.
- `**word**` makes a **word** bold.
- A line starting with `- ` makes a bullet point.

That's it — save the file when you're happy with it.

**6. Preview it (optional — only if this machine has the full dev setup).**

If this is a lightweight machine, you likely can't run
`bundle exec jekyll serve` (that needs the full setup further down this
doc). That's fine — skip straight to step 7 and check the *live* site a
minute or two after pushing instead of previewing locally first.

**7. Save your work and send it to GitHub.**

```bash
git add _posts assets/pdfs
git commit -m "Add Lab Notebook, Week 3"
git push
```

(`git add _posts assets/pdfs` stages both the new post file and the new
PDF/cover-image files — the two folders where `script/new_post.rb` put
everything.)

**8. Wait about a minute, then check the live site.**

Pushing to `main` automatically kicks off a build-and-deploy on GitHub's
servers (see `docs/GITHUB_ACTIONS.md` if you want the details) — nothing
further to run yourself. Visit https://symbioticintheory.github.io/ and
your new post should be there. If something looks wrong, go to the
**Actions** tab on GitHub to see whether the build failed and why (most
often a typo in the front matter block from step 5).

**Made a mistake?** For small things — a typo, a missing sentence — just
open the same `_posts/....md` file again, fix it, and repeat step 7
(`git add`, `git commit`, `git push`). For fixing tags or moving a post
to a different topic, use `script/edit_post.rb` instead of hand-editing —
see "Editing an existing post" below; it's the same kind of script as
`new_post.rb` and works on this same lightweight machine.

## Adding a new post (quick reference)

The condensed version of the walkthrough above, for anyone who already
knows this project's conventions:

```bash
ruby script/new_post.rb "Title Of The Note" \
  --topic calculus \
  --subcategory derivatives \
  --pdf ~/scans/notes.pdf \
  --tags "midterm-review,chapter-3" \
  --date 2026-07-15
```

(`--subcategory`, `--pdf`, `--tags`, and `--date` are all optional — omit
`--pdf` entirely for a text-only post; `--date` defaults to today if left
off; omit `--subcategory` unless you want the extra nesting level.)

To scaffold a post for **every PDF in a folder** in one go, use `--pdf-dir`
instead of `--pdf` — see
["Adding many posts at once"](#adding-many-posts-at-once-a-whole-folder-of-pdfs)
below for the full walkthrough.

This:
1. If `--pdf` was given, copies the source PDF to
   `assets/pdfs/<topic>/<date>-<slug>.pdf` (creating the topic folder if
   it's new).
2. If `--pdf` was given, reads the PDF's page count with `pdfinfo`
   (poppler-utils). This is **required** — if `pdfinfo` is missing or can't
   read the file, the post isn't created.
3. If `--pdf` was given, renders page 1 of the PDF to a cover thumbnail,
   `assets/pdfs/<topic>/<date>-<slug>.png`, via `pdftoppm` (poppler-utils
   — see "Local development environment" below). This thumbnail is used by
   the recent-posts feed, which is **currently paused** (the homepage now
   shows the category index instead — see "Homepage & navigation" below);
   the thumbnails are still generated so the feed can be switched back on
   without re-processing anything. If `pdftoppm` isn't installed, the
   script warns and continues without a cover rather than aborting.
4. Creates `_posts/<date>-<slug>.md` with front matter filled in. With
   `--pdf`: `layout: pdf-post`, `title`, `date`, `category`, `tags`,
   `pdf`, `pages`, and `cover` if a thumbnail was generated. Without `--pdf`:
   `layout: post` and just `title`, `date`, `category`, `tags` — a
   text-only post, same as the ones used to test the homepage feed
   during M2.
5. Leaves a placeholder in the post body for context text — write normal
   Markdown here. With `--pdf` it renders above the embedded PDF viewer;
   without it, it's simply the whole post.

**Topic hierarchy:** `--topic` is the post's primary category and, for
PDF posts, also doubles as the folder PDFs are organized under
(`assets/pdfs/<topic>/`), so the repo's file layout mirrors the site's
topic structure — browsable on disk, not just through generated
tag/category pages. Text-only posts don't have a PDF to organize on disk,
so `--topic` for those is just the category front-matter value. Use
`--tags` for anything that cuts across topics instead of inventing a new
topic per label.

`--subcategory` nests one level under the topic: files go to
`assets/pdfs/<topic>/<subcategory>/`, the post's URL becomes
`/<topic>/<subcategory>/...`, and the post's front matter switches from the
singular `category: <topic>` to a plural `categories: [<topic>, <sub>]`
list (which is what puts both levels in the URL). It's capped at one level
— there's no sub-subcategory. Every category and subcategory is browsable
on the site starting at the **homepage** (`/`) — see ["Browsing categories on the
site"](#browsing-categories-on-the-site) below.

## Multi-word category names

Topics and subcategories can be as many words as you like — quote them on
the command line:

```bash
ruby script/new_post.rb "Gram-Schmidt" \
  --topic "Linear Algebra" \
  --subcategory "Inner Product Spaces" \
  --pdf ~/scans/gram-schmidt.pdf
```

Two things come out of the name you type:

- a **slug** — lowercase and hyphenated (`linear-algebra`). This is the
  mechanical form, and it's what goes in the post's front matter, which
  means it's also what shows up in the URL and in the `assets/pdfs/` folder
  name. Keeping spaces out of those avoids `%20`-riddled links and file
  paths with spaces in them. Accented letters are folded to plain ones
  (`Poincaré` → `poincare`, `Strömgren` → `stromgren`) and any dash,
  including `–`, becomes a hyphen (`Work–Energy` → `work-energy`). Post
  titles are slugified the same way for their file names and URLs.
- a **display name** — exactly what you typed, `Linear Algebra`. This is
  what the site actually shows, everywhere a category appears as text.

So the command above produces:

```
front matter:  categories: [linear-algebra, inner-product-spaces]
on disk:       assets/pdfs/linear-algebra/inner-product-spaces/...
URL:           /linear-algebra/inner-product-spaces/2026/08/03/gram-schmidt/
site shows:    Linear Algebra / Inner Product Spaces
```

The display names live in **`_data/categories.yml`**, keyed by slug (and by
slug path, `"linear-algebra/inner-product-spaces"`, for subcategories):

```yaml
"linear-algebra": "Linear Algebra"
"linear-algebra/inner-product-spaces": "Inner Product Spaces"
```

`new_post.rb` and `edit_post.rb` append to this file the first time they see
a category, and **never overwrite an entry that's already there** — so if you
want to rename a category on the site without moving any files or changing
any URLs, edit that one line by hand and it sticks. (Conversely: passing a
different `--topic` capitalization to the scripts later won't change a name
already recorded; edit the file.)

A slug with no entry in the file still works — it just gets title-cased
(`linear-algebra` → "Linear Algebra"), which is why a hand-written post's
front matter doesn't need anything registered to display sensibly. Add an
entry when the automatic version isn't right, e.g. `"pdes"` → `"PDEs"`.

## Browsing categories on the site

The homepage (see "Homepage & navigation") lists just the **top-level
categories**, each as a link, with a post count
and its subcategory names underneath. Clicking one goes to
`/categories/<slug>/`, that category's own page, which shows:

1. the posts filed directly under the category (no subcategory), then
2. one section per subcategory, each with its posts.

A post's own page links its category back to `/categories/<slug>/`, and its
subcategory to that section (`/categories/<slug>/#<sub-slug>`).

Those per-category pages have no source file — `_plugins/category_pages.rb`
generates one for every category in use, on every build, straight from the
posts. Nothing to create or delete when you add or remove a category, and
nothing to keep in sync by hand. That plugin also assembles the two lookups
the templates use: `site.data.category_names` (slug → display name) and
`site.data.category_index` (the sorted list the index renders).

This is a *local* plugin in `_plugins/`, not a gem in the Gemfile. It works
because the GitHub Actions workflow runs `bundle exec jekyll build` itself
rather than using GitHub's native Pages Jekyll build, which would ignore
`_plugins/` entirely. Keep that in mind if the deploy method ever changes.

**Manual equivalent**, if you'd rather not run the script: for a PDF
post, place the PDF at `assets/pdfs/<topic>/<date>-<slug>.pdf`, create
`_posts/<date>-<slug>.md` with the same front matter fields by hand
(`layout: pdf-post`), and write the front matter's `pdf:` path to match
exactly where you put the file. Add `pages: <n>` with the PDF's page count
(`pdfinfo <pdf>` prints it) — the homepage totals are summed from this
field, so a post without it counts as zero pages. For a cover thumbnail, run
`pdftoppm -png -singlefile -f 1 -l 1 -scale-to 600 <pdf> <pdf-without-extension>`
and add a matching `cover:` front-matter field — optional. For a
text-only post, just create `_posts/<date>-<slug>.md` with
`layout: post` and no `pdf:`/`pages:`/`cover:` fields. Write the category as a slug
(`category: linear-algebra`, not `category: Linear Algebra`) and, if the
title-cased version isn't the name you want on the site, add a line for it
in `_data/categories.yml` — see ["Multi-word category
names"](#multi-word-category-names).

## Adding many posts at once (a whole folder of PDFs)

When you have a stack of scans that all belong to the same category — a
whole unit's worth of class notes, a batch of journal pages — you don't
have to run `new_post.rb` once per file. Point it at a **folder** with
`--pdf-dir` and it scaffolds one post per PDF in that folder in a single
run.

### The command

```bash
ruby script/new_post.rb \
  --topic calculus \
  --subcategory derivatives \
  --pdf-dir ~/scans/calc-unit-1/ \
  --tags "midterm-review"
```

Note there is **no title in quotes** here — that's the key difference from
the single-file command. In folder mode each post's title is generated
automatically from its PDF's filename, so a positional title would be
meaningless (there are many posts, not one) and is ignored if you pass one.

What each flag does in this mode:

- **`--pdf-dir <folder>`** (required for this mode) — the folder to read
  PDFs from. Only files ending in `.pdf` (or `.PDF`) are picked up;
  anything else in the folder is ignored. The folder is only *read* from —
  your originals are copied into the project, never moved or deleted. It is
  **not** recursive: PDFs in sub-folders are not included, only the ones
  directly in the folder you name.
- **`--topic <topic>`** (required, as always) — applied to *every* post in
  the batch. You can't give different topics to different files in one run;
  do a separate run per topic.
- **`--subcategory <sub>`** (optional) — likewise applied to every post in
  the batch, nesting them all under `<topic>/<sub>/`.
- **`--tags "a,b"`** (optional) — the same tag list is attached to every
  post in the batch.
- **`--date YYYY-MM-DD`** (optional) — every post in the batch is dated
  this day (defaults to today). All posts sharing a date is fine; they're
  still separate posts with distinct URLs.

`--pdf` (single file) and `--pdf-dir` (folder) are mutually exclusive —
pass one or the other, not both.

### Sub-folders are ignored — this is deliberate

`--pdf-dir` looks **only at the folder you name, one level deep**. It does
not descend into sub-folders, and a sub-folder is *not* treated as a
subcategory. This is intentional: the batch is designed to be one flat
folder → one topic/subcategory, so that every post in a run gets exactly
the `--topic`/`--subcategory` you passed, with no surprises inferred from
how the files happen to be arranged on disk.

Concretely, given this layout:

```
dir1/
├── note-a.pdf
├── note-b.pdf
└── subdir1/
    ├── note-c.pdf
    └── note-d.pdf
```

running:

```bash
ruby script/new_post.rb --topic mytopic --pdf-dir dir1/
```

creates posts for **`note-a.pdf` and `note-b.pdf` only**. `note-c.pdf` and
`note-d.pdf` inside `subdir1/` are ignored entirely — no posts, no warning,
nothing. The `subdir1` folder name has no effect on categorization either.

To publish the nested PDFs, run the script **again**, pointing `--pdf-dir`
straight at the sub-folder — and pass whatever topic/subcategory you want
*that* batch to have. For example, to make `subdir1` its own subcategory:

```bash
# first batch: the top-level PDFs
ruby script/new_post.rb --topic mytopic --pdf-dir dir1/

# second batch: the nested PDFs, filed under a subcategory
ruby script/new_post.rb --topic mytopic --subcategory subdir1 --pdf-dir dir1/subdir1/
```

Each folder is its own separate invocation with its own flags. There's no
single command that walks a whole tree and mirrors it into nested
categories — that's by design; do one run per folder.

### How filenames become titles

Each PDF's filename (minus the `.pdf` extension) is turned into a
human-readable title: separators become spaces and each word is
capitalized. For example:

| PDF filename | Generated post title |
|---|---|
| `gradient_descent-notes.pdf` | Gradient Descent Notes |
| `chain rule practice.pdf` | Chain Rule Practice |
| `IMG_0421.pdf` | Img 0421 |

So the titles are only as good as your filenames. Two ways to get clean
titles:

1. **Rename the PDFs before running** so their filenames read the way you
   want the titles to read (`u-substitution.pdf` → "U Substitution").
   Usually the least work overall.
2. **Fix them afterward** with `script/edit_post.rb --title "Better Title"`
   on the individual post (see the next section). `--title` only changes
   the displayed title, not the file or URL.

### What you'll see, and what it creates

For a folder of three PDFs you'll get output like:

```
Found 3 PDF(s) in /home/you/scans/calc-unit-1/
Category: calculus / derivatives

  + Gradient Descent Notes  ->  _posts/2026-08-07-gradient-descent-notes.md
  + Chain Rule Practice     ->  _posts/2026-08-07-chain-rule-practice.md
  + U Substitution          ->  _posts/2026-08-07-u-substitution.md

Done: 3 post(s) created, 0 skipped.
```

For **each** PDF it does exactly what the single-file command does — copies
the PDF into `assets/pdfs/<topic>/<subcategory>/`, records its page count,
renders a cover
thumbnail next to it (if `pdftoppm` is installed), and writes a
`_posts/<date>-<slug>.md` file with the front matter filled in. So a
three-PDF run creates roughly nine files (three posts, three PDFs, three
covers).

### If something in the folder can't be added

The batch is resilient: if one file can't be scaffolded — most commonly
because its generated name collides with a post that already exists (e.g.
you re-run the same folder twice, or two PDFs have names that reduce to the
same slug) — the script **skips just that file**, prints a `! Skipped ...`
warning explaining why, and keeps going with the rest. The closing summary
tells you how many succeeded and how many were skipped:

```
  ! Skipped chain-rule-practice.pdf: Post already exists: _posts/2026-08-07-chain-rule-practice.md
Done: 2 post(s) created, 1 skipped.
```

Nothing is half-written: a skipped file leaves no post, PDF, or cover
behind, so you can rename the offending file (or the existing post) and
re-run — the already-created posts are simply skipped the second time
around, and only the new one is added.

### After the batch

Same as any post: open each new `_posts/....md` file, replace the
placeholder comment in the body with your context text, then commit and
push all of them together:

```bash
git add _posts assets/pdfs
git commit -m "Add calculus derivatives notes (unit 1)"
git push
```

## Editing an existing post

`script/edit_post.rb` changes an already-published post's tags, title, or
topic, without you needing to hand-edit front matter or move PDF files
around yourself. Same deal as `new_post.rb` — zero gem dependencies, so it
works on the lightweight machine described above just as well as on a
full dev setup:

```bash
ruby script/edit_post.rb _posts/2026-07-16-lab-notebook-week-3.md \
  --tags "lab-notes,week-4" \
  --title "Lab Notebook, Week 4" \
  --topic biology \
  --subcategory cell-structure
```

Pass any combination of `--tags`, `--title`, `--topic`, `--subcategory` —
only what you pass gets changed. Your context text (the post body) is never
touched.

- **`--tags "a,b"`** replaces the post's tag list outright. Pass an empty
  string (`--tags ""`) to clear all tags.
- **`--title "New Title"`** only changes the displayed title — it does
  not rename the post's file, change its date, or change its URL.
- **`--topic new-topic`** *reorganizes* the post: if it has a PDF, the
  script moves the PDF (and its cover thumbnail, if it has one) into
  `assets/pdfs/<new-topic>/` and updates the front matter to match — the
  same layout `new_post.rb` would have created in the first place.
  **This changes the post's URL**, since the permalink includes its
  topic/category — the script prints a reminder when this happens. Posts
  with no PDF (plain text posts) just get relabeled; there's nothing on
  disk to move for those.
- **`--subcategory new-sub`** sets or changes the subcategory, relocating
  the PDF/cover into `assets/pdfs/<topic>/<new-sub>/` the same way — also a
  URL change. Pass `--subcategory ""` (empty string) to *remove* a
  subcategory, flattening the post back up to just its topic. Combine with
  `--topic` to move both at once.

`--topic` and `--subcategory` take multi-word names in quotes here too, and
register them in `_data/categories.yml` the same way `new_post.rb` does —
see ["Multi-word category names"](#multi-word-category-names).

Save and publish the change the same way as any other:

```bash
git add _posts assets/pdfs
git commit -m "Move Lab Notebook, Week 4 to biology"
git push
```

**Not covered by the script:** changing a post's date, or renaming its
file/URL slug. Both still need to be done by hand — edit the front
matter's `date:` field and rename the `_posts/...` file and its paired
PDF/cover files to match, keeping the `<date>-<slug>` pattern consistent
across all three.

## Homepage & navigation

The site's front page (`/`) is the **category index**, laid out by
`index.html` itself (front matter `wide: true`, which widens the page via a
`page-wide` body class). On screens 64rem and wider it's two columns:

**Left column**
1. **Title and totals** — PDF and page counts, split into *Notes* and
   *Tutoring*. These come from `site.data.archive_stats`, which
   `_plugins/category_pages.rb` computes by summing each post's `pages:`
   front matter (see "Adding a new post" — `new_post.rb` fills it in via
   `pdfinfo`). The tutoring split is by top-level category `tutoring`.
2. **Introduction and illustration** (illustration currently hidden; it is wrapped in a Liquid comment in `index.html`) — the prose in
   `_includes/archive-intro.html` and `assets/images/022.jpg`.
3. `{% include category-list.html homepage=true %}`, which renders:
   **featured dissertation** (the `dissertation` category, pulled out and
   shown first), the **main category list** (a category with a single post
   and no subcategories shows that post's title), and **tutoring** (pulled
   out and shown last between dividers).

**Right column** (`.home-aside`, no heading): one featured note, the
post with `featured: true` in its front matter: the shared
`_includes/post-meta.html` header (passed `post=` so the title becomes a
linked h2, and `hide_tags=true`), no description, and the PDF.js viewer from
`_includes/pdf-viewer.html`. To show a different post, move the `featured: true`
line to that post (only one should have it). The column is `position: sticky` and sized
to the window, with the viewer filling the height left under the header, so
it stays fully in view while the page scrolls. Below 64rem the page
collapses to one column: title, intro, featured note, categories. Styles are at the
end of `_sass/_home.scss`.

Without `homepage=true` the include renders just the plain list with a single
archive-wide total. Nothing currently uses that mode.

`/categories/` is no longer a page of its own: `categories.html` is a bare
redirect to `/`, kept so old links still land somewhere. Category pages'
"All categories" breadcrumb points at `/`.

**Search** (`/search/`, `search.html`) runs entirely in the browser.
`search.json` is a Liquid template that lists every post's title, category
names, tags and description at build time, so new posts are included
automatically; `assets/js/search.js` fetches it and ranks matches (title
first, then category and tags, then description). The search box in the
header submits to `/search/?q=...`. Text inside the scanned PDFs is not
searched.

The nav bar is **Home / Tags**, plus the search box. (There used to be an About page and a
Categories link; both are gone. The site title in the header comes from
`title:` in `_config.yml`.)

The site uses a single **dark theme** — the palette is the CSS custom
properties at the top of `_sass/_base.scss`. There's no light mode or
toggle.

The **recent-posts feed** (a reverse-chronological, paginated list of all
posts, the `home` layout in `_layouts/home.html`) is **currently not shown
anywhere** — the homepage used to be that feed, and it was retired in favor
of the category index. The pieces are left in place so it's easy to bring
back later:

- `_layouts/home.html` still exists (just unused).
- `jekyll-paginate` is still in the `Gemfile`, but its `paginate:` /
  `paginate_path:` settings in `_config.yml` are commented out, which is
  what disables it (the plugin is inert without them).

To restore the feed, uncomment those two `_config.yml` lines and give some
page the `home` layout (e.g. a `recent.html` with `layout: home`). Note
classic `jekyll-paginate` only paginates a root `index.html`; to paginate
the feed at any other path (like `/recent/`) you'd swap to
`jekyll-paginate-v2` — see the Gemfile-plugins note below.

## Local development environment

The rest of this document covers running the site locally — building it
yourself and previewing it at `http://localhost:4000` before pushing.
None of it is required just to add or edit posts (see above).

### Prerequisites

- Ruby (3.x) and Bundler

Ruby 3.0+ removed `webrick` from the standard library, and Jekyll's local
dev server depends on it, so it's listed explicitly in the Gemfile below.

Run `script/setup.sh` to perform all of the steps below in one shot — it's
idempotent (safe to re-run) and skips anything already installed. Run
`script/setup.sh --check` on its own to just report environment status
without installing anything. The manual steps are documented below for
reference / in case you'd rather run them by hand.

### System setup (Ubuntu/Debian)

Ubuntu's apt-provided Ruby lags well behind 3.x (e.g. 20.04 ships 2.7), so
install Ruby via **rbenv** instead of `apt install ruby-full` — it's the
virtualenv-equivalent for Ruby: a project-scoped interpreter version with
no sudo needed after the initial toolchain setup. Gems then go into a
project-local Bundler path, the equivalent of a venv for gems, instead of
a global gem install.

```bash
# 1. build toolchain rbenv/ruby-build need to compile Ruby from source
sudo apt update
sudo apt install -y git curl build-essential libssl-dev libreadline-dev \
  zlib1g-dev autoconf bison libyaml-dev libncurses5-dev libffi-dev libgdbm-dev \
  unzip poppler-utils
# (unzip is also used later for vendoring PDF.js, see below; poppler-utils
# provides pdfinfo and pdftoppm, which script/new_post.rb uses for each PDF's
# page count (required) and cover thumbnail)

# 2. rbenv + ruby-build
git clone https://github.com/rbenv/rbenv.git ~/.rbenv
# (older guides say to also run `cd ~/.rbenv && src/configure && make -C src`
# here to build an optional speedup extension — current rbenv versions build
# it automatically and print a deprecation notice if you run it manually, so
# it's skipped here)

echo 'export PATH="$HOME/.rbenv/bin:$PATH"' >> ~/.bashrc
echo 'eval "$(rbenv init - bash)"' >> ~/.bashrc
source ~/.bashrc

git clone https://github.com/rbenv/ruby-build.git ~/.rbenv/plugins/ruby-build

# 3. install a Ruby 3.x and scope it to this repo
rbenv install -l | tail        # see latest available versions
rbenv install 3.4.10           # newest stable 3.x; avoid 4.x until the gem
                                # ecosystem (native extensions especially)
                                # has caught up to the new major version

cd /path/to/SymbioticInTheory.github.io
rbenv local 3.4.10             # writes .ruby-version, scopes this dir to that Ruby

# 4. Bundler, installed into the project-local gem path (not global)
gem install bundler
bundle config set --local path 'vendor/bundle'   # gems land in ./vendor/bundle
```

Verify:

```bash
ruby -v      # should show the rbenv-installed 3.x, not the system Ruby
gem -v
```

### GitHub CLI (`gh`)

Not required to build or serve the site, but useful for working with this
repo's GitHub side (checking Actions run status/logs, PRs, issues) without
leaving the terminal — see `docs/GITHUB_ACTIONS.md`.

Ubuntu's default apt repos predate GitHub adding `gh` as a package there,
so `apt install gh` fails with "unable to locate package" out of the box.
Install from GitHub's own apt repository instead (their documented method,
not a workaround):

```bash
(type -p wget >/dev/null || (sudo apt update && sudo apt-get install wget -y)) \
	&& sudo mkdir -p -m 755 /etc/apt/keyrings \
	&& out=$(mktemp) && wget -nv -O$out https://cli.github.com/packages/githubcli-archive-keyring.gpg \
	&& cat $out | sudo tee /etc/apt/keyrings/githubcli-archive-keyring.gpg > /dev/null \
	&& sudo chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg \
	&& sudo mkdir -p -m 755 /etc/apt/sources.list.d \
	&& echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null \
	&& sudo apt update \
	&& sudo apt install gh -y
```

Verify:

```bash
gh --version
gh auth login    # one-time, needed before gh can act on your behalf
```

### Installing the project

```bash
bundle install       # installs Jekyll + all plugins from the Gemfile
bundle exec jekyll serve   # local dev server at http://localhost:4000
bundle exec jekyll build   # one-off static build into _site/
```

### Gemfile plugins

| Gem | Purpose |
|---|---|
| `jekyll` | Static site generator itself. |
| `webrick` | HTTP server used by `jekyll serve`; no longer bundled with Ruby 3+. |
| `jekyll-seo-tag` | Injects `<meta>`/Open Graph/Twitter Card tags per page from front matter, without hand-writing them. |
| `jekyll-sitemap` | Auto-generates `sitemap.xml` for search engine crawling. |
| `jekyll-feed` | Auto-generates an RSS/Atom feed (`/feed.xml`) from posts. |
| `jekyll-paginate` | Splits a chronological post feed into pages (`paginate:` in `_config.yml`). **Currently inert** — the `paginate:` settings are commented out because the recent-posts feed is retired in favor of the category-index homepage (see "Homepage & navigation"). Left installed so the feed can be re-enabled easily. Simple and sufficient for a single chronological feed at the site root; if we later need pagination on a non-root page (a `/recent/` feed) or on tag/category pages, swap to the actively-maintained `jekyll-paginate-v2` instead. |

Add each with `bundle add <gem> --group jekyll_plugins`, or add manually to
the Gemfile:

```ruby
source "https://rubygems.org"

gem "jekyll", "~> 4.3"
gem "webrick", "~> 1.8"

group :jekyll_plugins do
  gem "jekyll-seo-tag"
  gem "jekyll-sitemap"
  gem "jekyll-feed"
  gem "jekyll-paginate"
end
```

Then run `bundle install` to lock versions into `Gemfile.lock`.

Tag pages (per-tag listing of posts) are generated with a plain Liquid
`{% for %}` loop over `site.tags` in an include, not a plugin — the common
plugin for this (`jekyll-tagsgenerator`) hasn't been maintained since ~2018,
and Jekyll's built-in `site.tags` data is enough to build tag pages without
it.

### PDF.js (vendored, not a gem)

The in-browser PDF viewer (see `milestones.md`, M4) is Mozilla's PDF.js,
vendored directly into the repo as static files rather than pulled in via a
package manager — GitHub Pages just serves it like any other asset.

```bash
# fetch the latest "generic" prebuilt release
curl -L -o /tmp/pdfjs.zip \
  https://github.com/mozilla/pdf.js/releases/latest/download/pdfjs-<version>-dist.zip

# unzip into the repo
unzip /tmp/pdfjs.zip -d assets/pdfjs
```

(Check https://github.com/mozilla/pdf.js/releases for the current version
number to substitute into the URL — "latest" redirects don't resolve the
asset filename, which is version-stamped.)

Each PDF post's layout points an iframe at the vendored viewer:

```html
<iframe src="/assets/pdfjs/web/viewer.html?file={{ page.pdf }}"
        width="100%" height="800"></iframe>
```

**Updating:** re-download a newer release and overwrite `assets/pdfjs/`
periodically for bugfixes/security patches — there's no automatic update
mechanism since it isn't managed by Bundler/npm.

## GitHub Actions deploy workflow

`.github/workflows/deploy.yml` (to be added in M1) builds with Bundler and
deploys the `_site/` output using GitHub's official Pages actions:

- `actions/checkout`
- `ruby/setup-ruby` (with `bundler-cache: true`)
- `bundle exec jekyll build`
- `actions/upload-pages-artifact`
- `actions/deploy-pages`

This runs on every push to `main`, so no local build/deploy step is needed
day-to-day — `bundle exec jekyll serve` locally is just for previewing.
