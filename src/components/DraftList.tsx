import React from 'react';
import styled from '@emotion/styled';
import { Trash2, FileText } from 'react-feather';
import useMarkdownStore from '../store/markdownStore';

const DraftListContainer = styled.div`
  border-left: 1px solid #e1e4e8;
  width: 250px;
  overflow-y: auto;
  background-color: #f6f8fa;
  display: flex;
  flex-direction: column;
`;

const DraftListHeader = styled.div`
  padding: 16px;
  font-weight: 600;
  font-size: 16px;
  border-bottom: 1px solid #e1e4e8;
`;

const EmptyDraftList = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8899a6;
  padding: 24px 16px;
  text-align: center;
  flex: 1;
  
  svg {
    margin-bottom: 8px;
    color: #d1d5da;
  }
`;

const DraftItem = styled.div`
  padding: 12px 16px;
  border-bottom: 1px solid #e1e4e8;
  cursor: pointer;
  transition: background-color 0.2s;
  
  &:hover {
    background-color: #e1e4e8;
  }
`;

const DraftTitle = styled.div`
  font-weight: 500;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const DraftDate = styled.div`
  font-size: 12px;
  color: #6a737d;
`;

const DraftActions = styled.div`
  display: flex;
  margin-top: 8px;
`;

const DraftButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: #586069;
  padding: 2px 4px;
  border-radius: 3px;
  font-size: 12px;
  
  &:hover {
    color: #24292e;
    background-color: #d1d5da;
  }
  
  svg {
    margin-right: 3px;
  }
`;

const DraftList: React.FC = () => {
  const { savedDrafts, loadDraft, deleteDraft } = useMarkdownStore();
  
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  
  const handleLoadDraft = (id: string) => {
    loadDraft(id);
  };
  
  const handleDeleteDraft = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('确定要删除此草稿吗？')) {
      deleteDraft(id);
    }
  };
  
  return (
    <DraftListContainer>
      <DraftListHeader>草稿列表</DraftListHeader>
      
      {savedDrafts.length === 0 ? (
        <EmptyDraftList>
          <FileText size={32} />
          <p>暂无保存的草稿</p>
        </EmptyDraftList>
      ) : (
        savedDrafts.map((draft) => (
          <DraftItem key={draft.id} onClick={() => handleLoadDraft(draft.id)}>
            <DraftTitle>{draft.title}</DraftTitle>
            <DraftDate>{formatDate(draft.lastModified)}</DraftDate>
            <DraftActions>
              <DraftButton onClick={(e) => handleDeleteDraft(draft.id, e)}>
                <Trash2 size={12} />
                删除
              </DraftButton>
            </DraftActions>
          </DraftItem>
        ))
      )}
    </DraftListContainer>
  );
};

export default DraftList; 