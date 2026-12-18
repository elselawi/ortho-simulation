#!/usr/bin/env node
/**
 * Seed orthoreels with the deep-bite case and its three chapter clips.
 *
 * Local:
 *   node --env-file=.dev.vars scripts/seed.mjs
 * Production:
 *   ORTHOREELS_BASE_URL=https://cusp-ortho.alisaleem.workers.dev \
 *   ADMIN_USERNAME=... ADMIN_PASSWORD=... node scripts/seed.mjs
 *
 * Each entry can carry an optional `ar` block with its own title, description,
 * transcript, video and poster. The English video/poster remain at the top
 * level. Shared fields (slug, tags, visibility, featured, counters) belong to
 * the case as a whole.
 *
 * Source media is expected in `site/.seed/` (git-ignored).
 */
import { readFile, stat } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_DIR = fileURLToPath(new URL('..', import.meta.url));
const SEED_DIR = join(SITE_DIR, '.seed');
const BASE_URL = (process.env.ORTHOREELS_BASE_URL ?? process.env.CUSP_BASE_URL ?? 'http://localhost:8788').replace(/\/$/, '');
const USERNAME = process.env.ADMIN_USERNAME ?? '';
const PASSWORD = process.env.ADMIN_PASSWORD ?? '';

const VIDEOS = [
  {
    file: 'deep-bite-tad-anterior-intrusion-final.mp4',
    poster: 'full-poster.jpg',
    title: 'Deep Bite — TAD Anterior Intrusion',
    description:
      'A 4.3 mm deep bite with over-erupted lower incisors, treated with two anterior mini-implants. Phase one intrudes and retracts the segment against a six-to-six chain; phase two adds rectangular-wire torque before the screws come out and the bite settles at 2.3 mm. The full case, from first records to the final settle.',
    tags: ['Deep Bite', 'TADs', 'Intrusion', 'Biomechanics', 'Finishing', 'Case Study'],
    transcript: `A 4.3 mm deep bite — the upper incisors cover the lower teeth.

From the front, the overlap is the whole problem: the lower incisors almost disappear.

In profile, the uppers sit 1.5 mm forward, tipped 10 degrees.

The lower arch shows why: the incisors over-erupted on a retruded curve of Spee.

Leveling straightens the teeth, but it does not intrude anything. The overbite barely changes.

Two mini-implants go in between the lateral and canine roots, one on each side.

Each chain runs from the screw head to the wire at the central–lateral embrasure. Eighty grams, pulling up and back.

The segment intrudes as it retracts, and a six-to-six chain holds the arch together.

Phase two: rectangular wire, and torque takes over as the incisors rise.

The screws come out, and a passive wire lets the bite settle.

Two point three millimetres of overbite, normal overjet, midlines on.`,
    durationSeconds: 89.5,
    featured: true,
    difficulty: 'hard'
    // ar: {
    //   file: 'deep-bite-tad-anterior-intrusion-ar.mp4',
    //   poster: 'full-poster-ar.jpg',
    //   title: 'العضة العميقة — إدخال أمامي بالزرعات الدقيقة',
    //   description: '…',
    //   transcript: '…',
    //   durationSeconds: 91
    // }
  },
  {
    file: 'diagnosis.mp4',
    poster: 'diagnosis-poster.jpg',
    title: 'Reading a 4.3 mm Deep Bite',
    description:
      'A close reading of the records: full-cover overbite from the front, 1.5 mm of overjet and 10° of tip in profile, and a retruded curve of Spee explaining why the lower incisors over-erupted. Chapter clip from the full case.',
    tags: ['Diagnosis', 'Deep Bite', 'Cephalometrics', 'Records', 'Case Excerpt'],
    transcript: `A 4.3 mm deep bite — the upper incisors cover the lower teeth.

From the front, the overlap is the whole problem: the lower incisors almost disappear.

In profile, the uppers sit 1.5 mm forward, tipped 10 degrees; the lower incisors over-erupted on a retruded curve of Spee.`,
    durationSeconds: 22.35,
    featured: false,
    difficulty: 'basic'
  },
  {
    file: 'technique.mp4',
    poster: 'technique-poster.jpg',
    title: 'Mini-Implant Intrusion, Step by Step',
    description:
      'Two TADs between the lateral and canine roots, one per side. Each chain runs from the screw head to the wire at the central–lateral embrasure at 80 g. Watch the force vector: the segment intrudes as it retracts while a six-to-six chain holds the arch. Chapter clip from the full case.',
    tags: ['TADs', 'Intrusion', 'Power Chain', 'Biomechanics', 'Case Excerpt'],
    transcript: `Two mini-implants go in between the lateral and canine roots, one on each side.

Each chain runs from the screw head to the wire at the central–lateral embrasure.

Eighty grams, pulling up and back. The segment intrudes as it retracts, while a six-to-six chain holds the arch together.`,
    durationSeconds: 17.6,
    featured: false,
    difficulty: 'medium'
  },
  {
    file: 'finishing.mp4',
    poster: 'finishing-poster.jpg',
    title: 'Finishing a Deep Bite',
    description:
      'Phase two: rectangular wire and torque take over as the incisors rise. The mini-implants come out, a passive wire lets the bite settle, and the case finishes at 2.3 mm of overbite with normal overjet and midlines on. Chapter clip from the full case.',
    tags: ['Finishing', 'Torque', 'Retention', 'Deep Bite', 'Case Excerpt'],
    transcript: `Phase two: rectangular wire, and torque takes over as the incisors rise.

The screws come out, and a passive wire lets the bite settle.

Two point three millimetres of overbite, normal overjet, midlines on.`,
    durationSeconds: 24,
    featured: false,
    difficulty: 'medium'
  }
];

