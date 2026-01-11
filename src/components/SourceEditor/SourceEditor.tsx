// ソースコードエディタコンポーネント

import React, { useRef, useEffect } from 'react';
import './SourceEditor.css';

interface SourceEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  selectedLineNumber?: number;
}

export const SourceEditor: React.FC<SourceEditorProps> = ({
  value,
  onChange,
  placeholder = 'z/OSアセンブリソースを入力してください...',
  selectedLineNumber,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  // 選択された行にスクロール
  useEffect(() => {
    if (selectedLineNumber && textareaRef.current) {
      const lines = value.split('\n');
      if (selectedLineNumber > 0 && selectedLineNumber <= lines.length) {
        const textarea = textareaRef.current;
        const lineHeight = parseInt(getComputedStyle(textarea).lineHeight, 10) || 20;
        const scrollPosition = (selectedLineNumber - 1) * lineHeight;
        textarea.scrollTop = Math.max(0, scrollPosition - lineHeight * 3);
      }
    }
  }, [selectedLineNumber, value]);

  const lines = value.split('\n');
  const lineNumbers = lines.map((_, index) => index + 1);

  return (
    <div className="source-editor">
      <div className="source-editor-header">
        <h3>アセンブリソース</h3>
      </div>
      <div className="source-editor-container">
        <div className="source-editor-line-numbers" ref={lineNumbersRef}>
          {lineNumbers.map(lineNum => (
            <div
              key={lineNum}
              className={`source-editor-line-number ${
                selectedLineNumber === lineNum ? 'selected' : ''
              }`}
            >
              {lineNum}
            </div>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          className="source-editor-textarea"
          value={value}
          onChange={handleChange}
          onScroll={handleScroll}
          placeholder={placeholder}
          spellCheck={false}
        />
      </div>
    </div>
  );
};
