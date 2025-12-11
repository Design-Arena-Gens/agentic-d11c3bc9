'use client';

import { ChangeEvent, FormEvent, useMemo, useState } from "react";

type CategoryOption = {
  value: "tech" | "vlog" | "shorts" | "gaming" | "tutorial";
  label: string;
  description: string;
};

type MonetizationOption = {
  value: "enabled" | "disabled" | "limited";
  label: string;
};

type UploadResult = {
  title: string;
  description: string;
  hashtags: string[];
  tags: string[];
  thumbnailPrompt: string;
  scheduledDisplay?: string;
};

type UploadTicket = {
  id: string;
  status: string;
};

const categories: CategoryOption[] = [
  {
    value: "tech",
    label: "Tech",
    description: "Launch demos, AI explainers, reviews, automation.",
  },
  {
    value: "tutorial",
    label: "Tutorial",
    description: "Step-by-step guides, how-to breakdowns, training.",
  },
  {
    value: "gaming",
    label: "Gaming",
    description: "Gameplay, highlights, speedruns, esports narratives.",
  },
  {
    value: "vlog",
    label: "Vlog",
    description: "Lifestyle updates, travel diaries, personal stories.",
  },
  {
    value: "shorts",
    label: "Shorts",
    description: "Fast, vertical content optimized for Shorts feed.",
  },
];

const monetizationOptions: MonetizationOption[] = [
  { value: "enabled", label: "Enabled – prioritize monetizable keywords" },
  { value: "limited", label: "Limited – balance reach and advertiser friendly" },
  { value: "disabled", label: "Disabled – growth & community focus" },
];

const languagePresets = [
  "English",
  "Spanish",
  "Hindi",
  "Portuguese",
  "French",
  "German",
  "Japanese",
  "Korean",
  "Indonesian",
  "Arabic",
];

