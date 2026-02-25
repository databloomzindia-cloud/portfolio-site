# Professional Portfolio Website

Static portfolio site deployed to AWS via devops_plugin.

## Structure
- `index.html` - Home page
- `about.html` - About page
- `projects.html` - Projects page
- `contact.html` - Contact page
- `404.html` - Error page
- `styles.css` - Global styles
- `main.js` - Interactive features
- `assets/` - Images and icons

## Local Testing
```bash
cd portfolio-site
python3 -m http.server 8000
# Visit http://localhost:8000
```

## Deployment
See parent directory docs/plans for deployment instructions.

## Tech Stack
- HTML5, CSS3, Vanilla JavaScript
- AWS S3 + CloudFront (via devops_plugin)
- Region: ap-south-1
