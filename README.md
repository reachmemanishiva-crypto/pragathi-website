# Pragathi Proptech website

A static company profile site with a simple admin panel. No build step.

Pages: Home, About Us, six service pages (Property Advisory, Property Management, Resale and Rental, Construction and Interiors, Legal Verification, Financial Advisory), Careers and Contact Us.
Shared files: `styles.css`, `app.js` (menu, footer, lists and forms), and the content files `site.json`, `awards.json`, `brands.json`, `team.json`, `videos.json`, `jobs.json`.

The menu and footer are built from the `MENU` list at the top of `app.js`.

## 1. Go live and switch on the admin panel (one-time, about 20 minutes)

The admin panel lives at `yoursite/admin/`. From there you can change the banner images, add awards with photos and captions, add brand logos, team members, YouTube videos and job openings, all without touching code. Each save goes live in about a minute.

It needs two free accounts: **GitHub** (keeps the website files and every change) and **Netlify** (hosts the site and handles the admin login).

**Step 1. Put the files on GitHub**
1. Sign up at https://github.com (free).
2. Click **New repository**. Name it `pragathi-website`, choose **Private**, tick **Add a README file**, and click **Create repository**.
3. Unzip `pragathi-site.zip` on your computer. Open the `pragathi-site` folder and select everything inside it.
4. In the repository, click **Add file > Upload files**, drag the selected files and folders in, and click **Commit changes**.

**Step 2. Host it on Netlify**
1. Sign up at https://app.netlify.com using **Sign up with GitHub**.
2. Click **Add new site > Import an existing project > GitHub**, allow access, and pick `pragathi-website`.
3. Leave every build setting empty and click **Deploy**. In a minute the site is live at an address like `something.netlify.app`.

**Step 3. Turn on the admin login**
1. In Netlify, open your site, then **Site configuration > Identity** and click **Enable Identity**.
2. Under **Registration**, choose **Invite only** (so nobody else can sign up).
3. Under **Services > Git Gateway**, click **Enable Git Gateway**.
4. Go to the **Identity** tab, click **Invite users**, and enter your email address.
5. Open the invite email, click the link, and choose a password.

**Step 4. Use the admin panel**
Go to `https://your-site/admin/`, log in, pick a section (Awards, Brands, Banners and so on), make your changes, then click **Publish**. Images you upload are stored in `img/uploads/`.

**Step 5. Use your own domain (optional)**
In Netlify go to **Domain management > Add a domain**, enter `pragathiproptech.com`, and follow the steps to point your domain to Netlify. HTTPS is set up automatically.

On Netlify, the enquiry forms also arrive under **Forms** in your Netlify dashboard with no extra setup. Section 2 explains how to send them to a Google Sheet as well.

You can still edit the JSON files by hand as described below (entries go inside the `"items": [ ... ]` list); the admin panel simply edits the same files for you.

## 2. Get the general enquiries

On Netlify, every enquiry is stored automatically.

- **See them:** Netlify dashboard → your site → **Forms** → `general-enquiry`.
- **Extract them:** on that page, click **Download as CSV**. Opens in Excel or Google Sheets.
- **Email alerts:** **Site configuration → Notifications → Form submission notifications → Add notification → Email**.

Fields captured: name, phone, email, city, topic, message, consent, plus Netlify's own date and time.
Netlify's free tier includes 100 form submissions a month; check current limits on netlify.com/pricing.

### Option B: send enquiries straight to a Google Sheet (any host)

1. Create a new, empty Google Sheet (for example "Pragathi website enquiries").
2. **Extensions → Apps Script**. Delete what's there, paste everything from `google-sheet-script.gs`, and click Save.
3. **Deploy → New deployment**, gear icon → **Web app**. Execute as *Me*, Who has access *Anyone*. Click Deploy and approve the Google permission prompt.
4. Copy the **Web app URL** (ends in `/exec`) and paste it between the quotes of `const ENQUIRY_ENDPOINT = "";` in `app.js`.
5. Put the site online (Netlify Drop, GitHub Pages or your own host) and send a test enquiry. It appears as a new row, with headers added automatically.

