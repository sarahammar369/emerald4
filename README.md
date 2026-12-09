# Emerald (Zumurrud) Tracker

An installable web app (PWA). Every file is in this one folder, with no subfolders.
It starts with your current lists, movies, topics and progress already loaded.

## Publish it on GitHub Pages
1. On github.com click New repository, name it (for example emerald-tracker), keep it Public, click Create.
2. Click "uploading an existing file" and drag in ALL the files from this folder. Commit to main.
3. Go to Settings > Pages > Deploy from a branch > main > / (root) > Save.
4. After about a minute the app is live at https://YOUR-NAME.github.io/emerald-tracker/

## Install it like an app
- Android/desktop Chrome or Edge: open the link, then Install app.
- iPhone Safari: Share > Add to Home Screen.

## What works without any key
Lists, drag and drop, progress sliders, Finished tab, PDFs and uploads, dictation (English and Arabic, Chrome/Edge work best), and adding movies with year suggestions and official posters (Apple iTunes search).

## What needs an AI key
Auto categories for newly added movies, the Brief and Where-to-watch buttons for movies you haven't opened yet, and smart Organize. Tap "AI key (optional)" at the bottom and paste an Anthropic API key. It is stored only in your browser. NEVER put the key in these files. Without a key, Organize still splits your text into bullets.

## Bring your photos and latest data from the Claude page
Your movie posters and background photo live in the Claude page. In that page tap "Export backup (for the GitHub app)", save emerald-backup.json, then in this app tap "Import backup" and pick that file. Do this again any time you want to copy newer changes over.

## Notes
- Data is saved in your browser on each device and does not sync between devices.
- To change the background replace spain.jpg (keep the same name). After changing files, bump the version name in sw.js so phones refresh.
