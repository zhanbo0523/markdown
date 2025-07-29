import React from 'react';
import styled from '@emotion/styled';
import { Save, FileText, File, Download } from 'react-feather';
import useMarkdownStore from '../store/markdownStore';
import { exportToHTML, exportToPDF, exportToCSS } from '../utils/exportUtils';

const ToolbarContainer = styled.div`
  display: flex;
  align-items: center;
  background-color: #f6f8fa;
  border-bottom: 1px solid #e1e4e8;
  padding: 8px 16px;
`;

const ToolGroup = styled.div`
  display: flex;
  margin-right: 16px;
  border-right: 1px solid #e1e4e8;
  padding-right: 16px;
  
  &:last-child {
    border-right: none;
    padding-right: 0;
    margin-right: 0;
  }
`;

const ToolButton = styled.button`
  display: flex;
  align-items: center;
  background: none;
  border: none;
  color: #586069;
  padding: 6px 10px;
  border-radius: 3px;
  cursor: pointer;
  margin-right: 4px;
  font-size: 14px;
  
  &:hover {
    background-color: #e1e4e8;
    color: #24292e;
  }
  
  &:last-child {
    margin-right: 0;
  }
  
  svg {
    margin-right: 5px;
  }
`;

const Toolbar: React.FC = () => {
  const { content, title, addDraft } = useMarkdownStore();
  
  const handleSave = () => {
    addDraft();
    alert('文档已保存');
  };
  
  const handleExportHTML = async () => {
    if (!content.trim()) {
      alert('内容为空，无法导出');
      return;
    }
    try {
      await exportToHTML(content, title);
    } catch (error) {
      console.error('HTML导出失败:', error);
      alert('HTML导出失败，请稍后重试');
    }
  };
  
  const handleExportPDF = async () => {
    if (!content.trim()) {
      alert('内容为空，无法导出');
      return;
    }
    try {
      await exportToPDF(content, title);
    } catch (error) {
      console.error('PDF导出失败:', error);
      alert('PDF导出失败，请稍后重试');
    }
  };
  
  const handleExportCSS = () => {
    if (!content.trim()) {
      alert('内容为空，无法导出');
      return;
    }
    exportToCSS(content, title);
  };
  
  return (
    <ToolbarContainer>
      <ToolGroup>
        <ToolButton onClick={handleSave}>
          <Save size={16} />
          保存草稿
        </ToolButton>
      </ToolGroup>
      
      <ToolGroup>
        <ToolButton onClick={handleExportHTML}>
          <FileText size={16} />
          导出HTML
        </ToolButton>
        <ToolButton onClick={handleExportPDF}>
          <File size={16} />
          导出PDF
        </ToolButton>
        <ToolButton onClick={handleExportCSS}>
          <Download size={16} />
          导出CSS
        </ToolButton>
      </ToolGroup>
    </ToolbarContainer>
  );
};

export default Toolbar; 