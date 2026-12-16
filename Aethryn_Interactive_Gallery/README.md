# Aethryn website

Static, multi-page site with no install, build step or external runtime dependencies.

## Run locally

Open `index.html` after extraction. For a local HTTP preview, run
`python -m http.server 8000` from the extracted folder and visit
`http://localhost:8000/`.

## Publish on GitHub Pages

1. Extract the archive. Upload its contents to your repository root so
   `index.html`, `.nojekyll` and `assets/` sit at the top level.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**,
   select **Deploy from a branch**, choose **main** and **/(root)**, and save.
3. Open the URL displayed in Pages after deployment. Links and assets work
   from a repository subfolder.

## Configure before launch

- The enquiry form prepares a brief in the visitor’s browser with copy and
  download actions. It does not collect or send submissions. Set
  `contactEmail` in `assets/site.js` to your verified inbox to add an
  addressed email draft, or connect an approved form service for direct intake.
- Once you know the live URL, use it to add canonical links, sitemap entries
  and full social-sharing URLs. Each HTML file already has a unique title
  and description.
- The real estate solution and depicted workflows describe what Aethryn can
  build. Publish client results only when you have permission and verified figures.
## Gallery controls

Select Enter, scroll, swipe or use arrow keys to move between six services.
Click a floating image to focus on it and select View service for the full
page. Escape returns to the gallery. Sound is optional and starts muted.
The site uses CSS perspective, Canvas particles and locally bundled artwork.
The Barlow Condensed font licence is in assets/OFL.txt.
