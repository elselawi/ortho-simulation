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
  UploadedMedia,
  VideoDraftPayload,
  VideoStatus
} from '../../shared/types';
import { LIMITS, POSTER_TYPES, VIDEO_TYPES } from '../../shared/types';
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

export function VideoEditor({ video, knownTags, onClose, onSaved }: VideoEditorProps) {
  const { toast } = useToast();
  const isEditing = Boolean(video);

  const [title, setTitle] = useState(video?.title ?? '');
  const [description, setDescription] = useState(video?.description ?? '');
  const [transcript, setTranscript] = useState(video?.transcript ?? '');
  const [tags, setTags] = useState<string[]>(video?.tags ?? []);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState<VideoStatus>(video?.status ?? 'published');
  const [featured, setFeatured] = useState(video?.featured ?? false);

  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(video?.videoUrl ?? null);
  const [probe, setProbe] = useState<ProbedVideo | null>(null);
  const [probing, setProbing] = useState(false);
  const [probeError, setProbeError] = useState<string | null>(null);

  const [posterPreview, setPosterPreview] = useState<string | null>(video?.posterUrl ?? null);
  const [posterBlob, setPosterBlob] = useState<Blob | null>(null);
  const [posterKey, setPosterKey] = useState<string | null>(video?.posterKey ?? null);
  const [posterDirty, setPosterDirty] = useState(false);

  const [uploadedVideo, setUploadedVideo] = useState<UploadedMedia | null>(null);
  const [uploadedPoster, setUploadedPoster] = useState<UploadedMedia | null>(null);

  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const videoInputRef = useRef<HTMLInputElement>(null);
  const posterInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const posterUrlRef = useRef<string | null>(null);
  const busy = phase !== 'idle';

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      if (posterUrlRef.current) URL.revokeObjectURL(posterUrlRef.current);
    };
  }, []);

  const requestClose = useCallback(() => {
    if (busy) {
      toast('The save is still running. Wait for it to finish.', 'default');
      return;
    }
    onClose();
  }, [busy, onClose, toast]);

  const attachPosterBlob = useCallback((blob: Blob) => {
    if (posterUrlRef.current) URL.revokeObjectURL(posterUrlRef.current);
    const url = URL.createObjectURL(blob);
    posterUrlRef.current = url;
    setPosterPreview(url);
    setPosterBlob(blob);
    setPosterKey(null);
    setUploadedPoster(null);
    setPosterDirty(true);
  }, []);

  const clearPoster = useCallback(() => {
    if (posterUrlRef.current) {
      URL.revokeObjectURL(posterUrlRef.current);
      posterUrlRef.current = null;
    }
    setPosterPreview(null);
    setPosterBlob(null);
    setPosterKey(null);
    setUploadedPoster(null);
    setPosterDirty(true);
  }, []);

  const readVideo = useCallback(
    async (candidate: File) => {
      if (!isVideoFile(candidate)) {
        setError('Choose an MP4, WebM or MOV video.');
        return;
      }
      if (candidate.size > LIMITS.videoBytes) {
        setError(`That file is ${formatBytes(candidate.size)}. The limit is 100 MB.`);
        return;
      }
      setError(null);
      setProbeError(null);
      setProbe(null);
      setFile(candidate);
      setUploadedVideo(null);
      setProgress(0);
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      const url = URL.createObjectURL(candidate);
      objectUrlRef.current = url;
      setFileUrl(url);
      if (!title.trim()) setTitle(titleFromFilename(candidate.name));

      setProbing(true);
      try {
        const result = await probeVideo(candidate);
        setProbe(result);
        if (result.poster) {
          attachPosterBlob(result.poster);
        } else {
          setPosterPreview(null);
          setPosterBlob(null);
          setPosterKey(null);
          setPosterDirty(true);
        }
      } catch (caught) {
        setProbeError(
          caught instanceof Error
            ? caught.message
            : 'The browser could not read this video. MP4 H.264 is the most compatible format.'
        );
      } finally {
        setProbing(false);
      }
    },
    [attachPosterBlob, title]
  );

  const readPoster = useCallback(
    (candidate: File) => {
      if (!isImageFile(candidate)) {
        setError('The poster must be a JPEG, PNG or WebP image.');
        return;
      }
      if (candidate.size > LIMITS.posterBytes) {
        setError(`That poster is ${formatBytes(candidate.size)}. The limit is 8 MB.`);
        return;
      }
      setError(null);
      attachPosterBlob(candidate);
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

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    const finalTitle = title.replace(/\s+/g, ' ').trim();
    const finalTags = buildTags();
    if (!finalTitle) {
      setError('Give the reel a title before saving.');
      return;
    }
    if (finalTitle.length > LIMITS.title) {
      setError(`The title must be ${LIMITS.title} characters or fewer.`);
      return;
    }
    if (description.length > LIMITS.description) {
      setError(`The description must be ${LIMITS.description} characters or fewer.`);
      return;
    }
    if (transcript.length > LIMITS.transcript) {
      setError(`The transcript must be ${LIMITS.transcript} characters or fewer.`);
      return;
    }
    if (!file && !video) {
      setError('Choose a video file to upload.');
      return;
    }
    if (finalTags.length > LIMITS.tags) {
      setError(`Use no more than ${LIMITS.tags} tags.`);
      return;
    }

    setError(null);
    setProgress(0);

    let videoKey = uploadedVideo?.key ?? (video && !file ? video.videoKey : null);
    let mimeType = uploadedVideo?.contentType ?? file?.type ?? video?.mimeType ?? 'video/mp4';
    let sizeBytes = uploadedVideo?.size ?? file?.size ?? video?.sizeBytes ?? 0;
    let durationSeconds = probe?.durationSeconds ?? video?.durationSeconds ?? 0;
    let width = probe?.width ?? video?.width ?? 0;
    let height = probe?.height ?? video?.height ?? 0;

    try {
      if (file && !uploadedVideo) {
        setPhase('video');
        const uploaded = await uploadMedia(file, 'video', file.name, (fraction) => {
          setProgress(Math.round(fraction * 74));
        });
        setUploadedVideo(uploaded);
        videoKey = uploaded.key;
        mimeType = uploaded.contentType;
        sizeBytes = uploaded.size;
      }

      if (!videoKey) throw new Error('The video did not finish uploading. Try again.');

      let nextPosterKey = posterDirty ? (posterKey ?? null) : (video?.posterKey ?? null);
      if (posterBlob) {
        if (uploadedPoster) {
          nextPosterKey = uploadedPoster.key;
        } else {
          setPhase('poster');
          const posterFile =
            posterBlob instanceof File
              ? posterBlob
              : new File([posterBlob], 'poster.jpg', { type: posterBlob.type || 'image/jpeg' });
          const uploaded = await uploadMedia(posterFile, 'poster', posterFile.name, (fraction) => {
            setProgress(74 + Math.round(fraction * 16));
          });
          setUploadedPoster(uploaded);
          nextPosterKey = uploaded.key;
          setPosterKey(uploaded.key);
        }
      } else if (posterDirty) {
        nextPosterKey = null;
      }

      setPhase('saving');
      setProgress(92);

      const payload: VideoDraftPayload = {
        title: finalTitle,
        description: description.trim(),
        tags: finalTags,
        transcript: transcript.trim(),
        status,
        featured,
        videoKey,
        posterKey: nextPosterKey,
        previewKey: video?.previewKey ?? null,
        mimeType,
        sizeBytes,
        durationSeconds,
        width,
        height
      };

      const saved = video
        ? await adminUpdateVideo(video.id, payload)
        : await adminCreateVideo(payload);
      setProgress(100);
      onSaved(saved);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The reel could not be saved.');
      setPhase('idle');
      setProgress(0);
    }
  };

  const phaseLabel =
    phase === 'video'
      ? 'Uploading video'
      : phase === 'poster'
        ? 'Uploading poster'
        : phase === 'saving'
          ? 'Saving to the library'
          : '';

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
            The video lives in Cloudflare R2. The title, tags and case note live in the library and
            make the reel searchable.
          </p>
        </header>

        <div className="editor__body">
          <div className="editor__media">
            <div
              className={`dropzone ${dragActive ? 'is-dragging' : ''} ${fileUrl ? 'has-file' : ''}`.trim()}
              onDragOver={(event: DragEvent<HTMLDivElement>) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(event: DragEvent<HTMLDivElement>) => {
                event.preventDefault();
                setDragActive(false);
                const dropped = event.dataTransfer.files[0];
                if (dropped) void readVideo(dropped);
              }}
            >
              {fileUrl ? (
                <div className="dropzone__preview">
                  <video
                    key={fileUrl}
                    src={fileUrl}
                    poster={posterPreview ?? undefined}
                    controls
                    playsInline
                    preload="metadata"
                  />
                  <div className="dropzone__overlay">
                    <span className="dropzone__badge">
                      <Video size={13} aria-hidden="true" />
                      {file ? 'New upload' : 'Current video'}
                    </span>
                    <button
                      type="button"
                      className="dropzone__replace"
                      onClick={() => videoInputRef.current?.click()}
                    >
                      <Pencil size={13} aria-hidden="true" />
                      {file ? 'Change file' : 'Replace video'}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="dropzone__empty"
                  onClick={() => videoInputRef.current?.click()}
                >
                  <span className="dropzone__icon">
                    <UploadCloud size={26} aria-hidden="true" />
                  </span>
                  <strong>Drop a vertical reel here</strong>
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
                  if (chosen) void readVideo(chosen);
                  event.target.value = '';
                }}
              />
            </div>

            {file && (
              <div className="file-meta">
                <div>
                  <strong>{file.name}</strong>
                  <span>
                    {formatBytes(file.size)}
                    {probe ? ` · ${probe.width} × ${probe.height} · ${formatDuration(probe.durationSeconds)}` : ''}
                  </span>
                </div>
                {probing && <Loader2 size={16} className="spin" aria-label="Reading video" />}
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Remove selected video"
                  onClick={() => {
                    setFile(null);
                    setProbe(null);
                    setUploadedVideo(null);
                    setProbeError(null);
                    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
                    objectUrlRef.current = null;
                    setFileUrl(video?.videoUrl ?? null);
                  }}
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {probeError && (
              <p className="editor__warning">
                <Info size={14} aria-hidden="true" />
                {probeError}
              </p>
            )}

            <div className="poster-panel">
              <div className="poster-panel__preview">
                {posterPreview ? (
                  <img src={posterPreview} alt="Poster preview" />
                ) : (
                  <span>
                    <ImagePlus size={20} aria-hidden="true" />
                  </span>
                )}
              </div>
              <div className="poster-panel__copy">
                <strong>Library poster</strong>
                <p>
                  Auto-captured from the video, or add your own 9:16 still. This is what the grid
                  and social shares show.
                </p>
                <div className="poster-panel__actions">
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => posterInputRef.current?.click()}
                  >
                    <ImagePlus size={13} aria-hidden="true" />
                    {posterPreview ? 'Replace poster' : 'Add poster'}
                  </button>
                  {posterPreview && (
                    <button type="button" className="text-button text-button--muted" onClick={clearPoster}>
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
                    if (chosen) readPoster(chosen);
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
            <label className="field field--dark">
              <span className="field__label">
                Title
                <em>{title.length}/{LIMITS.title}</em>
              </span>
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Deep Bite — TAD Anterior Intrusion"
                maxLength={LIMITS.title}
                required
                data-autofocus
              />
            </label>

            <label className="field field--dark">
              <span className="field__label">
                Description
                <em>{description.length}/{LIMITS.description}</em>
              </span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What is the case, what are the mechanics, and what should the viewer watch for?"
                rows={5}
                maxLength={LIMITS.description}
              />
            </label>

            <label className="field field--dark">
              <span className="field__label">
                Transcript
                <em>{transcript.length}/{LIMITS.transcript}</em>
              </span>
              <textarea
                value={transcript}
                onChange={(event) => setTranscript(event.target.value)}
                placeholder="Optional. Paste the narration or caption text — it makes the reel accessible, searchable and citable."
                rows={4}
                maxLength={LIMITS.transcript}
              />
              <p className="field__hint">
                Shown in the player and included in the structured data, RSS feed and LLM index.
              </p>
            </label>

            <div className="field field--dark">
              <span className="field__label">
                Tags
                <em>{tags.length}/{LIMITS.tags}</em>
              </span>
              <div className="tag-editor">
                {tags.map((tag) => (
                  <span key={tag} className="tag-editor__chip">
                    {tag}
                    <button type="button" onClick={() => setTags((current) => current.filter((item) => item !== tag))} aria-label={`Remove ${tag}`}>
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
                Enter or comma to add. Tags drive filtering and search. {LIMITS.tagLength}{' '}
                characters max.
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
                    ? 'Visible in the library and feed as soon as you save.'
                    : 'Only signed-in admins can see this reel.'}
                </p>
              </div>
              <label className="toggle-row">
                <span>
                  <strong>
                    <Sparkles size={14} aria-hidden="true" />
                    Feature this reel
                  </strong>
                  <small>Featured reels lead the home page and the start of the feed.</small>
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
                    ? 'This reel goes live in the library as soon as you save.'
                    : 'Your reel stays private until it is published.'}
              </span>
            )}
          </div>
          <div className="editor__footer-actions">
            <button type="button" className="button button--ghost" onClick={requestClose} disabled={busy}>
              Cancel
            </button>
            <button type="submit" className="button button--mint" disabled={busy || probing}>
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
