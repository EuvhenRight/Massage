/**
 * Seeds a `studioVideo/*` doc so the admin manager can edit it
 * (and the public page reads metadata from Firestore instead of falling
 * back to the hard-coded default).
 *
 * Requires `.env.local` with Firebase client keys.
 *
 * Usage:
 *   npx tsx scripts/seed-studio-video.ts                  # depilation (studioVideo/current)
 *   npx tsx scripts/seed-studio-video.ts --page=massage   # massage    (studioVideo/massage)
 *   npx tsx scripts/seed-studio-video.ts --url=/video/studio.mp4 --title="Our Studio"
 *   npx tsx scripts/seed-studio-video.ts --inactive
 *   npx tsx scripts/seed-studio-video.ts --force   # overwrite an existing doc
 */
import "./load-env";
import {
  DEFAULT_STUDIO_VIDEO_TITLE,
  STUDIO_VIDEO_KEYS,
  getDefaultStudioVideoUrl,
  getStudioVideo,
  getStudioVideoDocId,
  saveStudioVideo,
  type StudioVideoKey,
} from "../lib/studio-video-firestore";

type CliArgs = {
  page: StudioVideoKey;
  url: string;
  title: string;
  poster: string | null;
  active: boolean;
  force: boolean;
};

function parseArgs(): CliArgs {
  const args = process.argv.slice(2);
  let page: StudioVideoKey = "depilation";
  let url: string | null = null;
  let title = DEFAULT_STUDIO_VIDEO_TITLE;
  let poster: string | null = null;
  let active = true;
  let force = false;

  for (const raw of args) {
    if (raw === "--inactive") {
      active = false;
      continue;
    }
    if (raw === "--force") {
      force = true;
      continue;
    }
    const m = raw.match(/^--([^=]+)=(.*)$/);
    if (!m) {
      console.error(`Unknown argument: ${raw}`);
      process.exit(1);
    }
    const [, key, value] = m;
    switch (key) {
      case "page":
        if (!(STUDIO_VIDEO_KEYS as readonly string[]).includes(value)) {
          console.error(`Unknown page: ${value} (expected ${STUDIO_VIDEO_KEYS.join(" | ")})`);
          process.exit(1);
        }
        page = value as StudioVideoKey;
        break;
      case "url":
        url = value;
        break;
      case "title":
        title = value;
        break;
      case "poster":
        poster = value || null;
        break;
      default:
        console.error(`Unknown flag: --${key}`);
        process.exit(1);
    }
  }

  return { page, url: url ?? getDefaultStudioVideoUrl(page), title, poster, active, force };
}

async function main() {
  const args = parseArgs();

  const docPath = `studioVideo/${getStudioVideoDocId(args.page)}`;
  const existing = await getStudioVideo(args.page);
  if (existing && !args.force) {
    console.log(`${docPath} already exists — skipping (pass --force to overwrite):`);
    console.log(JSON.stringify(existing, null, 2));
    return;
  }

  await saveStudioVideo(
    {
      title: args.title,
      videoUrl: args.url,
      posterUrl: args.poster,
      active: args.active,
    },
    args.page,
  );

  console.log(
    `${existing ? "Overwrote" : "Created"} ${docPath}:\n` +
      JSON.stringify(
        {
          title: args.title,
          videoUrl: args.url,
          posterUrl: args.poster,
          active: args.active,
        },
        null,
        2,
      ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
