'use client';

import { useEffect, useMemo, useState, type DragEvent, type FormEvent } from 'react';
import { CheckIcon, UploadIcon } from '@/components/Icons';
import { useRequireRole } from '@/hooks/useRole';
import { createPost, errorMessage } from '@/lib/api';

const MAX_MB = 100;

export default function UploadPage() {
  const allowed = useRequireRole('partner');
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [dragging, setDragging] = useState(false);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => (preview ? URL.revokeObjectURL(preview) : undefined), [preview]);

  function pick(f: File | undefined | null) {
    if (!f) return;
    if (!f.type.startsWith('video/')) return setError('Choose a video file (MP4, MOV or WebM).');
    if (f.size > MAX_MB * 1024 * 1024) return setError(`Keep the video under ${MAX_MB} MB.`);
    setError(null);
    setDone(false);
    setFile(f);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    pick(e.dataTransfer.files[0]);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if (!file) return setError('Add a video first.');
    if (name.trim().length < 2) return setError('Give the dish a name.');
    if (description.trim().length < 5) return setError('Add a short description.');

    const form = new FormData();
    form.append('video', file);
    form.append('name', name.trim());
    form.append('description', description.trim());

    setError(null);
    setBusy(true);
    setProgress(0);
    try {
      await createPost(form, setProgress);
      setDone(true);
      setFile(null);
      setName('');
      setDescription('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!allowed) return null;

  return (
    <div className="container page page--narrow">
      <title>Upload video | Bite</title>
      <div className="page__head">
        <h1 className="page__title">Upload a dish video</h1>
      </div>

      {done && (
        <div className="alert alert--ok" role="status">
          <CheckIcon size={18} /> Your video is live. Add another whenever you&apos;re ready.
        </div>
      )}
      {error && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="upload">
        {preview ? (
          <div className="upload__preview">
            <video src={preview} controls playsInline muted />
            <button type="button" className="btn btn--line btn--sm" onClick={() => setFile(null)} disabled={busy}>
              Choose a different video
            </button>
          </div>
        ) : (
          <label
            className={dragging ? 'drop is-drag' : 'drop'}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <input type="file" accept="video/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
            <UploadIcon size={30} />
            <strong>Drop a video here, or browse</strong>
            <span className="muted">MP4, MOV or WebM, up to {MAX_MB} MB. Vertical videos look best.</span>
          </label>
        )}

        <div className="upload__fields">
          <div className="field">
            <label htmlFor="dish-name">Dish name</label>
            <input
              id="dish-name"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label htmlFor="dish-desc">Description</label>
            <textarea
              id="dish-desc"
              value={description}
              maxLength={500}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
            />
            <span className="field__hint">{description.length}/500</span>
          </div>

          {busy && (
            <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${progress}%` }} />
            </div>
          )}

          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
            {busy ? `Uploading ${progress}%` : 'Publish video'}
          </button>
        </div>
      </form>
    </div>
  );
}
