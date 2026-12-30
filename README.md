# HugePNG

A browser-based image optimizer by Abdul Rafay. Designed for designers and developers who want to resize their image footprint, control output quality and review images before downloading a batch.

## What it does

- Accept common browser-decodable images and ZIP archives.
- Export PNG, JPEG or WebP, with adjustable JPEG/WebP quality.
- Process multiple images, review a before/after preview and inspect session analytics.
- Download processed images individually or together as a ZIP.
- Process image pixels locally in the browser without an image-upload service, backend account, or API key.

A smaller result is not guaranteed for every file; lossless re-encoding can increase size. Browser codec compatibility and device memory matter. Animated inputs are rendered as static frames. This release does not promise AVIF output, HEIC conversion, RAR/7Z/TAR extraction, or exact preservation of original metadata. Canvas re-encoding does not copy original EXIF; keep original files separately. Web fonts may load from external providers, but the current standalone app does not submit images or form data to them.

## Development

- Node.js 20+ recommended and npm.
- `npm ci --ignore-scripts`
- `npm run dev` (local development only; see the security note below)
- `npm run typecheck`
- `npm run build`
- `npm run preview`

The production files are written to `dist/`. The app is built with React, TypeScript, Vite, Tailwind CSS, shadcn/Radix UI components, Zustand, Framer Motion, and browser Canvas APIs. No `.env` file or server-side service is required for the standalone build.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md). The intended hosted demo is `https://hugepng.abdulrafay.dev/`. The demo address is planned; deployment is separate from this source release.

## Verification

This release includes the modules reachable from the shipped application entry point and its declarations. TypeScript checking and Vite production build both passed.

A local Chromium smoke test used synthetic images, not real user files. PNG input exported as actual WebP and JPEG, and a two-image ZIP exported as actual PNGs. Output file signatures and dimensions were verified. All external requests were blocked during this test; the only attempted external hosts were font providers. No image upload or HTTP POST was observed. These are diagnostic results, not a general performance guarantee.

## Release security note

The production-only npm dependency audit reported zero known advisories at the time of this candidate's verification. The full development-tool audit still includes a [critical network-exposed Vite development server advisory](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) affecting the currently pinned Vite 5 line and moderate build/lint advisories. A forced major toolchain upgrade was not applied. The repository now enforces loopback-only development and preview servers; do not expose either to the network or run untrusted configurations. This mitigation does not make an unpatched dev toolchain fully secure. Deployment uses prebuilt static files only. A major build-toolchain upgrade remains a follow-up.

## License and branding

HugePNG’s project source is licensed under the [MIT License](LICENSE). The original elephant mark and brand are included with the project owner’s permission; this license does not grant trademark rights. Dependencies retain their own licenses. The [third-party notices](THIRD_PARTY_NOTICES.txt) cover the actual bundled modules and pinned upstream license notices. The build regenerates this notice file.

Questions or ideas: open a [GitHub issue](https://github.com/abdulrafayyyy/hugepng/issues). Built by [Abdul Rafay](https://abdulrafay.dev/).
