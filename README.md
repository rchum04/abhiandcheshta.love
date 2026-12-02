# Abhishek & Chesta · Engagement Photo Album

A tiny web app for guests to take or upload photos and see everyone else's. Photos are saved to **your personal Google Drive**.

- **Front end:** one static page (`index.html`), hosted free on GitHub Pages.
- **Back end:** a Google Apps Script (`Code.gs`) running in your Google account. No server, no cost.

Guests need no account. They open the link, tap **Take a photo**, and it appears in the shared album.

## Setup (about 10 minutes)

### 1. Create the Drive folder
1. In Google Drive, create a folder, e.g. `Abhishek & Chesta Engagement`.
2. Open it and copy the **folder ID** from the URL: `drive.google.com/drive/folders/`**`THIS_PART`**.

### 2. Create the Apps Script backend
1. Go to <https://script.google.com> and click **New project**.
2. Replace the contents of `Code.gs` with the file from this repo.
3. Set `FOLDER_ID` at the top to your folder ID.
4. Select the function **`setupSharing`** and click **Run**. Approve the permissions prompt. (This makes the folder viewable by link so thumbnails load.)
5. Click **Deploy → New deployment → type: Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
6. Click **Deploy** and copy the **Web app URL** (it ends with `/exec`).

### 3. Connect the page
Open `index.html` and set:
```js
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/XXXXXXXX/exec";
```

### 4. Publish on GitHub Pages
1. Create a **public** repository on GitHub, e.g. `engagement-photos`.
2. Upload `index.html`, `Code.gs` and `README.md`.
3. Go to **Settings → Pages**, set **Source: Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
4. After a minute your site is live at `https://<your-username>.github.io/engagement-photos/`.
5. Turn that link into a QR code and share it with guests.

## Notes
- **Redeploying the script:** if you edit `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.
- **Privacy:** the repo is public, so the Apps Script URL is visible to anyone. Anyone with the site link can view and upload photos. To limit this, set `PASSCODE` in `Code.gs` and `index.html` (note the code will also be visible in the public repo, so it only deters casual visitors), or share the site link only with guests.
- **Photos are resized** in the browser (max 1800 px) to upload quickly on mobile data. Increase `MAX_DIMENSION` in `index.html` for higher quality.
- **Deleting a photo:** delete it from the Drive folder and it disappears from the album.
- The camera button opens the phone's camera. On desktop it opens a file picker.
