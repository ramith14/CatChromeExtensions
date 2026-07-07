# Cat Image Replacer

A Manifest V3 Chrome extension that replaces every image on a webpage with a random cat photo from [The Cat API](https://thecatapi.com/).

## Load in Chrome (Developer Mode)

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select this folder: `cat-image-replacer`
5. Visit any website with images — they will be replaced with cats

## How it works

- A content script runs on all pages after the DOM loads
- It fetches random cat image URLs from `https://api.thecatapi.com/v1/images/search`
- Each `<img>` element gets a unique random cat image
- A `MutationObserver` handles images added dynamically (infinite scroll, SPAs, etc.)

## Files

| File | Purpose |
|------|---------|
| `manifest.json` | Manifest V3 configuration |
| `content.js` | Finds images and swaps them for cat URLs |
| `icons/` | Extension icons shown in Chrome |

## Notes

- No API key is required for basic random cat images
- GIF and JPG cats may appear depending on what the API returns
- Reload a tab after installing or updating the extension
