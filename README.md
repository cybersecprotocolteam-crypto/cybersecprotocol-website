# Cybersec Protocol website

Static HTML, CSS, JavaScript and downloadable assets for cybersecprotocol.app. Public support uses support@cybersecprotocol.app. Security reporting instructions are in [security.html](security.html).

## Preview

From this directory run `python -m http.server 8770`, then visit `http://localhost:8770`. Open the home, pricing and download pages through the navigation.

## Maintain a release

| File | What to check |
|---|---|
| [pricing.html](pricing.html) | Free and Elite features, monthly and yearly prices, plan icons and purchase buttons |
| [assets/js/main.js](assets/js/main.js) | Release version, Android requirement, file hash, signer fingerprint, Play testing status and Creem product links |
| [download.html](download.html) | Visible download details and static fallback text match the same APK |
| [download/cybersec-protocol.apk](download/cybersec-protocol.apk) | Signed Android artifact served to visitors |
| [success.html](success.html) | Customer return page after checkout. The payments worker handles purchase verification. |

The checked-in download is version 1.0.5, code 7. The site configuration points users to closed testing for Play. Checkout links are configured for two Elite plans and three coin vaults. The four tip links are empty. Test a purchase and restoration in a test environment before claiming activation works end to end.

Keep the site directory structure when publishing, including `CNAME`, `.nojekyll` and `.well-known/`. Check the deployed download and its hash after publishing.
