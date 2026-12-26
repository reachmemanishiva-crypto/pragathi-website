# Pragathi Proptech website

A static company profile site with a simple admin panel. No build step.

Pages: Home, About Us, six service pages (Property Advisory, Property Management, Resale and Rental, Construction and Interiors, Legal Verification, Financial Advisory), Careers and Contact Us.
Shared files: `styles.css`, `app.js` (menu, footer, lists and forms), and the content files `site.json`, `awards.json`, `brands.json`, `team.json`, `videos.json`, `jobs.json`.

The menu and footer are built from the `MENU` list at the top of `app.js`.

## 1. Hosting and the admin panel

The site is live at https://pragathiproptech.in on Cloudflare's free plan. Every change on the `main` branch is published in about a minute. `cloudflare/README.md` explains the setup.

The admin panel is at https://pragathiproptech.in/admin/. Sign in with GitHub. From there you can change the banner images, add awards with photos and captions, brand logos, team members, YouTube videos and job openings, all without touching code. To let someone else edit, add them as a collaborator on this GitHub repository.

You can still edit the JSON files by hand as described below (entries go inside the `"items": [ ... ]` list); the admin panel simply edits the same files for you.

## 2. Get the general enquiries

Every enquiry is added as a row in the company's Google Sheet: date, name, phone, email, topic, message and consent.

To send them to a different Sheet:

1. Create a new, empty Google Sheet (for example "Pragathi website enquiries").
2. **Extensions → Apps Script**. Delete what's there, paste everything from `google-sheet-script.gs`, and click Save.
3. **Deploy → New deployment**, gear icon → **Web app**. Execute as *Me*, Who has access *Anyone*. Click Deploy and approve the Google permission prompt.
4. Copy the **Web app URL** (ends in `/exec`) and paste it as the value of `ENQUIRY_ENDPOINT` in `app.js`.
5. Publish the change and send a test enquiry. It appears as a new row, with headers added automatically.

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

Search `about.html` and `contact.html` for "to be added" (and the draft mission and vision in `about.html`) and replace: CIN and working hours.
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

Stock photos live in `img/photos/` as WebP (480w and 800w for cards, a 1400w `-wide` version for service-page banners). All are from Unsplash under the free [Unsplash License](https://unsplash.com/license) (commercial use allowed, no attribution required). Source IDs: consult 1600880292203-757bb62b4baf, manage 1560518883-ce09059eeffa, resale 1512917774080-9991f1c4c750, construct 1504307651254-35680f356dfd, finance 1554224155-6726b3ff858f, legal 1450101499163-c8848c66ca85, interior 1618221195710-dd6b41faaea6, towers 1582407947304-fd86f028f716, villa 1564013799919-ab600027ffc6, site 1541888946425-d81bb19240f5, justice 1589829545856-d10d557cf95f, office 1556761175-5973dc0f32e7, contact 1534536281715-e28d76689b4d (wall extended sideways so the telephone sits on the right) (view at `https://images.unsplash.com/photo-<id>`). To swap one, replace the file with the same name and size.
