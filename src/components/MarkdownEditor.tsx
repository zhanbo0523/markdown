import React, { useState, useEffect } from 'react';
import styled from '@emotion/styled';
import { List, X, Edit, Eye, Columns } from 'react-feather';
import Toolbar from './Toolbar';
import Editor from './Editor';
import Preview from './Preview';
import DraftList from './DraftList';
import MenuBar from './MenuBar';
import useMarkdownStore from '../store/markdownStore';

const EditorContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  position: relative;
`;

const MainContent = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const EditorPreviewContainer = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const EditorSection = styled.div`
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const PreviewSection = styled.div`
  flex: 1;
  overflow: hidden;
  border-left: 1px solid #e1e4e8;
`;

const SidebarToggle = styled.button<{ active: boolean }>`
  position: absolute;
  bottom: 20px;
  right: 20px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: ${props => props.active ? '#0366d6' : '#fff'};
  color: ${props => props.active ? '#fff' : '#586069'};
  border: 1px solid #e1e4e8;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  
  &:hover {
    background-color: ${props => props.active ? '#0366d6' : '#f6f8fa'};
  }
  
  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(3, 102, 214, 0.3);
  }
`;

const ViewModeToggle = styled.div`
  display: flex;
  background-color: #f6f8fa;
  border-bottom: 1px solid #e1e4e8;
  padding: 8px 16px;
  justify-content: flex-end;
`;

const ViewModeButton = styled.button<{ active: boolean }>`
  background-color: ${props => props.active ? '#0366d6' : 'transparent'};
  color: ${props => props.active ? '#fff' : '#586069'};
  border: none;
  border-radius: 4px;
  padding: 6px 12px;
  margin-left: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  
  &:hover {
    background-color: ${props => props.active ? '#0366d6' : '#e1e4e8'};
  }
  
  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(3, 102, 214, 0.3);
  }
`;

// 定义视图模式类型
type ViewMode = 'edit' | 'preview' | 'split';

interface MarkdownEditorProps {
  height?: string;
  width?: string;
  className?: string;
  initialContent?: string;
  initialMode?: ViewMode;
}

const MarkdownEditor: React.FC<MarkdownEditorProps> = ({ 
  height = '100vh', 
  width = '100%',
  className,
  initialContent,
  initialMode = 'split'
}) => {
  const [showDrafts, setShowDrafts] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(initialMode);
  const { setContent } = useMarkdownStore();
  
  // 设置初始内容
  useEffect(() => {
    if (initialContent) {
      setContent(initialContent);
    }
  }, [initialContent, setContent]);
  
  const toggleDrafts = () => {
    setShowDrafts(!showDrafts);
  };
  
  return (
    <EditorContainer 
      style={{ height, width }}
      className={className}
    >
      <Toolbar />
      <MenuBar />
      <ViewModeToggle>
        <ViewModeButton 
          active={viewMode === 'edit'} 
          onClick={() => setViewMode('edit')}
        >
          <Edit size={16} />
          仅编辑
        </ViewModeButton>
        <ViewModeButton 
          active={viewMode === 'split'} 
          onClick={() => setViewMode('split')}
        >
          <Columns size={16} />
          编辑和预览
        </ViewModeButton>
        <ViewModeButton 
          active={viewMode === 'preview'} 
          onClick={() => setViewMode('preview')}
        >
          <Eye size={16} />
          仅预览
        </ViewModeButton>
      </ViewModeToggle>
      <MainContent>
        <EditorPreviewContainer>
          {(viewMode === 'edit' || viewMode === 'split') && (
            <EditorSection style={{ flex: viewMode === 'split' ? 1 : 2 }}>
              <Editor />
            </EditorSection>
          )}
          {(viewMode === 'preview' || viewMode === 'split') && (
            <PreviewSection style={{ flex: viewMode === 'split' ? 1 : 2 }}>
              <Preview />
            </PreviewSection>
          )}
        </EditorPreviewContainer>
        {showDrafts && <DraftList />}
      </MainContent>
      
      <SidebarToggle active={showDrafts} onClick={toggleDrafts}>
        {showDrafts ? <X size={20} /> : <List size={20} />}
      </SidebarToggle>
    </EditorContainer>
  );
};

export default MarkdownEditor; 