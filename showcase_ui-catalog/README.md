# UI Catalog showcase

A web app that explains how each component of the ui-catalog library works and how to use it. The app is built with the library's own components.

## Folders

```text
APP FOLDER/
├─ ui-catalog/                 the original library — never modified by this project
│  └─ source/
└─ showcase_ui-catalog/        this project
   ├─ package.json             commands (npm run …); no packages to install
   ├─ .env                     local settings (PORT, NODE_ENV, UI_CATALOG_SOURCE); not published
   ├─ client/                  everything the browser receives
   │  ├─ index.html            the app
   │  ├─ app/                  the app's own code: shell, router, pages, Markdown reader, app.css
   │  ├─ content/              texts you can edit: home.md, contact.md, how-to-use.md
   │                           (components/, the fonts, the guides and LICENSE.txt are read in place from ../ui-catalog:
   │                            server/libraryFiles.js; no copies are kept here)
   │  ├─ data/catalog.json     groups, keywords and dependencies   (made by npm run catalog)
   │  ├─ preview.html          the live example (only the library's stylesheets), shown in a frame on component pages
   │  ├─ adjustments/          one small file per component: what the README cannot say (start values, …)
   │  ├─ assets/logo.svg       the logo in the header
   │  ├─ assets/uicatalog.zip  the public copy of the project, for "Download .zip archive"   (made by npm run public)
   │  ├─ api/                  contact.php + .htaccess: the contact endpoint on Apache/PHP hosting (sends the message by e-mail)
   │  └─ vendor/               Font Awesome
   ├─ site/                    the folder to upload: client/ + the library files it uses   (made by npm run build; not in Git)
   └─ server/                  runs only on your computer
      ├─ server.js             local web server + contact endpoint
      ├─ libraryFiles.js       which web addresses are answered from ../ui-catalog (components, fonts, guides, licence)
      ├─ fileVersion.js        the fingerprint in the address (/v/…/), new whenever a served file changes (browser caching)
      ├─ build-site.js         makes site/, the folder to upload to the hosting   (npm run build)
      ├─ build-catalog.js      computes groups and keywords
      ├─ check-adjustments.js  lists what the adjustment files still need to settle
      ├─ build-public.js       makes the public copy: ../uicatalog/ and client/assets/uicatalog.zip
      ├─ catalog-rules.json    YOUR rules for groups and keywords
      └─ messages/             contact messages received while testing (not published)
```

## First start

You need Node.js 20.12 or newer (`node -v` shows the version).

1. Open a terminal in the `showcase_ui-catalog` folder.
2. Run `npm run setup`. It builds the catalog from the library's READMEs and prints the list of components with their groups and keywords. The components themselves are read in place from `../ui-catalog/source`; nothing is copied.
3. Run `npm start`.
4. Open http://localhost:3003 in the browser (the port is `PORT` in `.env`). Stop the server with Ctrl+C.

The address becomes http://localhost:3003/v/…/ : the part after `/v/` is a fingerprint of the files. The browser keeps every file except the HTML pages, so pages you have seen open almost at once; whenever a file of the website or the library changes (an edit, `git pull`, `npm run catalog`), the server makes a new fingerprint and a normal reload loads the new files. If the folders cannot be watched, the server says so (`WATCH_FAILED`) and the browser keeps nothing, as before. Each page's code loads only when the page is first shown.

## Everyday tasks

