# Online IPA Install

A lightweight service to generate `download.plist` for iOS OTA installation.

## Features

- Fill in IPA download URL, bundle ID, version, and filename on the homepage
- Submit to cache data in server memory
- Download plist via `GET /api/download.plist`
- Generate `itms-services://` install link for iOS devices

## Quick Start

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3080`, complete the form, and submit to generate the install entry.

## API

### `POST /api/receive`

Submit and cache plist parameters.

Request body (JSON):

```json
{
  "ipaUrl": "https://example.com/app.ipa",
  "bundleId": "com.example.app",
  "version": "1.2.3",
  "filename": "myapp.ipa"
}
```

### `GET /api/download.plist`

Returns the plist file (`application/xml`) built from cached data.

## plist Template

```
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>items</key>
    <array>
        <dict>
            <key>assets</key>
            <array>
                <dict>
                    <key>kind</key>
                    <string>software-package</string>
                    <key>url</key>
                    <string>{ipa_file_download_url}</string>
                </dict>
            </array>
            <key>metadata</key>
            <dict>
                <key>bundle-identifier</key>
                <string>{bundle_id}</string>
                <key>bundle-version</key>
                <string>1.0</string>
                <key>kind</key>
                <string>software</string>
                <key>title</key>
                <string>{filename}</string>
            </dict>
        </dict>
    </array>
</dict>
</plist>
```

## Tech Stack

- Next.js App Router
- React 19
- Tailwind CSS v4

## Notes

- Uses in-memory cache; data resets on server restart.
- `itms-services` works only on iOS devices.
