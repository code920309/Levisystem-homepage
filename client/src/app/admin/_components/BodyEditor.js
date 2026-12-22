"use client";
/* 본문 편집기: HTML 코드 대신 사용자 페이지에 보이는 모양 그대로 글자를 고치고 이미지를 넣습니다.
   저장 값은 HTML 이고, 위험한 태그는 서버가 저장할 때 지웁니다. */
import { useRef, useState } from "react";
import { Upload } from "@/components/icons";
import { IMAGE_TYPES, uploadImage } from "../_lib/uploadImage";

/** onChange(html): 고칠 때마다 부릅니다. 내용이 없으면 "". uploading 은 폼과 함께 씁니다(올리는 중에는 저장 막기) */
export default function BodyEditor({ initialHtml, onChange, onError, uploading, setUploading }) {
  const editorRef = useRef(null);
  const fileRef = useRef(null);
  const caretRef = useRef(null); // 파일 창을 열기 전 커서가 있던 최상위 블록
  // 편집 중에는 브라우저가 내용을 바꾸므로 처음 값을 고정해 React 가 다시 그리지 않게 합니다.
  const [initial] = useState(() => ({ __html: initialHtml || "<p><br></p>" }));

  function emitChange() {
    const editor = editorRef.current;
    const empty = !editor.textContent.trim() && !editor.querySelector("img, svg, table, hr");
    // 이어 쓰려고 둔 맨 끝의 빈 줄은 저장하지 않습니다.
    onChange(empty ? "" : editor.innerHTML.replace(/(?:<p><br><\/p>)+$/, ""));
  }

  function rememberCaret() {
    const editor = editorRef.current;
    let node = window.getSelection()?.anchorNode ?? null;
    if (!node || node === editor || !editor.contains(node)) return;
    while (node.parentNode !== editor) node = node.parentNode;
    caretRef.current = node;
  }

  async function insertImages(files) {
    if (files.length === 0 || uploading) return;
    setUploading(true);
    onError("");
    try {
      for (const file of files) {
        const url = await uploadImage(file);
        const editor = editorRef.current;
        if (!editor) return; // 올리는 동안 화면을 떠남
        const figure = document.createElement("figure");
        figure.className = "lv-fig";
        const image = document.createElement("img");
        image.src = url;
        image.alt = "";
        image.loading = "lazy";
        figure.append(image);

        const block = caretRef.current?.parentNode === editor ? caretRef.current : null;
        if (block) block.after(figure);
        else editor.append(figure);
        // 빈 줄에 넣었으면 그 줄은 지웁니다.
        const target = block ?? figure.previousSibling;
        if (target?.nodeName === "P" && !target.textContent.trim() && !target.querySelector("img")) target.remove();
        if (!figure.nextSibling) {
          const paragraph = document.createElement("p");
          paragraph.append(document.createElement("br"));
          figure.after(paragraph); // 이미지 아래에 이어서 쓸 자리
        }
        caretRef.current = figure;
        emitChange();
      }
    } catch (error) {
      onError(error.message);
    } finally {
      setUploading(false);
    }
  }

  /* 붙여넣기는 서식 없이 글자만 받습니다. 이미지 파일이면 올려서 넣습니다. */
  function insertTransfer(event, data) {
    event.preventDefault();
    const files = [...data.files].filter(file => IMAGE_TYPES.includes(file.type));
    if (files.length > 0) insertImages(files);
    else document.execCommand("insertText", false, data.getData("text/plain"));
  }

  /* 이미지를 누르면 통째로 선택해 Delete 키로 지울 수 있게 합니다. */
  function selectImage(event) {
    if (event.target.nodeName !== "IMG") return;
    const range = document.createRange();
    range.selectNode(event.target.closest("figure") ?? event.target);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  return (
    <div className="field full">
      <div className="body-editor-head">
        <span id="body-label">본문</span>
        <button
          type="button"
          className="btn outline"
          disabled={uploading}
          onClick={() => fileRef.current.click()}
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
            const files = [...event.target.files];
            event.target.value = ""; // 같은 파일을 다시 골라도 동작하게
            insertImages(files);
          }}
        />
      </div>
      <div
        ref={editorRef}
        className="body-editor lv-art"
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-labelledby="body-label"
        aria-describedby="body-help"
        onFocus={() => document.execCommand("defaultParagraphSeparator", false, "p")}
        onInput={emitChange}
        onSelect={rememberCaret}
        onBlur={rememberCaret}
        onClick={selectImage}
        onPaste={event => insertTransfer(event, event.clipboardData)}
        onDrop={event => insertTransfer(event, event.dataTransfer)}
        dangerouslySetInnerHTML={initial}
      />
      <small id="body-help" className="admin-data-note">
        글자를 그대로 입력하면 됩니다. 이미지는 커서가 있는 문단 아래에 들어가고, 이미지를 누른 뒤 Delete 키로 지울 수 있습니다.
      </small>
    </div>
  );
}
