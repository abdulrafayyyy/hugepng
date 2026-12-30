# Deploy the static demo

1. Use the clean public repository and its license. Do not redistribute old private Git history or environment files.
2. Install from the committed lockfile and run `npm run build`. Verify the generated `dist/THIRD_PARTY_NOTICES.txt` and build output before making it public.
3. In Hostinger hPanel, create `hugepng.abdulrafay.dev` with a dedicated document root under the existing hosting plan, if supported. Do not select the main portfolio/WordPress document root or overwrite existing site files. Check current DNS and only create the missing record when needed.
4. Upload the **contents of `dist/` only**, including `assets/`, logo and notice file. Do not upload `.env`, `node_modules`, source, private backups, or credentials. A separate WordPress installation, server-side database, or paid hosting upgrade is not required by this static app.
5. Issue/verify the subdomain TLS certificate; use HTTPS and ensure existing portfolio HTTPS and DNS remain unchanged. Check response and actual app in signed-out desktop/mobile browser. Upload a synthetic image, inspect processing and download, and confirm no unexpected destinations.
6. Once live and approved, link the demo and the new public repository from Abdul's portfolio. Do not link the old expired domain.

Source: `https://github.com/abdulrafayyyy/hugepng`.