export default function Home() {
  const [videoLink, setVideoLink] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [category, setCategory] = useState<CategoryOption["value"]>("tech");
  const [language, setLanguage] = useState("English");
  const [monetization, setMonetization] =
    useState<MonetizationOption["value"]>("enabled");
  const [schedule, setSchedule] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [ticket, setTicket] = useState<UploadTicket | null>(null);

  const canSubmit = useMemo(() => {
    return (!videoLink && !videoFile ? false : true) && !loading;
  }, [videoLink, videoFile, loading]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0];
    setVideoFile(nextFile ?? null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    if (!videoLink && !videoFile) {
      setError("Provide a video link or upload file to continue.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const body = new FormData();
      body.append("category", category);
      body.append("language", language);
      body.append("monetization", monetization);

      if (videoLink) {
        body.append("videoLink", videoLink);
      }

      if (videoFile) {
        body.append("videoFile", videoFile);
      }

      if (schedule) {
        const date = new Date(schedule);
        if (!Number.isNaN(date.getTime())) {
          body.append("schedule", date.toISOString());
        }
      }

      const response = await fetch("/api/upload", {
        method: "POST",
        body,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error ?? "Upload failed. Try again.");
      }

      const data = (await response.json()) as UploadResult & {
        uploadTicket: UploadTicket;
      };

      setResult({
        title: data.title,
        description: data.description,
        hashtags: data.hashtags,
        tags: data.tags,
        thumbnailPrompt: data.thumbnailPrompt,
        scheduledDisplay: data.scheduledDisplay,
      });
      setTicket(data.uploadTicket);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unexpected error. Try again.";
      setError(message);
      setResult(null);
      setTicket(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 pb-16 pt-20">
        <header className="space-y-4 text-center md:text-left">
          <p className="text-xs uppercase tracking-[0.6em] text-indigo-400">
            Automated YouTube Upload Agent
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-white md:text-5xl">
            Upload smarter. Generate high-converting metadata instantly.
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
            Drop a video file or paste a link, pick the category, language, and
            monetization goals. We build the SEO title, description, tags,
            hashtags, and thumbnail prompt, then dispatch your upload ticket.
          </p>
        </header>

        <section className="grid gap-8 lg:grid-cols-[2fr,1.1fr]">
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur"
            encType="multipart/form-data"
          >
            <div className="grid gap-3">
              <label className="text-xs font-medium uppercase tracking-wider text-slate-200">
                Video File
              </label>
              <label className="relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/30 bg-black/30 px-6 py-10 text-center transition hover:border-indigo-400 hover:bg-black/40">
                <input
                  type="file"
                  accept="video/*"
                  className="sr-only"
                  onChange={handleFileChange}
                />
                <span className="text-sm font-semibold text-white">
                  {videoFile ? videoFile.name : "Upload MP4, MOV, or WebM"}
                </span>
                <span className="mt-2 text-xs text-slate-400">
                  Max 4GB • Files stay local for metadata extraction
                </span>
              </label>
            </div>

            <div className="grid gap-3">
              <label className="text-xs font-medium uppercase tracking-wider text-slate-200">
                or Video Link
              </label>
              <input
                value={videoLink}
                onChange={(event) => setVideoLink(event.target.value)}
                placeholder="https://youtube.com/watch?v=example"
                className="w-full rounded-2xl border border-white/15 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <div className="grid gap-3">
              <label className="text-xs font-medium uppercase tracking-wider text-slate-200">
                Category
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                {categories.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setCategory(item.value)}
                    className={`rounded-2xl border px-4 py-4 text-left transition ${
                      category === item.value
                        ? "border-indigo-400 bg-indigo-500/10 shadow-[0_0_0_1px_rgba(129,140,248,0.6)]"
                        : "border-white/15 bg-black/30 hover:border-indigo-300/40 hover:bg-black/40"
                    }`}
                  >
                    <p className="text-sm font-semibold text-white">
                      {item.label}
                    </p>
                    <p className="mt-2 text-xs text-slate-300">
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-3">
                <label className="text-xs font-medium uppercase tracking-wider text-slate-200">
                  Language
                </label>
                <div className="flex gap-2">
                  <input
                    value={language}
                    onChange={(event) => setLanguage(event.target.value)}
                    list="language-presets"
                    placeholder="English"
                    className="w-full rounded-2xl border border-white/15 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/40"
                  />
                  <datalist id="language-presets">
                    {languagePresets.map((option) => (
                      <option key={option} value={option} />
                    ))}
                  </datalist>
                </div>
              </div>
              <div className="grid gap-3">
                <label className="text-xs font-medium uppercase tracking-wider text-slate-200">
                  Monetization
                </label>
                <div className="space-y-2">
                  {monetizationOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setMonetization(option.value)}
                      className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition ${
                        monetization === option.value
                          ? "border-emerald-400 bg-emerald-500/10 shadow-[0_0_0_1px_rgba(52,211,153,0.4)] text-emerald-100"
                          : "border-white/15 bg-black/30 text-slate-200 hover:border-emerald-300/40 hover:bg-black/40"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-3">
              <label className="text-xs font-medium uppercase tracking-wider text-slate-200">
                Schedule (optional)
              </label>
              <input
                value={schedule}
                onChange={(event) => setSchedule(event.target.value)}
                type="datetime-local"
                className="w-full rounded-2xl border border-white/15 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            {error ? (
              <div className="rounded-2xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={!canSubmit}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "Processing…" : "Generate & Upload"}
            </button>
          </form>

          <aside className="flex h-fit flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h2 className="text-lg font-semibold text-white">
              Upload summary
            </h2>
            <p className="text-xs uppercase tracking-[0.3em] text-indigo-300">
              Output
            </p>
            {result ? (
              <div className="space-y-5">
                <SummaryField label="Video Title" value={result.title} />
                <SummaryField
                  label="Video Description"
                  value={result.description}
                  multiline
                />
                <SummaryField
                  label="Tags"
                  value={result.tags.join(", ")}
                />
                <SummaryField
                  label="Hashtags"
                  value={result.hashtags.join(" ")}
                />
                <SummaryField
                  label="Thumbnail Prompt"
                  value={result.thumbnailPrompt}
                />
                {result.scheduledDisplay ? (
                  <SummaryField
                    label="Scheduled publish"
                    value={result.scheduledDisplay}
                  />
                ) : null}
                {ticket ? (
                  <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-100">
                    Upload ticket <span className="font-mono">{ticket.id}</span>{" "}
                    ready – status: {ticket.status}
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-6 text-sm text-slate-300">
                Fill out the form and press Generate. The automation engine will
                craft optimized metadata, produce a thumbnail brief, and queue
                the upload instantly.
              </div>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
}

type SummaryFieldProps = {
  label: string;
  value: string;
  multiline?: boolean;
};

function SummaryField({ label, value, multiline }: SummaryFieldProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-200">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="text-[10px] uppercase tracking-wide text-indigo-300 transition hover:text-indigo-200"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div
        className={`rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-slate-100 ${
          multiline ? "whitespace-pre-line" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}
