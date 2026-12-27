"use client";
/* 본문 편집기: Tiptap 기반 블로그형 편집기 + HTML 원문 편집 모드.
   - 새 글 및 일반 블로그 글은 시각적 편집기 모드로 열립니다.
   - 기존 seed_content.sql 의 복합 레이아웃(lv-auto, lv-pane, svg 등)을 포함한 글은
     서식 손실을 막기 위해 HTML 원문 모드로 자동 시작합니다.
   - 저장 값은 HTML 이며, 서버(HtmlSanitizer)가 저장 시 위험 태그를 제거합니다. */
import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { Upload } from "@/components/icons";
import { IMAGE_TYPES, uploadImage } from "../_lib/uploadImage";

const LEGACY_LAYOUT_RE = /lv-(auto|pane|psr|sum|steps|flow|video-list|stat-box)|<svg\b/i;

function isEmptyHtml(html) {
  if (!html) return true;
  const text = html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
  return !text && !/<(img|svg|table|hr)\b/i.test(html);
}

/** onChange(html): 고칠 때마다 부릅니다. 내용이 없으면 "". uploading 은 폼과 함께 씁니다. */
export default function BodyEditor({ initialHtml = "", onChange, onError, uploading, setUploading }) {
  const hasLegacyMarkup = LEGACY_LAYOUT_RE.test(initialHtml);
  const [mode, setMode] = useState(hasLegacyMarkup ? "html" : "visual");
  const [rawHtml, setRawHtml] = useState(initialHtml);
  const fileRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const onErrorRef = useRef(onError);
  const uploadingRef = useRef(uploading);
  const setUploadingRef = useRef(setUploading);

  useEffect(() => {
    onChangeRef.current = onChange;
    onErrorRef.current = onError;
    uploadingRef.current = uploading;
    setUploadingRef.current = setUploading;
  }, [onChange, onError, uploading, setUploading]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        link: false,
        heading: { levels: [2, 3] },
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { rel: "noopener noreferrer" },
      }),
      Image.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: { loading: "lazy" },
      }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: hasLegacyMarkup ? "" : (initialHtml || ""),
    editorProps: {
      attributes: {
        class: "tiptap-editor lv-art",
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": "body-label",
      },
      handlePaste(_view, event) {
        const files = [...(event.clipboardData?.files ?? [])].filter(f => IMAGE_TYPES.includes(f.type));
        if (files.length === 0) return false;
        event.preventDefault();
        void insertImages(files);
        return true;
      },
      handleDrop(_view, event) {
        const files = [...(event.dataTransfer?.files ?? [])].filter(f => IMAGE_TYPES.includes(f.type));
        if (files.length === 0) return false;
        event.preventDefault();
        void insertImages(files);
        return true;
      },
    },
    onUpdate({ editor: current }) {
      const html = current.getHTML();
      const normalized = isEmptyHtml(html) ? "" : html;
      setRawHtml(normalized);
      onChangeRef.current(normalized);
    },
  });

  async function insertImages(files) {
    if (!files || files.length === 0 || uploadingRef.current) return;
    setUploadingRef.current(true);
    onErrorRef.current("");
    try {
      for (const file of files) {
        const url = await uploadImage(file);
        if (mode === "html" || !editor) {
          const snippet = `<figure class="lv-fig"><img src="${url}" alt="" loading="lazy" /></figure>\n`;
          setRawHtml(prev => {
            const next = prev ? `${prev}\n${snippet}` : snippet;
            onChangeRef.current(next);
            return next;
          });
        } else {
          editor.chain().focus().setImage({ src: url, alt: "" }).run();
        }
      }
    } catch (error) {
      onErrorRef.current(error.message);
    } finally {
      setUploadingRef.current(false);
    }
  }

  function switchMode(nextMode) {
    if (nextMode === mode) return;
    if (nextMode === "visual") {
      if (hasLegacyMarkup || LEGACY_LAYOUT_RE.test(rawHtml)) {
        const ok = window.confirm(
          "기존 복합 레이아웃(lv-* / SVG)이 포함된 글입니다.\n블로그 편집기로 전환하면 일부 레이아웃 태그가 단순화될 수 있습니다. 전환할까요?"
        );
        if (!ok) return;
      }
      if (editor) {
        editor.commands.setContent(rawHtml || "", { emitUpdate: false });
      }
    } else if (editor) {
      const html = editor.getHTML();
      setRawHtml(isEmptyHtml(html) ? "" : html);
    }
    setMode(nextMode);
  }

  function handleLink() {
    if (!editor) return;
    const prev = editor.getAttributes("link").href ?? "";
    const url = window.prompt("연결할 주소를 입력하세요 (비우면 링크 해제)", prev);
    if (url === null) return;
    const trimmed = url.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!/^(https?:\/\/|\/|mailto:|tel:)/i.test(trimmed)) {
      onError("링크 주소는 https://, http://, /, mailto:, tel: 로 시작해야 합니다.");
      return;
    }
    onError("");
    editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
  }

  function handleRawChange(event) {
    const next = event.target.value;
    setRawHtml(next);
    onChange(next);
  }

  const inTable = Boolean(editor?.isActive("table"));

  return (
    <div className="field full">
      <div className="body-editor-head">
        <span id="body-label">본문</span>
        <div className="body-editor-actions">
          <div className="mode-switch" role="group" aria-label="편집 모드">
            <button
              type="button"
              className={`mode-btn ${mode === "visual" ? "active" : ""}`}
              onClick={() => switchMode("visual")}
            >
              블로그 편집기
            </button>
            <button
              type="button"
              className={`mode-btn ${mode === "html" ? "active" : ""}`}
              onClick={() => switchMode("html")}
            >
              HTML 원문
            </button>
          </div>
          <button
            type="button"
            className="btn outline"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={14} /> {uploading ? "올리는 중…" : "이미지 삽입"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            multiple
            hidden
            onChange={event => {
              const files = [...(event.target.files ?? [])];
              event.target.value = "";
              void insertImages(files);
            }}
          />
        </div>
      </div>

      {hasLegacyMarkup && mode === "html" && (
        <p className="editor-info-banner">
          기존 레이아웃 HTML(lv-* / SVG)이 포함되어 있어 서식 보호를 위해 HTML 원문 모드로 열었습니다.
        </p>
      )}

      {mode === "visual" ? (
        <div className="tiptap-wrap">
          <div className="tiptap-toolbar" role="toolbar" aria-label="본문 서식 도구">
            <button
              type="button"
              className={editor?.isActive("paragraph") ? "is-active" : ""}
              onClick={() => editor?.chain().focus().setParagraph().run()}
              disabled={!editor}
            >
              본문
            </button>
            <button
              type="button"
              className={editor?.isActive("heading", { level: 2 }) ? "is-active" : ""}
              onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
              disabled={!editor}
            >
              H2
            </button>
            <button
              type="button"
              className={editor?.isActive("heading", { level: 3 }) ? "is-active" : ""}
              onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
              disabled={!editor}
            >
              H3
            </button>
            <span className="toolbar-sep" aria-hidden="true" />
            <button
              type="button"
              className={editor?.isActive("bold") ? "is-active" : ""}
              onClick={() => editor?.chain().focus().toggleBold().run()}
              disabled={!editor}
            >
              <b>B</b>
            </button>
            <button
              type="button"
              className={editor?.isActive("italic") ? "is-active" : ""}
              onClick={() => editor?.chain().focus().toggleItalic().run()}
              disabled={!editor}
            >
              <i>I</i>
            </button>
            <button
              type="button"
              className={editor?.isActive("strike") ? "is-active" : ""}
              onClick={() => editor?.chain().focus().toggleStrike().run()}
              disabled={!editor}
            >
              <s>S</s>
            </button>
            <span className="toolbar-sep" aria-hidden="true" />
            <button
              type="button"
              className={editor?.isActive("bulletList") ? "is-active" : ""}
              onClick={() => editor?.chain().focus().toggleBulletList().run()}
              disabled={!editor}
            >
              목록
            </button>
            <button
              type="button"
              className={editor?.isActive("orderedList") ? "is-active" : ""}
              onClick={() => editor?.chain().focus().toggleOrderedList().run()}
              disabled={!editor}
            >
              번호
            </button>
            <button
              type="button"
              className={editor?.isActive("blockquote") ? "is-active" : ""}
              onClick={() => editor?.chain().focus().toggleBlockquote().run()}
              disabled={!editor}
            >
              인용
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().setHorizontalRule().run()}
              disabled={!editor}
            >
              구분선
            </button>
            <span className="toolbar-sep" aria-hidden="true" />
            <button
              type="button"
              className={editor?.isActive("link") ? "is-active" : ""}
              onClick={handleLink}
              disabled={!editor}
            >
              링크
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
              disabled={!editor}
            >
              표
            </button>
            {inTable && (
              <>
                <button type="button" onClick={() => editor?.chain().focus().addRowAfter().run()}>
                  행+
                </button>
                <button type="button" onClick={() => editor?.chain().focus().addColumnAfter().run()}>
                  열+
                </button>
                <button type="button" onClick={() => editor?.chain().focus().deleteRow().run()}>
                  행-
                </button>
                <button type="button" onClick={() => editor?.chain().focus().deleteColumn().run()}>
                  열-
                </button>
                <button type="button" onClick={() => editor?.chain().focus().deleteTable().run()}>
                  표삭제
                </button>
              </>
            )}
            <span className="toolbar-sep" aria-hidden="true" />
            <button
              type="button"
              onClick={() => editor?.chain().focus().undo().run()}
              disabled={!editor?.can().undo()}
            >
              되돌리기
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().redo().run()}
              disabled={!editor?.can().redo()}
            >
              다시실행
            </button>
          </div>
          <EditorContent editor={editor} />
        </div>
      ) : (
        <textarea
          className="html-source-editor"
          rows={18}
          value={rawHtml}
          onChange={handleRawChange}
          aria-labelledby="body-label"
          spellCheck={false}
          placeholder="<p>HTML 본문을 입력하세요.</p>"
        />
      )}

      <small id="body-help" className="admin-data-note">
        블로그 편집기에서 제목·목록·인용·링크·표·이미지를 바로 편집할 수 있습니다. 이미지는 붙여넣기나 끌어다 놓기로도 추가됩니다.
      </small>
    </div>
  );
}
