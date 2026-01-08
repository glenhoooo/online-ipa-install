"use client";

import { useState } from "react";

export default function Home() {
  const [ipaUrl, setIpaUrl] = useState("");
  const [bundleId, setBundleId] = useState("");
  const [version, setVersion] = useState("1.0.0");
  const [filename, setFilename] = useState("myapp.ipa");
  const [installLink, setInstallLink] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const response = await fetch("/api/receive", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ipaUrl,
          bundleId,
          version,
          filename,
        }),
      });
      if (response.ok) {
        const baseUrl = window.location.origin;
        const plistUrl = `${baseUrl}/api/download.plist`;
        setInstallLink(
          `itms-services://?action=download-manifest&url=${encodeURIComponent(
            plistUrl,
          )}`,
        );
      } else {
        const data = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        setInstallLink(null);
        setSubmitError(data?.error ?? "提交失败，请检查参数后重试。");
      }
    } catch {
      setInstallLink(null);
      setSubmitError("网络异常，请稍后重试。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f1e7] text-slate-900">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#f5b97a]/40 blur-3xl" />
        <div className="absolute right-0 top-20 h-80 w-80 rounded-full bg-[#8bd3c7]/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#f3a6c4]/30 blur-3xl" />
      </div>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-12 lg:flex-row lg:items-start lg:px-12 lg:py-20">
        <section className="flex flex-1 flex-col gap-6">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-700">
            IPA · OTA · Plist
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            在线 IPA 安装链接生成器
          </h1>
        </section>

        <section className="flex flex-1 flex-col gap-6 rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xl">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">生成参数</h2>
            <p className="mt-2 text-sm text-slate-500">
              输入完成后即可复制下载地址，内容预览会自动更新。
            </p>
          </div>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              IPA Download Url
              <input
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-400"
                placeholder="https://example.com/app.ipa"
                value={ipaUrl}
                onChange={(event) => setIpaUrl(event.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              App 包名 / Bundle Id
              <input
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-400"
                placeholder="com.example.app"
                value={bundleId}
                onChange={(event) => setBundleId(event.target.value)}
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium text-slate-700">
                版本号
                <input
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-400"
                  placeholder="1.2.3"
                  value={version}
                  onChange={(event) => setVersion(event.target.value)}
                />
              </label>
              <label className="grid gap-2 text-sm font-medium text-slate-700">
                下载文件名
                <input
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-400"
                  placeholder="myapp.ipa"
                  value={filename}
                  onChange={(event) => setFilename(event.target.value)}
                />
              </label>
            </div>
            <button
              type="submit"
              className="mt-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              disabled={isSubmitting}
            >
              {isSubmitting ? "提交中..." : "提交并保存"}
            </button>
          </form>
          {submitError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {submitError}
            </div>
          ) : null}
          
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">
              {installLink ? '安装入口已生成' : 'x 安装入口未就绪'}
            </p>
            <a
              title="Install"
              href={installLink || ''}
              className="mt-4 inline-flex items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Install
            </a>
          </div>
        </section>
      </main>

      <section className="text-center">
          Link: <a href="https://offcornerdev.com/bundleid.html" target="_blank">Bundle Id Finder</a>
        </section>
    </div>
  );
}
