# joomla-contributions

Source of **[contribute.jcrafts.dev](https://contribute.jcrafts.dev)**: the open pull requests
of Martina Scholz (JCrafts) for the Joomla core, grouped and ready for testing, in German and English.

Built with [Eleventy](https://www.11ty.dev/) and deployed to GitHub Pages.

## Add or change a pull request

Edit `src/_data/prs.yml`:

- Add the pull request to a group, in test order, with a short title in German and English.
- Set `sponsor: { name: ..., url: ... }` (the project partner, shown as “In collaboration with”) on a group or a single pull request, or leave `null` for our own work.

Only pull requests that GitHub reports as open are shown. Merged or closed ones drop off the
page with the next build; their entry in `prs.yml` can stay or be removed.

Other content:

| File | Content |
|---|---|
| `src/_data/i18n.yml` | Interface texts (de, en) |
| `src/_data/thanks.yml` | Thank-you section: financial support and support |
| `src/_data/site.yml` | Links (contact, legal pages, testing sources, optional payment link) |

## Local development

```bash
npm install
npm start        # http://localhost:8080, rebuilds on change
npm run build    # writes _site/ (esbuild minifies site.css and site.js; HTML stays as written)
npm run status   # dry run of the status check
npm run og       # renders src/assets/og/og-{de,en}.png (needs rsvg-convert)
```

Without a token GitHub allows 60 API requests an hour; the build caches responses for an hour
in `.cache/`. Set `GITHUB_TOKEN` to raise the limit.

## Automation

`.github/workflows/pages.yml` runs on every push to `main`, daily at 05:17 UTC and on demand:

1. builds the site and deploys it to GitHub Pages;
2. compares the status of the listed pull requests with `status-snapshot.json`. Changes
   (status, labels, target branch) and open pull requests missing from `prs.yml` are posted as a
   comment on the issue **PR-Status**, and the new snapshot is committed.

Dependencies (npm packages and the pinned GitHub Actions) are kept up to date by
[Renovate](https://docs.renovatebot.com/) (`renovate.json`); install the Renovate GitHub App for
the repository.

Repository settings: *Pages → Source: GitHub Actions*, custom domain `contribute.jcrafts.dev`
(DNS: `CNAME contribute → jcrafts-dev.github.io`), *Enforce HTTPS*.

## License

- **Code** (templates, styles, scripts, workflow): [MIT](LICENSE).
- **Texts** (`src/_data/*.yml`) and the **JCrafts logo** in both variants (`src/_includes/svg/`):
  © Martina Scholz - JCrafts, all rights reserved; not covered by the MIT license.

## Disclaimer

Martina Scholz - JCrafts and this project are not affiliated with or endorsed by The Joomla! Project™.
Any products and services provided through this project are not supported or warrantied by
The Joomla! Project or Open Source Matters, Inc. Use of the Joomla!® name, symbol, logo and related
trademarks is permitted under a limited license granted by Open Source Matters, Inc.