function cookieFrom(response) {
  const raw = response.headers.getSetCookie?.() ?? [];
  const setCookie = raw[0] ?? response.headers.get('set-cookie');
  if (!setCookie) throw new Error('Login did not return a session cookie.');
  return setCookie.split(';')[0];
}

async function json(response) {
  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }
  if (!response.ok) {
    const message = body?.message ?? body?.error ?? `HTTP ${response.status}`;
    throw new Error(message);
  }
  return body;
}

async function upload(cookie, kind, path, contentType) {
  const file = await readFile(path);
  const size = (await stat(path)).size;
  const response = await fetch(
    `${BASE_URL}/api/admin/media?kind=${kind}&filename=${encodeURIComponent(basename(path))}`,
    {
      method: 'POST',
      headers: {
        cookie,
        'content-type': contentType,
        'content-length': String(size)
      },
      body: file
    }
  );
  return json(response);
}

function localePayload(locale) {
  if (!locale || !locale.videoKey) return null;
  return {
    title: locale.title,
    description: locale.description,
    transcript: locale.transcript,
    videoKey: locale.videoKey,
    posterKey: locale.posterKey,
    previewKey: locale.previewKey,
    durationSeconds: locale.durationSeconds,
    width: locale.width,
    height: locale.height
  };
}

function sameLocale(current, target) {
  if (!current || !target) return false;
  return (
    current.title === target.title &&
    current.description === target.description &&
    current.transcript === target.transcript &&
    current.videoKey === target.videoKey &&
    current.posterKey === target.posterKey &&
    current.durationSeconds === target.durationSeconds
  );
}

async function uploadLocale(cookie, data, label) {
  const videoPath = join(SEED_DIR, data.file);
  const posterPath = join(SEED_DIR, data.poster);
  const fileStat = await stat(videoPath);
  console.log(`  uploading ${label} ${data.file} (${(fileStat.size / 1024 / 1024).toFixed(1)} MB)`);
  const media = await upload(cookie, 'video', videoPath, 'video/mp4');
  const poster = await upload(cookie, 'poster', posterPath, 'image/jpeg');
  return {
    title: data.title,
    description: data.description,
    transcript: data.transcript,
    videoKey: media.key,
    posterKey: poster.key,
    previewKey: null,
    durationSeconds: data.durationSeconds,
    width: 1080,
    height: 1920
  };
}

async function buildLocale(cookie, current, data, label) {
  if (current?.videoKey) {
    return {
      title: data.title,
      description: data.description,
      transcript: data.transcript,
      videoKey: current.videoKey,
      posterKey: current.posterKey,
      previewKey: current.previewKey,
      durationSeconds: data.durationSeconds ?? current.durationSeconds,
      width: current.width,
      height: current.height
    };
  }
  return uploadLocale(cookie, data, label);
}

async function main() {
  if (!USERNAME || !PASSWORD) {
    throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD (or use --env-file=.dev.vars).');
  }
  console.log(`Seeding ${BASE_URL} as ${USERNAME}`);
  const loginResponse = await fetch(`${BASE_URL}/api/admin/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: USERNAME, password: PASSWORD })
  });
  await json(loginResponse);
  const cookie = cookieFrom(loginResponse);
  console.log('  authenticated');

  const existing = await json(
    await fetch(`${BASE_URL}/api/admin/videos`, { headers: { cookie } })
  );
  const existingByTitle = new Map(
    existing.videos.map((video) => [video.locales.en.title || video.locales.ar.title, video])
  );

  for (const video of VIDEOS) {
    const current = existingByTitle.get(video.title);
    const en = await buildLocale(cookie, current?.locales.en, video, 'English');
    const ar = video.ar
      ? await buildLocale(cookie, current?.locales.ar, video.ar, 'Arabic')
      : localePayload(current?.locales.ar);

    if (
      current &&
      current.difficulty === video.difficulty &&
      sameLocale(current.locales.en, en) &&
      (ar ? sameLocale(current.locales.ar, ar) : !current.locales.ar.complete)
    ) {
      console.log(`  skip (exists): ${video.title}`);
      continue;
    }

    const payload = {
      difficulty: video.difficulty,
      tags: video.tags,
      status: 'published',
      featured: video.featured,
      locales: { en, ar }
    };

    if (current) {
      await json(
        await fetch(`${BASE_URL}/api/admin/videos/${current.id}`, {
          method: 'PATCH',
          headers: { cookie, 'content-type': 'application/json' },
          body: JSON.stringify(payload)
        })
      );
      console.log(`  updated: ${video.title}`);
    } else {
      const created = await json(
        await fetch(`${BASE_URL}/api/admin/videos`, {
          method: 'POST',
          headers: { cookie, 'content-type': 'application/json' },
          body: JSON.stringify(payload)
        })
      );
      console.log(`  published: ${created.video.locales.en.title} → /watch/${created.video.slug}`);
    }
  }

  const result = await json(await fetch(`${BASE_URL}/api/videos?limit=100`));
  const arabic = await json(await fetch(`${BASE_URL}/api/videos?limit=100&lang=ar`));
  console.log(
    `\nLibrary now has ${result.videos.length} English reel(s) and ${arabic.videos.length} Arabic reel(s).`
  );
}

main().catch((error) => {
  console.error(`\nSeed failed: ${error.message}`);
  process.exitCode = 1;
});
