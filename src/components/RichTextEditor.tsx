import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Code2,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Upload,
} from 'lucide-react';
import { sanitizeHtml, uploadMediaFile } from '../services/blogService';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [linkPromptOpen, setLinkPromptOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://');
  const [imagePromptOpen, setImagePromptOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    if (editorRef.current && !previewMode && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '<p></p>';
    }
  }, [value, previewMode]);

  const syncHtml = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const exec = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    syncHtml();
  };

  const insertCodeBlock = () => {
    editorRef.current?.focus();
    const snippet =
      '<pre><code>// Enter technical code or telemetry here\nconst status = "VERIFIED";</code></pre><p><br/></p>';
    document.execCommand('insertHTML', false, snippet);
    syncHtml();
  };

  const insertBlockquote = () => {
    editorRef.current?.focus();
    document.execCommand('formatBlock', false, 'blockquote');
    syncHtml();
  };

  const handleInsertLink = () => {
    const trimmed = linkUrl.trim();
    if (!/^https?:\/\//i.test(trimmed)) return;
    exec('createLink', trimmed);
    setLinkPromptOpen(false);
    setLinkUrl('https://');
  };

  const handleInsertImageUrl = () => {
    const trimmed = imageUrl.trim();
    if (!/^https?:\/\/|^\/src\/assets\//i.test(trimmed)) {
      setUploadError('Enter a valid https:// image URL.');
      return;
    }
    setUploadError('');
    editorRef.current?.focus();
    document.execCommand(
      'insertHTML',
      false,
      `<img src="${trimmed.replace(/"/g, '&quot;')}" alt="Article visual" /><p><br/></p>`,
    );
    syncHtml();
    setImagePromptOpen(false);
    setImageUrl('');
  };

  const handleUploadInlineImage = async (file: File) => {
    setUploadingImage(true);
    setUploadError('');
    try {
      const url = await uploadMediaFile(file, 'gallery');
      editorRef.current?.focus();
      document.execCommand(
        'insertHTML',
        false,
        `<img src="${url}" alt="${file.name.replace(/"/g, '')}" /><p><br/></p>`,
      );
      syncHtml();
      setImagePromptOpen(false);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? `${err.message} You can also paste an image URL above.`
          : 'Upload failed. Paste an image URL instead.',
      );
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div className="border border-outline-variant rounded-sm bg-surface-container overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 border-b border-outline-variant bg-surface">
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1">
          <button
            type="button"
            title="Heading 2"
            onClick={() => exec('formatBlock', 'h2')}
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Heading 3"
            onClick={() => exec('formatBlock', 'h3')}
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
          >
            <Heading3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Paragraph"
            onClick={() => exec('formatBlock', 'p')}
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
          >
            <Pilcrow className="w-4 h-4" />
          </button>
          <span className="h-5 w-px bg-outline-variant mx-1 shrink-0" />
          <button
            type="button"
            title="Bold"
            onClick={() => exec('bold')}
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Italic"
            onClick={() => exec('italic')}
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
          >
            <Italic className="w-4 h-4" />
          </button>
          <span className="h-5 w-px bg-outline-variant mx-1 shrink-0" />
          <button
            type="button"
            title="Bulleted List"
            onClick={() => exec('insertUnorderedList')}
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Numbered List"
            onClick={() => exec('insertOrderedList')}
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <span className="h-5 w-px bg-outline-variant mx-1 shrink-0" />
          <button
            type="button"
            title="Blockquote"
            onClick={insertBlockquote}
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Code Block"
            onClick={insertCodeBlock}
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
          >
            <Code2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Insert Hyperlink"
            onClick={() => {
              setLinkPromptOpen((v) => !v);
              setImagePromptOpen(false);
            }}
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
          >
            <Link2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Insert Image"
            onClick={() => {
              setImagePromptOpen((v) => !v);
              setLinkPromptOpen(false);
            }}
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPreviewMode((p) => !p)}
          className={`self-start sm:self-auto shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
            previewMode
              ? 'bg-primary text-on-primary border-primary'
              : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-primary'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{previewMode ? 'Back to Editor' : 'Live Preview'}</span>
        </button>
      </div>

      {/* Inline Link Drawer */}
      {linkPromptOpen && (
        <div className="p-3 border-b border-outline-variant bg-surface-container-high flex flex-wrap items-center gap-2">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 min-w-[220px] px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={handleInsertLink}
            className="px-3 py-1.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase cursor-pointer"
          >
            Apply Link
          </button>
        </div>
      )}

      {/* Inline Image Drawer */}
      {imagePromptOpen && (
        <div className="p-3 border-b border-outline-variant bg-surface-container-high flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Paste https:// image URL..."
              className="flex-1 min-w-[220px] px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={handleInsertImageUrl}
              className="px-3 py-1.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase cursor-pointer"
            >
              Insert URL
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadInlineImage(file);
              }}
            />
            <button
              type="button"
              disabled={uploadingImage}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-on-surface hover:border-primary font-label text-label-sm uppercase cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
            </button>
          </div>
          {uploadError && (
            <p className="font-body text-body-sm text-error">{uploadError}</p>
          )}
        </div>
      )}

      {/* Editor Surface or Sanitized Preview */}
      {previewMode ? (
        <div
          className="p-4 sm:p-6 min-h-[260px] md:min-h-[340px] rex-prose"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(value) }}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={syncHtml}
          className="p-4 sm:p-6 min-h-[260px] md:min-h-[340px] max-h-[600px] overflow-y-auto rex-prose focus:outline-none"
        />
      )}
    </div>
  );
}