| Task | What to do |
| --- | --- |
| The original library changed | Reload the browser (a normal reload: the new fingerprint brings the new files): the website reads the library in place. When READMEs changed (options, keywords, imports), run `npm run catalog` first. |
| Change the look | Change the library (`ui-catalog/source`: tokens in `design-system.css`, or the component's stylesheet), then reload. The website has no styling of its own for the components. |
| Change groups or keywords | Edit `server/catalog-rules.json`, then `npm run catalog`. |
| Add a group (e.g. Dashboard) | Add an entry to `groups` in `server/catalog-rules.json` with `"rule": { "components": [ "table", "badge" ] }`, then `npm run catalog`. It appears in the menu and on the home page. |
| Change the home page or contact text | Edit `client/content/home.md` or `client/content/contact.md`. The line `<!-- component-groups -->` in home.md marks where the component groups appear. |
| Make the public copy (repositories and the download zip) | `npm run public`. It copies the project into the folder `uicatalog/` next to `ui-catalog/` and `showcase_ui-catalog/` (the content of the public GitHub and Codeberg repositories; a `.git` folder there is kept) and packs the same files into `client/assets/uicatalog.zip`. Left out: `node_modules/`, `.env`, `server/messages/`, `DECISIONS.md`, `REPOSITORY-ASSESSMENTS.md`, `UI-CATALOG-TYPOGRAPHY-RULE.md`, the library's `UI-CATALOG-SYSTEM-CSS-NOTICE.md`, `ui-catalog/reports/status-*.md`, system and editor files, logs. Run it again after every change you want to publish, then `npm run build` and upload `site/`. |
| Publish the website (hosting) | `npm run build` writes `site/`: everything in `client/` plus the library files the website uses, at the addresses it expects. Zip the **contents** of `site/`, upload the zip into the site folder on the hosting and extract it there (keep the hosting's own files: `.htaccess`, `.well-known`, …). Uploading `client/` alone does not work any more: the components would be missing. |
| Read contact messages (local) | Open the files in `server/messages/`. |
| Contact form on the public site (Apache with PHP, e.g. cPanel) | `client/api/contact.php` answers `api/contact` (rule in `client/api/.htaccess`) and e-mails each message to `CONTACT_TO` (admin@uicatalog.eu), sent from `CONTACT_FROM` (no-reply@uicatalog.eu); both are set at the top of the file. `admin@uicatalog.eu` must exist in cPanel (Email Accounts or Forwarders). Same checks and limit as the Node server: at most 5 messages per visitor in 15 minutes. Rate-limit records, and any message the mail server refused, go to a folder `uicatalog-contact` next to the site folder (outside the public folder). |
| Add or change an adjustment file | Edit `client/adjustments/<component>.js` (see "Variants panel" below). After adding a new file, run `npm run catalog` so the app loads it; `npm run check` shows what is still unresolved. |
| Change fonts or text sizes of the app | Values: `--font-sans`, `--fs-page-title` (h1), `--fs-section-title` (h2), `--fs-block-title` (h3), `--fs-body` (paragraphs), `--fw-*`, `--lh-*` in the library's `design-system.css` (`ui-catalog/source`), then reload. Which element uses which value: the TYPOGRAPHY section at the top of `client/app/app.css`. |
| Change the menu text size or row height | In `client/app/app.css`, rule `.app-side`: `--fs-control:var(--fs-label)` is the text size (14px; `var(--fs-body)` = 16px). Add `--control-height:var(--space-xl-1);` for 32px rows (default 40px). |
| Change the working-area margins | `--workspace-margin` (5%) and `--workspace-max-width` (1600px) in the library's `design-system.css`, then reload. |
| Change the logo | Replace `client/assets/logo.svg` (keep the name, or change `logo` in `client/app/appConfig.js`). |

## Variants panel (customization panel)

The Variants panel chooses which variant of a component the live example shows; the look is the library's own (the library files, read in place). On a phone the panel is a page of its own (`#/component/<id>/variants`). In the code it is still called the customization panel (`customizePage.js`, `customization/`, `app-customize-*`).

The panel on each component page is generated from the README "Configuration" table: enumerated values become a list, yes/no options a switch, numbers and text a field, objects and lists a text box where values are written exactly as in the README examples (`[ { key:'edit', label:'Edit' } ]`; single or double quotes, keys without quotes, comments allowed; functions and variables are not, and a template text such as `/orders/${order.id}` is kept as plain text). Options that do not apply to the current choices (README column "Applies when") stay visible but inactive. Only values that differ from the README default are sent to the live example, so "Configuration sent" shows exactly what makes the example different. Callback options and the callback arguments of the render function (e.g. `onValueChange` in `renderTextInput(container, config, onValueChange, onValidation)`) are reported in the output box.

What the README cannot say goes into `client/adjustments/<component>.js` (all keys optional):

| Key | Meaning | Example |
| --- | --- | --- |
| `start` | Start values (taken from the component's test page) | `start:{ label:'Continue' }` |
| `hide` | Options not shown in the panel (a start value is still sent) | `hide:[ 'buttonType' ]` |
| `tokens` | Which option an "Applies when" value refers to, when several options have it | `tokens:{ BUTTON:'buttonVariant' }` |
| `appliesWhen` | Replaces the README condition of an option | `appliesWhen:{ minWidth:values => values.width === 'MIN_WIDTH' }` |
| `callbacks` | Callback options the live example must not receive | `callbacks:{ summaryRenderer:false }` |
| `uses` | Other components the example renders (their stylesheets are loaded) | `uses:[ 'textInput' ]` |
| `prepare` | Builds the render arguments inside the live example (children, sample data); may return `{ host, args }` to render elsewhere (e.g. the toast area) | `prepare:( { config } ) => [ config, children ]` |
| `stage` | Room and width of the live example: `width` (px; the example is laid out at this width and scaled down to fit, for components that switch layout at 48rem) and `minHeight` (a design token, room for menus and popups) | `stage:{ width:1024, minHeight:'--size-md-4' }` |
| `renderFunction` | The render function to call when it is not `render<Name>` | `renderFunction:'renderChips'` |
| `checkboxes` | Text options shown as one checkbox; checked sends the given value, unchecked sends nothing | `checkboxes:{ iconBefore:'fa-solid fa-arrow-right-to-bracket' }` |
| `states` | Adds a "States" section below the live example: one column per allowed value of the `rows` option, one row per state (default, hover, pressed, keyboard focus, disabled), all with the fixed `config`; `disabledPath` names the option that disables (default `disabled`). Hover, pressed and focus are shown by copying the stylesheets' own `:hover` / `:active` / `:focus` rules, so the look always follows the loaded library stylesheets | `states:{ rows:'hierarchy', config:{ label:'Continue' } }` |

