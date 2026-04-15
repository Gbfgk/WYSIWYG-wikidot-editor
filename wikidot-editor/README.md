# Wikidot WYSIWYG Editor

A Microsoft Word-style WYSIWYG editor with Wikidot syntax support, designed to run on Cloudflare Pages/Workers.

## Features

- **Microsoft Word-style Ribbon Toolbar**: Familiar interface with Home, Insert, and View tabs
- **Wikidot Syntax Support**: Real-time conversion between Wikidot markup and rich text
- **Live Wikidot Preview**: See the Wikidot syntax as you type
- **Export Options**: 
  - PDF (via browser print)
  - Markdown (.md)
  - Word Document (.doc)
  - HTML (.html)
- **Import Options**:
  - Wikidot syntax
  - HTML
  - Markdown
- **Document Outline**: Quick navigation sidebar
- **Word & Character Count**: Real-time statistics

## Wikidot Syntax Supported

| Element | Wikidot Syntax | Example |
|---------|---------------|---------|
| Heading 1 | `= Title =` | `= Main Title =` |
| Heading 2 | `== Title ==` | `== Section ==` |
| Heading 3 | `=== Title ===` | `=== Subsection ===` |
| Bold | `**text**` | `**bold text**` |
| Italic | `//text//` or `__text__` | `//italic//` |
| Code Block | `[[code]]...[[/code]]` | `[[code]]print("hi")[[/code]]` |
| Inline Code | `` `code` `` | `` `variable` `` |
| Link | `[[url=URL]]text[[/url]]` | `[[url=https://example.com]]Link[[/url]]` |
| Image | `[[image=URL]]` | `[[image=https://example.com/img.png]]` |
| Bullet List | `* item` | `* First item` |
| Numbered List | `# item` | `# First item` |
| Blockquote | `> text` | `> Quoted text` |
| Horizontal Rule | `----` | `----` |

## Deployment to Cloudflare Pages

### Option 1: Automatic Deployment with GitHub Actions

1. Fork this repository to your GitHub account
2. Create a Cloudflare API Token with Pages permissions
3. Add these secrets to your GitHub repository:
   - `CLOUDFLARE_API_TOKEN`: Your Cloudflare API token
   - `CLOUDFLARE_ACCOUNT_ID`: Your Cloudflare account ID
4. Push to main branch - deployment will happen automatically

### Option 2: Manual Deployment via Wrangler CLI

```bash
# Install Wrangler CLI
npm install -g wrangler

# Login to Cloudflare
wrangler login

# Build the project
npm run build

# Deploy to Cloudflare Pages
wrangler pages deploy dist --project-name=wikidot-editor
```

### Option 3: Direct Upload via Cloudflare Dashboard

1. Build the project locally:
   ```bash
   npm install
   npm run build
   ```
2. Go to Cloudflare Dashboard → Pages → Create a project
3. Upload the `dist` folder directly

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
wikidot-editor/
├── src/
│   ├── App.tsx          # Main editor component
│   ├── main.tsx         # Entry point
│   └── index.css        # Styles
├── public/              # Static assets
├── index.html           # HTML template
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript config
├── vite.config.ts       # Vite config
└── .github/
    └── workflows/
        └── deploy.yml   # GitHub Actions workflow
```

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari

## License

MIT License - Feel free to use and modify for your projects!
