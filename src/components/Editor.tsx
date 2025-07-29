import React, { useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import useMarkdownStore from '../store/markdownStore';

const EditorContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  border-right: 1px solid #e1e4e8;
`;

const TitleInput = styled.input`
  border: none;
  border-bottom: 1px solid #e1e4e8;
  padding: 12px 16px;
  font-size: 18px;
  font-weight: 600;
  outline: none;
  margin-bottom: 8px;
  
  &:focus {
    border-bottom-color: #0366d6;
  }
`;

const TextArea = styled.textarea`
  flex: 1;
  padding: 16px;
  font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
  border: none;
  outline: none;
  background-color: #fafbfc;
`;

const HtmlSupportHint = styled.div`
  background-color: #f6f8fa;
  padding: 8px 16px;
  font-size: 12px;
  color: #6a737d;
  border-bottom: 1px solid #e1e4e8;
`;

interface EditorProps {
  autosave?: boolean;
  autosaveInterval?: number;
}

const Editor: React.FC<EditorProps> = ({ 
  autosave = true, 
  autosaveInterval = 5000 
}) => {
  const { content, setContent, title, setTitle, updateDraft } = useMarkdownStore();
  const autosaveTimer = useRef<number | null>(null);
  const draftIdRef = useRef<string | null>(null);
  
  // 设置初始草稿ID
  useEffect(() => {
    if (!draftIdRef.current) {
      draftIdRef.current = Date.now().toString();
    }
  }, []);
  
  // 自动保存功能
  useEffect(() => {
    if (autosave && content.trim()) {
      if (autosaveTimer.current) {
        window.clearTimeout(autosaveTimer.current);
      }
      
      autosaveTimer.current = window.setTimeout(() => {
        if (draftIdRef.current) {
          updateDraft(draftIdRef.current);
        }
      }, autosaveInterval);
    }
    
    return () => {
      if (autosaveTimer.current) {
        window.clearTimeout(autosaveTimer.current);
      }
    };
  }, [autosave, autosaveInterval, content, updateDraft]);
  
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };
  
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };
  
  return (
    <EditorContainer>
      <TitleInput 
        placeholder="文档标题" 
        value={title} 
        onChange={handleTitleChange} 
      />
      <HtmlSupportHint>
        提示：您可以在Markdown中使用HTML标签，例如 &lt;div&gt;, &lt;span&gt;, &lt;button&gt; 等
      </HtmlSupportHint>
      <TextArea 
        placeholder="在这里输入Markdown内容..." 
        value={content} 
        onChange={handleContentChange} 
      />
    </EditorContainer>
  );
};

export default Editor; 