The Sheet is your enquiry log; **File → Download → CSV** or **Excel** to extract.
For an email on each new enquiry: in the Sheet, **Tools → Notification settings → Edit notifications → Any changes are made → Email right away**.
If you later edit the script, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

## 3. Add a new award (photo + caption)

1. Put the award photo in `img/awards/`, for example `img/awards/2027-best-proptech.jpg`.
   Any shape works, because the whole photo is always shown. Landscape looks largest. JPG or WebP, ideally under 500 KB.
2. Open `awards.json` and add one block. Awards show one at a time in a slider, newest year first.

```json
{
  "year": 2027,
  "title": "Best Proptech Startup",
  "by": "Name of the awarding body or event",
  "caption": "Our team receiving the award at the ... ceremony in ...",
  "photo": "img/awards/2027-best-proptech.jpg"
}
```

Separate blocks with a comma. Leave `"photo": ""` to show a gold trophy until you have a picture.
Home shows the latest three; About Us shows them all. Clicking any award opens it full size, with arrows to move between awards.

## 4. Update the team

The Our team section on About Us shows one tile per person, with a photo, name and title. Edit `team.json`; tiles appear in the order listed:

```json
{ "name": "Full Name", "title": "Property Advisor", "photo": "img/team/full-name.jpg" }
```

- **Photo:** put a portrait photo (about 800 x 1000 px, 4:5) in `img/team/` and give its path. Leave `"photo": ""` to show the branded placeholder with the person's initials.
- **Founder's photo:** `founder_photo` at the top of `team.json` (admin: Team > Founder's photo) shows in the Founder's message card, so the founder has no tile in the list.
- **Title:** any role, for example Investment Advisor, Property Advisor or Legal Advisor.
- The three blocks marked `"sample": true` are placeholders. Replace them with real people and delete the `"sample": true` line, or delete the whole block.

## 4b. Add a job opening

Open `jobs.json` (it starts as `[]`) and add blocks like this, separated by commas:

```json
{ "title": "Property Advisor", "location": "City", "type": "Full-time", "experience": "2+ years", "summary": "One or two lines about the role." }
```

Each opening gets an Apply button that opens the contact form with "Careers" selected. With no openings, the page says so politely.

## 5. Fill in the placeholders

Search `about.html` and `contact.html` for "to be added" (and the draft mission and vision in `about.html`) and replace: CIN.
If the working hours change, update them in `contact.html` and in the `openingHoursSpecification` data in the head of `index.html` and `contact.html`.
The service cards on `property-advisory.html` and `property-management.html` are samples: edit their text in those files.

## 6. Logo and colours

Logo files are in `img/`: `logo.png` (for light backgrounds), `logo-dark.png` (white lettering, used in the header and footer), `mark.png` (hexagon only), `favicon.png` and `apple-touch-icon.png`.
Theme colours live at the top of `styles.css`: teal `#0e857e` (`--acc`), gold `#d4a62a` (`--gold`) and dark grey `#22262b` (`--deep`).

## 7. Home banner wallpaper

The home banner has an animated teal hexagon wallpaper (it reacts to the mouse and pauses when off screen).
To use your own wallpaper image instead, put it in `img/` (for example `img/hero-wallpaper.jpg`, about 2400 px wide)
and set `const HERO_WALLPAPER = "img/hero-wallpaper.jpg";` near the top of `app.js`. The hexagons then play softly over your image.

## Smooth scrolling

Smooth scrolling uses Lenis (MIT licence), included as `vendor/lenis.min.js`. Visitors who turn on "reduce motion" on their device get normal scrolling and no animations.

## Floating reels (Home banner)

The first four `reels` in `videos.json` (YouTube Shorts, edited in the admin under Property Light videos) float in phone frames beside the headline in the Home banner. On wide screens the front one shows a still while YouTube starts, plays about 14 seconds muted, then the next one takes over. Phones and tablets show changing still frames instead, and visitors who ask for reduced motion see still cards. The speaker button on the front phone turns its sound on, and a click opens the reel large with sound.

- Time per reel: `HERO_CLIP_SECONDS` in `app.js`.
- To remove the cards, delete the `<div class="hv" id="heroVideos" ...>` line and the `hvon` class from the banner in `index.html`.

## Property Light videos (Home page)

