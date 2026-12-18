import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent
} from 'react';
import {
  Check,
  ImagePlus,
  Info,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  UploadCloud,
  Video,
  X
} from 'lucide-react';
import type {
  AdminVideo,
  AdminVideoLocale,
  Difficulty,
  UploadedMedia,
  VideoDraftPayload,
  VideoLang,
  VideoStatus
} from '../../shared/types';
import {
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  LIMITS,
  POSTER_TYPES,
  VIDEO_LANGS,
  VIDEO_TYPES
} from '../../shared/types';
import { adminCreateVideo, adminUpdateVideo, uploadMedia } from '../lib/api';
import { formatBytes, formatDuration } from '../lib/format';
import { probeVideo, type ProbedVideo } from '../lib/upload';
import { useToast } from '../components/Toast';
import { Dialog } from '../components/Dialog';

type Phase = 'idle' | 'video' | 'poster' | 'saving';

interface VideoEditorProps {
  video: AdminVideo | null;
  knownTags: string[];
  onClose: () => void;
  onSaved: (video: AdminVideo) => void;
}

interface LocaleEditorState {
  title: string;
  description: string;
  transcript: string;
  file: File | null;
  fileUrl: string | null;
  probe: ProbedVideo | null;
  probing: boolean;
  probeError: string | null;
  posterPreview: string | null;
  posterBlob: Blob | null;
  posterKey: string | null;
  posterDirty: boolean;
  uploadedVideo: UploadedMedia | null;
  uploadedPoster: UploadedMedia | null;
}

interface LocalePlan {
  lang: VideoLang;
  include: boolean;
  state: LocaleEditorState;
  existing: AdminVideoLocale | undefined;
}

function languageName(lang: VideoLang): string {
  return lang === 'ar' ? 'Arabic' : 'English';
}

