# llms.txt Generator

Free llms.txt generator: build a `llms.txt` file for your website in about
30 seconds, no signup. Also paste-checks an existing `llms.txt` file.

Live site: https://llms-txt-generator.vercel.app/

## What it does

- **Generate**: enter a site name, a one-line description, and a homepage
  URL, add pages grouped under short headings, and get a file following the
  llms.txt format (v2.1, see https://llmstxt.org/): H1 site name, blockquote
  summary, optional `Base URL:` line, H2 sections with Markdown link lists.
  Copy it or download it as `llms.txt`, then upload it at your site root.
- **Check**: paste an existing `llms.txt` and get a local format check —
  H1 present, summary blockquote, H2 sections, link count, empty titles or
  URLs, HTML soft-404 detection, and size in characters and UTF-8 bytes.

## How it runs

Pure static site. One `index.html` with inline CSS and JavaScript, no
external dependencies, no build step, no database, no server. Everything
runs in the visitor's browser; nothing typed into the tool is sent anywhere.

## Files

- `index.html` — the whole tool
- `llms.txt` — this site's own llms.txt file
- `robots.txt`, `sitemap.xml` — search engine files
- `vercel.json` — static hosting config

## Deploy

Deploy the repo as a static site on Vercel (free tier). No environment
variables, no build command.

## Maintenance

Check the llms.txt spec (https://llmstxt.org/) once a quarter for format
changes and update the generator and the FAQ if the spec moves.