The videos under "Property Light on YouTube" come from `videos.json`. One block per video, in the order shown. The first one opens on the large screen:

```json
{ "id": "dQw4w9WgXcQ", "title": "Patta transfer explained" }
```

- **id:** the 11-character code from the video link. In `https://www.youtube.com/watch?v=ABCDEFGHIJK` it is `ABCDEFGHIJK`; in `https://youtu.be/ABCDEFGHIJK` it is the part after the slash.
- The thumbnail is fetched from YouTube automatically, and clicking a video plays it in a pop-up.
- Replace or delete the four sample blocks (`"sample": true`).
- **Channel button:** in `app.js`, set `YOUTUBE_CHANNEL` to your channel link, for example `"https://www.youtube.com/@yourchannel"`. Until then the button opens a YouTube search for Property Light.

## Brands we are associated with (Home page)

The scrolling logo strip comes from `brands.json`. One block per brand:

```json
{ "name": "Brand Name", "logo": "img/brands/brand-name.png", "link": "https://www.brand.com" }
```

- **logo:** put the logo in `img/brands/` (a transparent PNG or SVG, roughly 400 x 160 px, works best). Leave `"logo": ""` to show the name as text.
- **link:** optional; leave `""` for no link.
- Only use logos you have permission to display. The five bank entries marked `"sample": true` are placeholders taken from the brochure's banking partners; replace them with your real list.

## Photos

Stock photos live in `img/photos/` as WebP (480w and 800w for cards, a 1400w `-wide` version for service-page banners). All are from Unsplash under the free [Unsplash License](https://unsplash.com/license) (commercial use allowed, no attribution required). Source IDs: consult 1600880292203-757bb62b4baf, manage 1560518883-ce09059eeffa, resale 1512917774080-9991f1c4c750, construct 1504307651254-35680f356dfd, finance 1554224155-6726b3ff858f, legal 1450101499163-c8848c66ca85, interior 1618221195710-dd6b41faaea6, towers 1582407947304-fd86f028f716, villa 1564013799919-ab600027ffc6, site 1541888946425-d81bb19240f5, justice 1589829545856-d10d557cf95f, office 1556761175-5973dc0f32e7, contact 1534536281715-e28d76689b4d (wall extended sideways so the telephone sits on the right), citynight 1444723121867-7a241cacace9 (behind "Consultation delivery framework"; add a photo to any section with class `photo` and an inline `--wall`) (view at `https://images.unsplash.com/photo-<id>`). To swap one, replace the file with the same name and size.

The six cards on `property-management.html` use 800 x 400 and 480 x 240 photos from Pexels under the free [Pexels License](https://www.pexels.com/license/), slightly darkened so they match: plot 40234571, keys 30332492, tenant 4308100, dues 8566288, upkeep 8293746, handover 4506243 (view at `https://www.pexels.com/photo/<id>/`). To add photos to another set of service cards, put an `<img class="ph" ...>` first inside each `.svc` card, as on that page, and add `slim` to the grid's class for the shorter photo shape.

## Chat assistant

The "Ask us" button at the bottom left of every page answers visitors automatically with ready replies. It uses no paid service and no AI: tapped questions show their reply, and a typed question gets the reply whose words fit it best. When nothing fits, it says so and offers a call back, WhatsApp, a call or the enquiry form.

- **Questions and replies:** `chat.json`, or **Chat assistant** in the admin panel. The switch at the top hides the button.
- **Working hours, address and phone** also appear in these replies. Change them here when you change them on the Contact page.
- **Call back requests** go to the same Google Sheet as the enquiry forms, with "Call back asked for in the website chat" in the message.
- Files: `chat.js` and `chat.css`, added by `app.js` after the page has loaded.

## Search engines (SEO)

- Each page's Google title, description, share preview and business details sit in its `<head>` between `<!-- SEO -->` and `<!-- /SEO -->`. They are written by `seo.py` in the project's build folder; change the text there and run it on this folder (it also rewrites `sitemap.xml` and `robots.txt`).
- Everything points to https://pragathiproptech.in/. The workers.dev test address sends `noindex`, and www redirects to the main address.
- Keep uploaded photos small (about 1800 px on the long side). A camera photo straight from the camera can be 10 MB and makes the About page slow.
