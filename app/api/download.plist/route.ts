import { NextRequest, NextResponse } from "next/server";

type PlistConfig = {
  ipaUrl: string;
  bundleId: string;
  version: string;
  filename: string;
};

type PlistStore = {
  __plistConfig?: PlistConfig | null;
};

const normalize = (value: string | null | undefined) => (value ?? "").trim();

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const buildPlist = (config: PlistConfig) => `<?xml version="1.0" encoding="UTF-8"?>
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
                    <string>${escapeXml(config.ipaUrl)}</string>
                </dict>
            </array>
            <key>metadata</key>
            <dict>
                <key>bundle-identifier</key>
                <string>${escapeXml(config.bundleId)}</string>
                <key>bundle-version</key>
                <string>${escapeXml(config.version)}</string>
                <key>kind</key>
                <string>software</string>
                <key>title</key>
                <string>${escapeXml(config.filename)}</string>
            </dict>
        </dict>
    </array>
</dict>
</plist>
`;


const readGlobalConfig = () =>
  (globalThis as PlistStore).__plistConfig ?? null;

export async function GET(request: NextRequest) {
  const config = readGlobalConfig();

  if (!config || !config.ipaUrl || !config.bundleId || !config.filename) {
    return new NextResponse("Missing required plist parameters.", {
      status: 400,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  }

  const plist = buildPlist(config);
  return new NextResponse(plist, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Content-Disposition": 'attachment; filename="download.plist"',
      "Cache-Control": "no-store",
    },
  });
}