function cleanTag(value: string): string {
  return value
    .replace(/[#＃]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, LIMITS.tagLength);
}

function titleFromFilename(filename: string): string {
  const stem = filename
    .replace(/\.[^.]+$/, '')
    .replace(/(?:[-_ ](?:final|reel|export|v\d+))+$/gi, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!stem) return '';
  return stem.replace(/\b\w/g, (character) => character.toUpperCase()).slice(0, LIMITS.title);
}

function isVideoFile(file: File): boolean {
  return (
    (VIDEO_TYPES as readonly string[]).includes(file.type) ||
    /\.(mp4|webm|mov)$/i.test(file.name)
  );
}

function isImageFile(file: File): boolean {
  return (
    (POSTER_TYPES as readonly string[]).includes(file.type) ||
    /\.(jpe?g|png|webp)$/i.test(file.name)
  );
}

function initialLocale(video: AdminVideo | null, lang: VideoLang): LocaleEditorState {
  const locale = video?.locales[lang];
  return {
    title: locale?.title ?? '',
    description: locale?.description ?? '',
    transcript: locale?.transcript ?? '',
    file: null,
    fileUrl: locale?.videoUrl ?? null,
    probe: null,
    probing: false,
    probeError: null,
    posterPreview: locale?.posterUrl ?? null,
    posterBlob: null,
    posterKey: locale?.posterKey ?? null,
    posterDirty: false,
    uploadedVideo: null,
    uploadedPoster: null
  };
}

function isLocaleExisting(locale: AdminVideoLocale | undefined): boolean {
  if (!locale) return false;
  return Boolean(
    locale.title ||
      locale.description ||
      locale.transcript ||
      locale.videoKey ||
      locale.posterKey
  );
}

export function VideoEditor({ video, knownTags, onClose, onSaved }: VideoEditorProps) {
  const { toast } = useToast();
  const isEditing = Boolean(video);

  const [activeLang, setActiveLang] = useState<VideoLang>('en');
  const [locales, setLocales] = useState<Record<VideoLang, LocaleEditorState>>(() => ({
    en: initialLocale(video, 'en'),
    ar: initialLocale(video, 'ar')
  }));

  const [tags, setTags] = useState<string[]>(video?.tags ?? []);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState<VideoStatus>(video?.status ?? 'published');
  const [featured, setFeatured] = useState(video?.featured ?? false);
  const [difficulty, setDifficulty] = useState<Difficulty>(video?.difficulty ?? 'basic');

  const [phase, setPhase] = useState<Phase>('idle');
  const [phaseLabel, setPhaseLabel] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const videoInputRef = useRef<HTMLInputElement>(null);
  const posterInputRef = useRef<HTMLInputElement>(null);
  const videoObjectUrls = useRef<Partial<Record<VideoLang, string>>>({});
  const posterObjectUrls = useRef<Partial<Record<VideoLang, string>>>({});
  const probeGenerations = useRef<Record<VideoLang, number>>({ en: 0, ar: 0 });
  const busy = phase !== 'idle';

  const active = locales[activeLang];

  useEffect(() => {
    return () => {
      for (const url of Object.values(videoObjectUrls.current)) {
        if (url) URL.revokeObjectURL(url);
      }
      for (const url of Object.values(posterObjectUrls.current)) {
        if (url) URL.revokeObjectURL(url);
      }
      for (const lang of VIDEO_LANGS) probeGenerations.current[lang] += 1;
    };
  }, []);

  const updateLocale = useCallback(
    (lang: VideoLang, patch: Partial<LocaleEditorState>) => {
      setLocales((current) => ({
        ...current,
        [lang]: { ...current[lang], ...patch }
      }));
    },
    []
  );

  const requestClose = useCallback(() => {
    if (busy) {
      toast('The save is still running. Wait for it to finish.', 'default');
      return;
    }
    onClose();
  }, [busy, onClose, toast]);

  const attachPosterBlob = useCallback(
    (lang: VideoLang, blob: Blob) => {
      const previous = posterObjectUrls.current[lang];
      if (previous) URL.revokeObjectURL(previous);
      const url = URL.createObjectURL(blob);
      posterObjectUrls.current[lang] = url;
      updateLocale(lang, {
        posterPreview: url,
        posterBlob: blob,
        posterKey: null,
        uploadedPoster: null,
        posterDirty: true
      });
    },
    [updateLocale]
  );

  const clearPoster = useCallback(
    (lang: VideoLang) => {
      const previous = posterObjectUrls.current[lang];
      if (previous) {
        URL.revokeObjectURL(previous);
        delete posterObjectUrls.current[lang];
      }
      updateLocale(lang, {
        posterPreview: null,
        posterBlob: null,
        posterKey: null,
        uploadedPoster: null,
        posterDirty: true
      });
    },
    [updateLocale]
  );

  const readVideo = useCallback(
    async (lang: VideoLang, candidate: File) => {
      if (!isVideoFile(candidate)) {
        setError('Choose an MP4, WebM or MOV video.');
        return;
      }
      if (candidate.size > LIMITS.videoBytes) {
        setError(`That file is ${formatBytes(candidate.size)}. The limit is 100 MB.`);
        return;
      }
      const generation = ++probeGenerations.current[lang];
      setError(null);
      const previous = videoObjectUrls.current[lang];
      if (previous) URL.revokeObjectURL(previous);
      const url = URL.createObjectURL(candidate);
      videoObjectUrls.current[lang] = url;

      const current = locales[lang];
      updateLocale(lang, {
        file: candidate,
        fileUrl: url,
        uploadedVideo: null,
        probe: null,
        probeError: null,
        probing: true,
        ...(current.title.trim() ? {} : { title: titleFromFilename(candidate.name) })
      });

      try {
        const result = await probeVideo(candidate);
        if (probeGenerations.current[lang] !== generation) return;
        updateLocale(lang, { probe: result });
        if (result.poster) {
          attachPosterBlob(lang, result.poster);
        } else {
          clearPoster(lang);
        }
      } catch (caught) {
        if (probeGenerations.current[lang] !== generation) return;
        updateLocale(lang, {
          probeError:
            caught instanceof Error
              ? caught.message
            : 'The browser could not read this video. MP4 H.264 is the most compatible format.'
        });
      } finally {
        if (probeGenerations.current[lang] !== generation) return;
        updateLocale(lang, { probing: false });
      }
    },
    [attachPosterBlob, clearPoster, locales, updateLocale]
  );

  const readPoster = useCallback(
    (lang: VideoLang, candidate: File) => {
      if (!isImageFile(candidate)) {
        setError('The poster must be a JPEG, PNG or WebP image.');
        return;
      }
      if (candidate.size > LIMITS.posterBytes) {
        setError(`That poster is ${formatBytes(candidate.size)}. The limit is 8 MB.`);
        return;
      }
      setError(null);
      attachPosterBlob(lang, candidate);
    },
    [attachPosterBlob]
  );

  const addTag = useCallback(
    (raw: string) => {
      const next = cleanTag(raw);
      if (!next) return;
      if (tags.some((tag) => tag.toLowerCase() === next.toLowerCase())) {
        setTagInput('');
        return;
      }
      if (tags.length >= LIMITS.tags) {
        toast(`A reel can carry up to ${LIMITS.tags} tags.`, 'default');
        return;
      }
      setTags((current) => [...current, next]);
      setTagInput('');
    },
    [tags, toast]
  );

  const onTagKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      if (!tagInput.trim()) return;
      event.preventDefault();
      addTag(tagInput);
    }
    if (event.key === 'Backspace' && !tagInput && tags.length) {
      setTags((current) => current.slice(0, -1));
    }
  };

  const suggestions = knownTags
    .filter((tag) => !tags.some((selected) => selected.toLowerCase() === tag.toLowerCase()))
    .slice(0, 8);

  const buildTags = (): string[] => {
    const pending = cleanTag(tagInput);
    if (!pending) return tags;
    if (tags.some((tag) => tag.toLowerCase() === pending.toLowerCase())) return tags;
    return [...tags, pending].slice(0, LIMITS.tags);
  };

  const localeReady = (lang: VideoLang): boolean => {
    const state = locales[lang];
    const existingKey = video?.locales[lang].videoKey;
    return Boolean(state.title.trim() && (state.file || state.uploadedVideo || existingKey));
  };

  const selectLanguage = (lang: VideoLang) => {
    if (busy) return;
    setActiveLang(lang);
    setError(null);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    const finalTags = buildTags();
    if (finalTags.length > LIMITS.tags) {
      setError(`Use no more than ${LIMITS.tags} tags.`);
      return;
    }

    const plans: LocalePlan[] = [];
    for (const lang of VIDEO_LANGS) {
      const state = locales[lang];
      const existing = video?.locales[lang];
      const title = state.title.replace(/\s+/g, ' ').trim();
      const hasExisting = isLocaleExisting(existing);

      if (!title) {
        if (state.file || state.posterBlob || state.posterDirty) {
          setError(`Give the ${languageName(lang)} version a title before saving its media.`);
          return;
        }
        plans.push({ lang, include: false, state, existing });
        continue;
      }

      if (title.length > LIMITS.title) {
        setError(`The ${languageName(lang)} title must be ${LIMITS.title} characters or fewer.`);
        return;
      }
      if (state.description.length > LIMITS.description) {
        setError(
          `The ${languageName(lang)} description must be ${LIMITS.description} characters or fewer.`
        );
        return;
      }
      if (state.transcript.length > LIMITS.transcript) {
        setError(
          `The ${languageName(lang)} transcript must be ${LIMITS.transcript} characters or fewer.`
        );
        return;
      }

      const hasVideo = Boolean(state.file || state.uploadedVideo || existing?.videoKey);
      if (!hasVideo) {
        setError(`Choose a video file for the ${languageName(lang)} version.`);
        return;
      }
      if (lang === 'en' && !hasExisting && !state.file && !state.uploadedVideo) {
        setError('Choose an English video file to upload.');
        return;
      }

      plans.push({ lang, include: true, state, existing });
    }

    if (!plans.some((plan) => plan.include)) {
      setError('Add an English or Arabic video before saving.');
      return;
    }

    setError(null);
    setProgress(0);

    const uploadTasks = plans.reduce((count, plan) => {
      if (!plan.include) return count;
      const needsVideo = Boolean(plan.state.file && !plan.state.uploadedVideo);
      const needsPoster = Boolean(plan.state.posterBlob && !plan.state.uploadedPoster);
      return count + Number(needsVideo) + Number(needsPoster);
    }, 0);
    const totalTasks = uploadTasks + 1;
    let done = 0;
    const report = (fraction: number) => {
      setProgress(Math.min(99, Math.round(((done + Math.max(0, Math.min(1, fraction))) / totalTasks) * 100)));
    };

    try {
      for (const plan of plans) {
        if (!plan.include) continue;
        const { state, lang } = plan;
        if (state.file && !state.uploadedVideo) {
          setPhase('video');
          setPhaseLabel(`Uploading ${languageName(lang)} video`);
          const uploaded = await uploadMedia(state.file, 'video', state.file.name, report);
          state.uploadedVideo = uploaded;
          updateLocale(lang, { uploadedVideo: uploaded });
          done += 1;
          report(0);
        }
        if (state.posterBlob && !state.uploadedPoster) {
          setPhase('poster');
          setPhaseLabel(`Uploading ${languageName(lang)} poster`);
          const posterFile =
            state.posterBlob instanceof File
              ? state.posterBlob
              : new File([state.posterBlob], `${lang}-poster.jpg`, {
                  type: state.posterBlob.type || 'image/jpeg'
                });
          const uploaded = await uploadMedia(posterFile, 'poster', posterFile.name, report);
          state.uploadedPoster = uploaded;
          state.posterKey = uploaded.key;
          updateLocale(lang, { uploadedPoster: uploaded, posterKey: uploaded.key });
          done += 1;
          report(0);
        }
      }

      const payloadLocales: NonNullable<VideoDraftPayload['locales']> = {};
      for (const plan of plans) {
        if (!plan.include) {
          payloadLocales[plan.lang] = null;
          continue;
        }
        const { state, existing, lang } = plan;
        const videoKey = state.uploadedVideo?.key ?? existing?.videoKey ?? null;
        if (!videoKey) throw new Error(`The ${languageName(lang)} video did not finish uploading.`);
        const posterKey = state.posterBlob
          ? (state.uploadedPoster?.key ?? state.posterKey ?? null)
          : state.posterDirty
            ? null
            : (existing?.posterKey ?? null);

        payloadLocales[lang] = {
          title: state.title.replace(/\s+/g, ' ').trim(),
          description: state.description.trim(),
          transcript: state.transcript.trim(),
          videoKey,
          posterKey,
          previewKey: existing?.previewKey ?? null,
          durationSeconds: state.probe?.durationSeconds ?? existing?.durationSeconds ?? 0,
          width: state.probe?.width ?? existing?.width ?? 0,
          height: state.probe?.height ?? existing?.height ?? 0
        };
      }

      const payload: VideoDraftPayload = {
        difficulty,
        tags: finalTags,
        status,
        featured,
        locales: payloadLocales
      };

      setPhase('saving');
      setPhaseLabel('Saving to the library');
      report(0.5);
      const saved = video
        ? await adminUpdateVideo(video.id, payload)
        : await adminCreateVideo(payload);
      setProgress(100);
      onSaved(saved);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The reel could not be saved.');
      setPhase('idle');
      setPhaseLabel('');
      setProgress(0);
    }
  };

  const activeFileUrl = active.fileUrl;
  const activeVideoUrl = video?.locales[activeLang].videoUrl ?? null;
  const fileLabel = active.file ? 'New upload' : 'Current video';
  const isArabic = activeLang === 'ar';

  return (
    <Dialog
      open
      onClose={requestClose}
      label={isEditing ? 'Edit reel' : 'Add a reel'}
      className="editor-dialog-wrap"
    >
      <form className="editor" onSubmit={(event) => void save(event)}>
        <header className="editor__header">
          <p className="eyebrow">{isEditing ? 'Edit the library' : 'New to the library'}</p>
          <h2>{isEditing ? 'Edit this reel' : 'Add a reel'}</h2>
          <p>
            Upload an English video and an Arabic video for the same case. The title, description
            and transcript are written separately for each language; the case ID, URL slug,
            difficulty, tags, visibility and counters are shared.
          </p>
        </header>

        <div className="editor__body">
          <div className="editor__media">
            <div
              className={`dropzone ${dragActive ? 'is-dragging' : ''} ${activeFileUrl ? 'has-file' : ''}`.trim()}
              onDragOver={(event: DragEvent<HTMLDivElement>) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(event: DragEvent<HTMLDivElement>) => {
                event.preventDefault();
                setDragActive(false);
                const dropped = event.dataTransfer.files[0];
                if (dropped) void readVideo(activeLang, dropped);
              }}
            >
              {activeFileUrl ? (
                <div className="dropzone__preview">
                  <video
                    key={activeFileUrl}
                    src={activeFileUrl}
                    poster={active.posterPreview ?? undefined}
                    controls
                    playsInline
                    preload="metadata"
                  />
                  <div className="dropzone__overlay">
                    <span className="dropzone__badge">
                      <Video size={13} aria-hidden="true" />
                      {languageName(activeLang)} · {fileLabel}
                    </span>
                    <button
                      type="button"
                      className="dropzone__replace"
                      onClick={() => videoInputRef.current?.click()}
                      disabled={busy}
                    >
                      <Pencil size={13} aria-hidden="true" />
                      {active.file ? 'Change file' : 'Replace video'}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="dropzone__empty"
                  onClick={() => videoInputRef.current?.click()}
                  disabled={busy}
                >
                  <span className="dropzone__icon">
                    <UploadCloud size={26} aria-hidden="true" />
                  </span>
                  <strong>Drop the {languageName(activeLang)} vertical reel here</strong>
                  <span>or choose a file from your computer</span>
                  <small>MP4 · WebM · MOV — up to 100 MB</small>
                </button>
              )}
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                className="sr-only"
                onChange={(event) => {
                  const chosen = event.target.files?.[0];
                  if (chosen) void readVideo(activeLang, chosen);
                  event.target.value = '';
                }}
              />
            </div>

            {active.file && (
              <div className="file-meta">
                <div>
                  <strong>{active.file.name}</strong>
                  <span>
                    {formatBytes(active.file.size)}
                    {active.probe
                      ? ` · ${active.probe.width} × ${active.probe.height} · ${formatDuration(active.probe.durationSeconds)}`
                      : ''}
                  </span>
                </div>
                {active.probing && <Loader2 size={16} className="spin" aria-label="Reading video" />}
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Remove selected video"
                  onClick={() => {
                    const previous = videoObjectUrls.current[activeLang];
                    if (previous) {
                      URL.revokeObjectURL(previous);
                      delete videoObjectUrls.current[activeLang];
                    }
                    updateLocale(activeLang, {
                      file: null,
                      probe: null,
                      uploadedVideo: null,
                      probeError: null,
                      fileUrl: activeVideoUrl
                    });
                    setProgress(0);
                  }}
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {active.probeError && (
              <p className="editor__warning">
                <Info size={14} aria-hidden="true" />
                {active.probeError}
              </p>
            )}

            <div className="poster-panel">
              <div className="poster-panel__preview">
                {active.posterPreview ? (
                  <img src={active.posterPreview} alt="Poster preview" />
                ) : (
                  <span>
                    <ImagePlus size={20} aria-hidden="true" />
                  </span>
                )}
              </div>
              <div className="poster-panel__copy">
                <strong>Library poster · {languageName(activeLang)}</strong>
                <p>
                  Auto-captured from the video, or add your own 9:16 still. This is what the grid and
                  social shares show for this language.
                </p>
                <div className="poster-panel__actions">
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => posterInputRef.current?.click()}
                    disabled={busy}
                  >
                    <ImagePlus size={13} aria-hidden="true" />
                    {active.posterPreview ? 'Replace poster' : 'Add poster'}
                  </button>
                  {active.posterPreview && (
                    <button
                      type="button"
                      className="text-button text-button--muted"
                      onClick={() => clearPoster(activeLang)}
                      disabled={busy}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      Remove
                    </button>
                  )}
                </div>
                <input
                  ref={posterInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) => {
                    const chosen = event.target.files?.[0];
                    if (chosen) readPoster(activeLang, chosen);
                    event.target.value = '';
                  }}
                />
              </div>
            </div>

            <p className="editor__media-note">
              <Info size={13} aria-hidden="true" />
              9:16 footage at 1080 × 1920 looks best. The feed plays vertical video full-screen and
              letterboxes other ratios.
            </p>
          </div>

          <div className="editor__fields">
            <div className="editor__lang-tabs" role="tablist" aria-label="Language version">
              {VIDEO_LANGS.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  role="tab"
                  aria-selected={activeLang === lang}
                  className={activeLang === lang ? 'is-active' : ''}
                  onClick={() => selectLanguage(lang)}
                  disabled={busy}
                >
                  <span>{languageName(lang)}</span>
                  <small className={localeReady(lang) ? 'is-ready' : ''}>
                    {localeReady(lang) ? 'Ready' : 'Missing'}
                  </small>
                </button>
              ))}
            </div>

            <label className="field field--dark">
              <span className="field__label">
                Title · {languageName(activeLang)}
                <em>
                  {active.title.length}/{LIMITS.title}
                </em>
              </span>
              <input
                type="text"
                value={active.title}
                onChange={(event) => updateLocale(activeLang, { title: event.target.value })}
                placeholder={
                  isArabic
                    ? 'عنوان الحالة بالعربية'
                    : 'e.g. Deep Bite — TAD Anterior Intrusion'
                }
                maxLength={LIMITS.title}
                data-autofocus
              />
            </label>

            <label className="field field--dark">
              <span className="field__label">
                Description · {languageName(activeLang)}
                <em>
                  {active.description.length}/{LIMITS.description}
                </em>
              </span>
              <textarea
                value={active.description}
                onChange={(event) =>
                  updateLocale(activeLang, { description: event.target.value })
                }
                placeholder={
                  isArabic
                    ? 'ما هي الحالة؟ وما الميكانيكا؟ وما الذي يجب أن يلاحظه المشاهد؟'
                    : 'What is the case, what are the mechanics, and what should the viewer watch for?'
                }
                rows={5}
                maxLength={LIMITS.description}
              />
            </label>

            <label className="field field--dark">
              <span className="field__label">
                Transcript · {languageName(activeLang)}
                <em>
                  {active.transcript.length}/{LIMITS.transcript}
                </em>
              </span>
              <textarea
                value={active.transcript}
                onChange={(event) =>
                  updateLocale(activeLang, { transcript: event.target.value })
                }
                placeholder={
                  isArabic
                    ? 'اختياري. الصق النص المرافق أو التعليقات — يجعله متاحًا وقابلًا للبحث والاقتباس.'
                    : 'Optional. Paste the narration or caption text — it makes the reel accessible, searchable and citable.'
                }
                rows={4}
                maxLength={LIMITS.transcript}
              />
              <p className="field__hint">
                Shown in the player and included in the structured data, RSS feed and LLM index for
                this language.
              </p>
            </label>

            <div className="field field--dark">
              <span className="field__label">Difficulty</span>
              <div className="segmented" role="group" aria-label="Difficulty">
                {DIFFICULTIES.map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={difficulty === level ? 'is-active' : ''}
                    onClick={() => setDifficulty(level)}
                    aria-pressed={difficulty === level}
                  >
                    {DIFFICULTY_LABELS[level]}
                  </button>
                ))}
              </div>
              <p className="field__hint">
                Shared by both languages. Shown as a badge and used for the library&apos;s difficulty
                filters.
              </p>
            </div>

            <div className="field field--dark">
              <span className="field__label">
                Tags
                <em>
                  {tags.length}/{LIMITS.tags}
                </em>
              </span>
              <div className="tag-editor">
                {tags.map((tag) => (
                  <span key={tag} className="tag-editor__chip">
                    {tag}
                    <button
                      type="button"
                      onClick={() => setTags((current) => current.filter((item) => item !== tag))}
                      aria-label={`Remove ${tag}`}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={onTagKeyDown}
                  onBlur={() => {
                    if (tagInput.trim()) addTag(tagInput);
                  }}
                  placeholder={tags.length >= LIMITS.tags ? 'Tag limit reached' : 'Add a tag…'}
                  disabled={tags.length >= LIMITS.tags}
                  maxLength={LIMITS.tagLength}
                />
                <button
                  type="button"
                  className="tag-editor__add"
                  onClick={() => addTag(tagInput)}
                  disabled={!tagInput.trim() || tags.length >= LIMITS.tags}
                  aria-label="Add tag"
                >
                  <Plus size={14} />
                </button>
              </div>
              <p className="field__hint">
                Enter or comma to add. Tags are shared by both languages and drive filtering and
                search. {LIMITS.tagLength} characters max.
              </p>
              {suggestions.length > 0 && (
                <div className="tag-suggestions">
                  <span>Existing tags</span>
                  {suggestions.map((tag) => (
                    <button key={tag} type="button" onClick={() => addTag(tag)}>
                      {tag}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="publish-panel">
              <div className="publish-panel__status">
                <span className="field__label">Visibility</span>
                <div className="segmented" role="group" aria-label="Visibility">
                  <button
                    type="button"
                    className={status === 'draft' ? 'is-active' : ''}
                    onClick={() => setStatus('draft')}
                    aria-pressed={status === 'draft'}
                  >
                    Draft
                  </button>
                  <button
                    type="button"
                    className={status === 'published' ? 'is-active' : ''}
                    onClick={() => setStatus('published')}
                    aria-pressed={status === 'published'}
                  >
                    Published
                  </button>
                </div>
                <p className="field__hint">
                  {status === 'published'
                    ? 'Visible in each language library as soon as its language version is complete.'
                    : 'Only signed-in admins can see this reel.'}
                </p>
              </div>
              <label className="toggle-row">
                <span>
                  <strong>
                    <Sparkles size={14} aria-hidden="true" />
                    Feature this reel
                  </strong>
                  <small>Featured cases lead the home page and the start of the feed.</small>
                </span>
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(event) => setFeatured(event.target.checked)}
                />
                <span className="toggle" aria-hidden="true" />
              </label>
            </div>

            {error && (
              <p className="editor__error" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>

        <footer className="editor__footer">
          <div className="editor__footer-status">
            {busy ? (
              <>
                <span className="progress-bar" aria-hidden="true">
                  <span style={{ width: `${progress}%` }} />
                </span>
                <span>
                  {phaseLabel} · {progress}%
                </span>
              </>
            ) : (
              <span className="editor__footer-hint">
                {isEditing
                  ? 'Media can stay as is. Only changed fields are updated.'
                  : status === 'published'
                    ? 'Each completed language goes live in its library as soon as you save.'
                    : 'Your reel stays private until it is published.'}
              </span>
            )}
          </div>
          <div className="editor__footer-actions">
            <button type="button" className="button button--ghost" onClick={requestClose} disabled={busy}>
              Cancel
            </button>
            <button
              type="submit"
              className="button button--mint"
              disabled={busy || active.probing || VIDEO_LANGS.some((lang) => locales[lang].probing)}
            >
              {busy ? (
                <>
                  <Loader2 size={15} className="spin" aria-hidden="true" />
                  Saving…
                </>
              ) : (
                <>
                  <Check size={15} aria-hidden="true" />
                  {isEditing ? 'Save changes' : status === 'published' ? 'Publish reel' : 'Save draft'}
                </>
              )}
            </button>
          </div>
        </footer>
      </form>
    </Dialog>
  );
}
