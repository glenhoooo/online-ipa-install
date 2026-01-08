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

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<PlistConfig> & {
      ipa?: string;
      ipaUrl?: string;
    };
    const ipaUrl = normalize(body.ipaUrl ?? body.ipa);
    const bundleId = normalize(body.bundleId);
    const version = normalize(body.version) || "1.0";
    const filename = normalize(body.filename);

    if (!ipaUrl || !bundleId || !filename) {
      return NextResponse.json(
        {
          error: "Missing required fields: ipaUrl, bundleId, filename.",
        },
        { status: 400 },
      );
    }

    (globalThis as PlistStore).__plistConfig = {
      ipaUrl,
      bundleId,
      version,
      filename,
    };

    return NextResponse.json({ ok: true, cached: true });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
}
