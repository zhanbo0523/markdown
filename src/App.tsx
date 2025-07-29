import React from 'react';
import { MarkdownEditor } from './components';
import './App.css';

// 示例初始内容
const initialMarkdown = `# 欢迎使用Markdown编辑器

这是一个**从App组件传入**的初始内容。

## 特性

- 三种视图模式：仅编辑、编辑+预览、仅预览
- 支持HTML标签
- 自动保存草稿
- 导出多种格式

## HTML示例

<div style="background-color: #f0f8ff; padding: 10px; border-radius: 5px; border: 1px solid #d0e3ff;">
  <h3 style="color: #0366d6;">这是一个HTML块</h3>
  <p>你可以在Markdown中使用<span style="color: red;">HTML标签</span>添加更丰富的样式。</p>
</div>
`;

function App() {
  return (
    <div className="App">
      <MarkdownEditor 
        initialContent={initialMarkdown} 
        initialMode="split"  // 可选值: 'edit', 'preview', 'split'
        height="100vh"
      />
    </div>
  );
}

export default App;
