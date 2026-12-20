# Third-party notices

Battle Rhythm's own code and generated assets are MIT-licensed (see `LICENSE`).
The following third-party or third-party-derived material is bundled:

## QRCode for JavaScript (MIT)

`js/data/qr-code.js` is a modified UMD bundle derived from **QRCode for
JavaScript** by Kazuhiko Arase.

- Copyright (c) 2009 Kazuhiko Arase
- URL: <http://www.d-project.com/>
- License: MIT (<http://www.opensource.org/licenses/mit-license.php>)
- "QR Code" is a registered trademark of DENSO WAVE INCORPORATED
  (<http://www.denso-wave.com/qrcode/faqpatent-e.html>).

The original modules (`QRCode`, `QR8bitByte`, `QRBitBuffer`,
`QRErrorCorrectLevel`, `QRMaskPattern`, `QRMath`, `QRMode`, `QRPolynomial`,
`QRRSBlock`, `QRUtil`) were concatenated into one no-build UMD module and a
small `matrix()` / `svg()` API was added. The MIT copyright notice is retained
at the top of `js/data/qr-code.js`.

## US Army doctrine

Quotations and tables from **FM 7-22**, **ATP 7-22.01/02** and related
publications are public-domain U.S. Government works; see
`assets/plates/ATTRIBUTION.md` and the doctrine citations in the app.

## openGym / GymMane

No source code, images, SVG paths, or other assets from openGym (AGPL-3.0) or
GymMane (GPL-3.0) are vendored. Behaviour parity was implemented clean-room in
Battle Rhythm's own UMD modules, as documented in `CONTRIBUTING.md` and
`docs/parity-and-self-hosting.md`.
