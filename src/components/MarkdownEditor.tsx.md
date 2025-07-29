# MarkdownEditor.tsx 详细注释

这个文件是Markdown编辑器的主要容器组件，它将其他所有组件（编辑器、预览、工具栏、草稿列表）组合在一起。

## 组件职责

- 作为编辑器的最外层容器
- 管理并切换不同的视图模式
- 处理草稿列表的显示/隐藏
- 接收初始内容和视图模式
- 将尺寸和样式属性传递给内部组件

## 导入说明

```typescript
import React, { useState, useEffect } from 'react';
// 组件状态管理和生命周期钩子

import styled from '@emotion/styled';
// CSS-in-JS样式解决方案

import { List, X, Edit, Eye, Columns } from 'react-feather';
// 图标组件库，用于UI按钮

import Toolbar from './Toolbar';
import Editor from './Editor';
import Preview from './Preview';
import DraftList from './DraftList';
// 导入子组件

import useMarkdownStore from '../store/markdownStore';
// 导入状态管理hook
```

## 样式组件

```typescript
// 主容器，使用flex布局将内容垂直排列
const EditorContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
`;

// 视图模式切换工具栏，位于编辑器顶部
const ViewModeToggle = styled.div`
  display: flex;
  background-color: #f6f8fa;
  border-bottom: 1px solid #e1e4e8;
  padding: 8px 16px;
  justify-content: flex-end;
`;

// 每个视图模式按钮的样式
const ViewModeButton = styled.button<{ active: boolean }>`
  /* 按钮根据active状态改变颜色 */
  background-color: ${props => props.active ? '#0366d6' : 'transparent'};
  color: ${props => props.active ? '#fff' : '#586069'};
  /* ...其他样式 */
`;
```

## 关键类型定义

```typescript
// 视图模式类型：编辑、预览或分屏
type ViewMode = 'edit' | 'preview' | 'split';

// 组件接收的属性
interface MarkdownEditorProps {
  height?: string;         // 编辑器高度，默认100vh
  width?: string;          // 编辑器宽度，默认100%
  className?: string;      // 可选的自定义类名
  initialContent?: string; // 初始Markdown内容
  initialMode?: ViewMode;  // 初始视图模式
}
```

## 组件实现

```typescript
const MarkdownEditor: React.FC<MarkdownEditorProps> = ({ 
  height = '100vh', 
  width = '100%',
  className,
  initialContent,
  initialMode = 'split'
}) => {
  // 草稿侧边栏显示状态
  const [showDrafts, setShowDrafts] = useState(false);
  
  // 当前视图模式，默认使用传入的initialMode
  const [viewMode, setViewMode] = useState<ViewMode>(initialMode);
  
  // 从store中获取setContent方法
  const { setContent } = useMarkdownStore();
  
  // 设置初始内容
  useEffect(() => {
    if (initialContent) {
      setContent(initialContent);
    }
  }, [initialContent, setContent]);
  
  // 切换草稿列表显示/隐藏
  const toggleDrafts = () => {
    setShowDrafts(!showDrafts);
  };
  
  return (
    <EditorContainer 
      style={{ height, width }}
      className={className}
    >
      {/* 顶部工具栏 */}
      <Toolbar />
      
      {/* 视图模式切换按钮 */}
      <ViewModeToggle>
        {/* 仅编辑模式按钮 */}
        <ViewModeButton 
          active={viewMode === 'edit'} 
          onClick={() => setViewMode('edit')}
        >
          <Edit size={16} />
          仅编辑
        </ViewModeButton>
        
        {/* 分屏模式按钮 */}
        <ViewModeButton 
          active={viewMode === 'split'} 
          onClick={() => setViewMode('split')}
        >
          <Columns size={16} />
          编辑和预览
        </ViewModeButton>
        
        {/* 仅预览模式按钮 */}
        <ViewModeButton 
          active={viewMode === 'preview'} 
          onClick={() => setViewMode('preview')}
        >
          <Eye size={16} />
          仅预览
        </ViewModeButton>
      </ViewModeToggle>
      
      {/* 主内容区域 */}
      <MainContent>
        <EditorPreviewContainer>
          {/* 条件渲染编辑器区域 */}
          {(viewMode === 'edit' || viewMode === 'split') && (
            <EditorSection style={{ flex: viewMode === 'split' ? 1 : 2 }}>
              <Editor />
            </EditorSection>
          )}
          
          {/* 条件渲染预览区域 */}
          {(viewMode === 'preview' || viewMode === 'split') && (
            <PreviewSection style={{ flex: viewMode === 'split' ? 1 : 2 }}>
              <Preview />
            </PreviewSection>
          )}
        </EditorPreviewContainer>
        
        {/* 条件渲染草稿列表 */}
        {showDrafts && <DraftList />}
      </MainContent>
      
      {/* 草稿列表切换按钮 */}
      <SidebarToggle active={showDrafts} onClick={toggleDrafts}>
        {showDrafts ? <X size={20} /> : <List size={20} />}
      </SidebarToggle>
    </EditorContainer>
  );
};
```

## 关键逻辑说明

1. **视图模式切换**：
   - 使用useState管理当前视图模式
   - 根据viewMode值条件渲染不同区域
   - 在split模式下，编辑器和预览区域各占一半
   - 在edit或preview模式下，显示的区域占据全部宽度

2. **初始内容设置**：
   - 使用useEffect监听initialContent属性
   - 当组件挂载或initialContent变化时，更新markdownStore中的内容
   - 这样用户可以从外部传入初始内容

3. **草稿列表显示控制**：
   - 使用useState管理showDrafts状态
   - 右下角的按钮用于切换草稿列表显示/隐藏
   - 草稿列表以侧边栏形式显示

4. **样式自定义**：
   - 组件接受height、width和className属性
   - 这些属性直接传递给最外层容器
   - 允许用户定制编辑器尺寸和样式

## 使用示例

```jsx
// 基本使用
<MarkdownEditor />

// 自定义尺寸
<MarkdownEditor height="500px" width="800px" />

// 设置初始内容和视图模式
<MarkdownEditor 
  initialContent="# 欢迎使用Markdown编辑器" 
  initialMode="edit"
/>

// 添加自定义样式
<MarkdownEditor className="my-custom-editor" />
``` 