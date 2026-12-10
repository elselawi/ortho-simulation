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
 * The script logs in with the admin credentials, skips any reel whose title
 * already exists, then uploads media through the same API the studio uses.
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
    featured: true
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
    featured: false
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
    featured: false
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
    featured: false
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
  const existingByTitle = new Map(existing.videos.map((video) => [video.title, video]));

  for (const video of VIDEOS) {
    const current = existingByTitle.get(video.title);
    if (current) {
      if ((current.transcript ?? '') === video.transcript) {
        console.log(`  skip (exists): ${video.title}`);
        continue;
      }
      const payload = {
        title: current.title,
        description: current.description,
        tags: current.tags,
        transcript: video.transcript,
        status: current.status,
        featured: current.featured,
        videoKey: current.videoKey,
        posterKey: current.posterKey,
        previewKey: current.previewKey,
        mimeType: current.mimeType,
        sizeBytes: current.sizeBytes,
        durationSeconds: current.durationSeconds,
        width: current.width,
        height: current.height
      };
      await json(
        await fetch(`${BASE_URL}/api/admin/videos/${current.id}`, {
          method: 'PATCH',
          headers: { cookie, 'content-type': 'application/json' },
          body: JSON.stringify(payload)
        })
      );
      console.log(`  transcript updated: ${video.title}`);
      continue;
    }
    const videoPath = join(SEED_DIR, video.file);
    const posterPath = join(SEED_DIR, video.poster);
    const fileStat = await stat(videoPath);
    console.log(`  uploading ${video.file} (${(fileStat.size / 1024 / 1024).toFixed(1)} MB)`);
    const media = await upload(cookie, 'video', videoPath, 'video/mp4');
    const poster = await upload(cookie, 'poster', posterPath, 'image/jpeg');

    const payload = {
      title: video.title,
      description: video.description,
      tags: video.tags,
      transcript: video.transcript,
      status: 'published',
      featured: video.featured,
      videoKey: media.key,
      posterKey: poster.key,
      previewKey: null,
      mimeType: media.contentType,
      sizeBytes: media.size,
      durationSeconds: video.durationSeconds,
      width: 1080,
      height: 1920
    };
    const created = await json(
      await fetch(`${BASE_URL}/api/admin/videos`, {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify(payload)
      })
    );
    console.log(`  published: ${created.video.title} → /watch/${created.video.slug}`);
  }

  const result = await json(await fetch(`${BASE_URL}/api/videos?limit=100`));
  console.log(`\nLibrary now has ${result.videos.length} published reel(s).`);
}

main().catch((error) => {
  console.error(`\nSeed failed: ${error.message}`);
  process.exitCode = 1;
});
