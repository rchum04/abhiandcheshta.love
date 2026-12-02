/**
 * Backend for the Abhishek & Chesta engagement photo app.
 * Runs inside YOUR Google account, so photos are saved to YOUR Drive.
 * See README.md for setup steps.
 */

// 1) Paste the ID of your Drive folder (the long text at the end of the folder's URL).
const FOLDER_ID = 'PASTE_YOUR_DRIVE_FOLDER_ID_HERE';

// 2) Optional: set a passcode guests must have (also set it in index.html). Leave '' for none.
const PASSCODE = '';

const MAX_BYTES = 15 * 1024 * 1024; // reject uploads larger than 15 MB

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function authorised_(code) {
  return !PASSCODE || code === PASSCODE;
}

/** List photos, newest first. */
function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (!authorised_(p.code)) return json_({ ok: false, error: 'Wrong passcode' });

    const folder = DriveApp.getFolderById(FOLDER_ID);
    const it = folder.getFiles();
    const files = [];
    while (it.hasNext()) {
      const f = it.next();
      if (!String(f.getMimeType()).startsWith('image/')) continue;
      files.push({
        id: f.getId(),
        by: f.getDescription() || '',
        t: f.getDateCreated().getTime()
      });
    }
    files.sort((a, b) => b.t - a.t);
    return json_({ ok: true, files: files });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/** Save an uploaded photo. */
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (!authorised_(body.code)) return json_({ ok: false, error: 'Wrong passcode' });
    if (body.action !== 'upload' || !body.data) return json_({ ok: false, error: 'Bad request' });

    const bytes = Utilities.base64Decode(body.data);
    if (bytes.length > MAX_BYTES) return json_({ ok: false, error: 'File too large' });

    const stamp = Utilities.formatDate(new Date(), 'Indian/Mauritius', 'yyyyMMdd-HHmmss');
    const name = 'guest-' + stamp + '-' + Math.random().toString(36).slice(2, 6) + '.jpg';
    const blob = Utilities.newBlob(bytes, 'image/jpeg', name);

    const folder = DriveApp.getFolderById(FOLDER_ID);
    const file = folder.createFile(blob);
    const by = String(body.by || '').slice(0, 40);
    if (by) file.setDescription(by);
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (x) {}

    return json_({ ok: true, id: file.getId() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/**
 * Run this ONCE from the editor (Run > setupSharing) after pasting your folder ID.
 * It lets guests' browsers display the thumbnails from the album.
 */
function setupSharing() {
  const folder = DriveApp.getFolderById(FOLDER_ID);
  folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  Logger.log('Folder shared (view only) with anyone who has the link: ' + folder.getName());
}
