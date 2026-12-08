import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  ChevronDown,
  Code2,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  RemoveFormatting,
  Underline,
  X,
} from 'lucide-react';
import { resolveMediaUrl, uploadAdminImage } from '../services/adminApi';

const BLOCK_OPTIONS = [
  { tag: 'h1', label: 'Heading 1' },
  { tag: 'h2', label: 'Heading 2' },
  { tag: 'h3', label: 'Heading 3' },
  { tag: 'h4', label: 'Heading 4' },
  { tag: 'p', label: 'Normal' },
];

export default function RichTextEditor({ value, onChange }) {
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const savedRangeRef = useRef(null);
  const formatWrapRef = useRef(null);

  const [mode, setMode] = useState('visual');
  const [linkOpen, setLinkOpen] = useState(false);
  const [formatOpen, setFormatOpen] = useState(false);
  const [activeBlock, setActiveBlock] = useState('p');
  const [anchorText, setAnchorText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');

  useEffect(() => {
    if (
      mode === 'visual' &&
      editorRef.current &&
      editorRef.current.innerHTML !== (value || '')
    ) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value, mode]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (formatWrapRef.current && !formatWrapRef.current.contains(e.target)) {
        setFormatOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const detectActiveBlock = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.current?.contains(sel.anchorNode)) {
      return;
    }
    let node = sel.anchorNode;
    while (node && node !== editorRef.current) {
      if (node.nodeType === 1) {
        const tag = node.tagName.toLowerCase();
        if (['h1', 'h2', 'h3', 'h4', 'p'].includes(tag)) {
          setActiveBlock(tag);
          return;
        }
      }
      node = node.parentNode;
    }
    setActiveBlock('p');
  };

  const exec = (cmd, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
    detectActiveBlock();
  };

  const applyBlockTag = (tag) => {
    editorRef.current?.focus();
    document.execCommand('formatBlock', false, `<${tag}>`);
    setActiveBlock(tag);
    setFormatOpen(false);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const openLinkModal = () => {
    if (mode === 'visual') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
        savedRangeRef.current = sel.getRangeAt(0).cloneRange();
        setAnchorText(sel.toString());
      } else {
        savedRangeRef.current = null;
        setAnchorText('');
      }
    } else {
      setAnchorText('');
    }
    setLinkUrl('');
    setLinkOpen(true);
  };

  const handleInsertLink = (e) => {
    e.preventDefault();
    const url = linkUrl.trim();
    if (!url) return;
    const text = anchorText.trim() || url;
    const safeUrl = url.replace(/"/g, '&quot;');
    const safeText = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const html = `<a href="${safeUrl}">${safeText}</a>`;

    if (mode === 'code') {
      onChange(`${value || ''}${html}`);
      setLinkOpen(false);
      return;
    }

    editorRef.current?.focus();
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
    document.execCommand('insertHTML', false, html);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
    savedRangeRef.current = null;
    setLinkOpen(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await uploadAdminImage(file);
      const imgUrl = resolveMediaUrl(res.url);
      if (mode === 'code') {
        onChange(`${value || ''}<img src="${imgUrl}" alt="" />`);
      } else {
        exec('insertImage', imgUrl);
      }
    } catch (err) {
      window.alert(err.message || 'Image upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="admin-editor-wrap">
      <div className="admin-editor-topbar">
        <div className="admin-editor-topbar-group">
          <button
            type="button"
            className={`admin-btn admin-btn-sm ${
              mode === 'visual' ? 'admin-btn-primary' : 'admin-btn-outline'
            }`}
            onClick={() => setMode('visual')}
          >
            <Eye size={14} aria-hidden="true" />
            Visual Editor
          </button>
          <button
            type="button"
            className={`admin-btn admin-btn-sm ${
              mode === 'code' ? 'admin-btn-primary' : 'admin-btn-outline'
            }`}
            onClick={() => setMode('code')}
          >
            <Code2 size={14} aria-hidden="true" />
            HTML Code
          </button>
        </div>

        <div className="admin-editor-topbar-group">
          <button
            type="button"
            className="admin-btn admin-btn-blue admin-btn-sm"
            onClick={openLinkModal}
          >
            <Link2 size={14} aria-hidden="true" />
            + Insert Link
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-blue admin-btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus size={14} aria-hidden="true" />
            + Insert Image
          </button>
        </div>
      </div>

      {mode === 'visual' && (
        <div className="admin-editor-toolbar" role="toolbar" aria-label="Rich text formatting">
          <div className="admin-format-wrap" ref={formatWrapRef}>
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm admin-format-trigger"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setFormatOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={formatOpen}
              title="Text Format"
            >
              <span>
                {BLOCK_OPTIONS.find((o) => o.tag === activeBlock)?.label || 'Normal'}
              </span>
              <ChevronDown size={14} aria-hidden="true" />
            </button>
            {formatOpen && (
              <div className="admin-format-menu" role="listbox" aria-label="Heading level">
                {BLOCK_OPTIONS.map((opt) => (
                  <button
                    key={opt.tag}
                    type="button"
                    role="option"
                    aria-selected={activeBlock === opt.tag}
                    className={`admin-format-option admin-format-option-${opt.tag} ${
                      activeBlock === opt.tag ? 'active' : ''
                    }`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyBlockTag(opt.tag)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="button" className="admin-btn admin-btn-outline admin-btn-sm" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('bold')} title="Bold">
            <Bold size={14} />
          </button>
          <button type="button" className="admin-btn admin-btn-outline admin-btn-sm" onClick={() => exec('italic')} title="Italic">
            <Italic size={14} />
          </button>
          <button type="button" className="admin-btn admin-btn-outline admin-btn-sm" onClick={() => exec('underline')} title="Underline">
            <Underline size={14} />
          </button>
          <button type="button" className="admin-btn admin-btn-outline admin-btn-sm" onClick={() => exec('formatBlock', 'h2')} title="Heading 2">
            <Heading2 size={14} />
          </button>
          <button type="button" className="admin-btn admin-btn-outline admin-btn-sm" onClick={() => exec('formatBlock', 'h3')} title="Heading 3">
            <Heading3 size={14} />
          </button>
          <button type="button" className="admin-btn admin-btn-outline admin-btn-sm" onClick={() => exec('insertUnorderedList')} title="Bullet List">
            <List size={14} />
          </button>
          <button type="button" className="admin-btn admin-btn-outline admin-btn-sm" onClick={() => exec('insertOrderedList')} title="Numbered List">
            <ListOrdered size={14} />
          </button>
          <button type="button" className="admin-btn admin-btn-outline admin-btn-sm" onClick={openLinkModal} title="Insert Link">
            <Link2 size={14} />
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={() => fileInputRef.current?.click()}
            title="Upload Image"
          >
            <ImagePlus size={14} />
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={() => exec('removeFormat')}
            title="Clear Formatting"
          >
            <RemoveFormatting size={14} />
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        className="sr-only"
        onChange={handleImageUpload}
      />

      {linkOpen && (
        <div className="admin-editor-link-popover" role="dialog" aria-label="Insert Custom Link">
          <div className="admin-editor-link-header">
            <h4>Insert Custom Link</h4>
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm"
              onClick={() => setLinkOpen(false)}
              aria-label="Close"
            >
              <X size={14} />
            </button>
          </div>
          <div className="admin-field mb-3">
            <label className="admin-label">Anchor Text (Displayed text)</label>
            <input
              type="text"
              className="admin-input"
              placeholder="e.g. Workers Comp Doctor in Queens"
              value={anchorText}
              onChange={(e) => setAnchorText(e.target.value)}
            />
          </div>
          <div className="admin-field mb-3">
            <label className="admin-label">Link URL (Destination) *</label>
            <input
              type="text"
              className="admin-input"
              placeholder="e.g. /workers-comp-doctor-near-me-in-queens/ or https://..."
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              autoFocus
            />
            <div className="admin-editor-link-help">
              Enter destination URL (e.g. /provider-network/ or full link).
            </div>
          </div>
          <div className="admin-form-actions" style={{ marginTop: '0.75rem' }}>
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm"
              onClick={() => setLinkOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-blue admin-btn-sm"
              disabled={!linkUrl.trim()}
              onClick={handleInsertLink}
            >
              Insert Link
            </button>
          </div>
        </div>
      )}

      {mode === 'visual' ? (
        <div
          ref={editorRef}
          className="admin-editor-surface"
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          onKeyUp={detectActiveBlock}
          onMouseUp={detectActiveBlock}
        />
      ) : (
        <textarea
          className="admin-editor-code"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
        />
      )}
    </div>
  );
}
