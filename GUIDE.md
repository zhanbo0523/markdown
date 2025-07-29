# Markdown编辑器项目指南

## 项目概述

这是一个基于React和TypeScript开发的现代化Markdown编辑器，具有实时预览、草稿保存、多种视图模式和导出功能。项目采用组件化设计，使用Zustand进行状态管理，具有良好的可扩展性。

## 技术栈

- **React** - UI库
- **TypeScript** - 类型检查
- **Zustand** - 状态管理库（轻量级替代Redux）
- **Emotion** - CSS-in-JS样式解决方案
- **React-Markdown** - Markdown渲染
- **rehype-raw** - 支持HTML标签渲染
- **rehype-sanitize** - HTML内容安全处理
- **marked** - Markdown解析（用于导出功能）
- **html2canvas & jsPDF** - PDF导出功能
- **react-feather** - 图标库

## 项目结构

```
src/
  ├── components/             # 组件目录
  │   ├── index.ts            # 组件导出入口
  │   ├── MarkdownEditor.tsx  # 主编辑器组件
  │   ├── Editor.tsx          # 编辑区域组件
  │   ├── Preview.tsx         # 预览区域组件
  │   ├── MenuBar.tsx         # 功能菜单栏组件 
  │   ├── Toolbar.tsx         # 工具栏组件
  │   └── DraftList.tsx       # 草稿列表组件
  ├── store/                  # 状态管理
  │   └── markdownStore.ts    # Zustand状态库
  ├── utils/                  # 工具函数
  │   └── exportUtils.ts      # 导出功能实现
  ├── App.tsx                 # 应用入口
  ├── App.css                 # 全局样式
  └── index.tsx               # React入口
```

## 核心功能详解

### 1. 编辑器与预览

**功能**：编辑Markdown内容并实时预览渲染结果

**实现**：
- `Editor.tsx` - 提供文本输入区域
- `Preview.tsx` - 使用React-Markdown渲染内容
- `markdownStore.ts` - 存储和更新内容

**关键代码**：
```tsx
// Editor.tsx 监听输入变化
const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
  setContent(e.target.value);
};

// Preview.tsx 渲染Markdown
<ReactMarkdown
  rehypePlugins={[
    rehypeRaw, 
    [rehypeSanitize, schema] // 允许HTML标签和样式
  ]}
  components={{
    a: ({ node, ...props }) => {
      // 链接处理逻辑
    },
    img: ({ node, ...props }) => {
      // 图片处理逻辑
      return (
        <img 
          {...props} 
          onClick={() => handleImageClick(props.src || '')}
          title="点击查看大图"
          alt={props.alt || '图片'}
        />
      );
    }
  }}
>
  {content}
</ReactMarkdown>
```

### 2. 功能菜单栏

**功能**：提供丰富的Markdown格式化工具，包括文本格式、列表、引用、代码、图片上传等

**实现**：
- `MenuBar.tsx` - 提供各种Markdown格式化按钮
- 使用插入文本函数处理不同格式标记的添加
- 支持图片本地上传并转换为base64嵌入

**关键代码**：
```tsx
// MenuBar.tsx 文本插入系统
const insertText = (before: string, after: string = '') => {
  const textarea = document.querySelector('textarea') as HTMLTextAreaElement;
  if (!textarea) return;
  
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selectedText = content.substring(start, end);
  const newText = content.substring(0, start) + before + selectedText + after + content.substring(end);
  
  setContent(newText);
  
  // 设置新的光标位置
  setTimeout(() => {
    textarea.focus();
    textarea.setSelectionRange(
      start + before.length,
      start + before.length + selectedText.length
    );
  }, 0);
};

// 图片上传处理
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;
  
  if (!file.type.startsWith('image/')) {
    alert('请上传图片文件');
    return;
  }
  
  // 限制文件大小
  if (file.size > 5 * 1024 * 1024) {
    alert('图片大小不能超过 5MB');
    return;
  }
  
  setImageFile(file);
  
  const reader = new FileReader();
  reader.onload = (event) => {
    const imageData = event.target?.result as string;
    setImageData(imageData);
    setImageAlt(file.name.split('.')[0] || '图片描述');
    setShowImagePreview(true);
  };
  
  reader.readAsDataURL(file);
};
```

### 3. 图片增强功能

**功能**：为图片处理提供完整的用户体验

**实现**：
- 图片上传预览窗口 - 上传前预览图片效果
- 图片描述编辑 - 可自定义Alt文本
- 点击放大查看 - 预览区域图片可点击查看大图
- 文件信息显示 - 展示文件名和大小

**关键代码**：
```tsx
// 图片上传预览弹窗
const ImagePreviewModal = styled.div<{ show: boolean }>`
  display: ${props => props.show ? 'flex' : 'none'};
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 100;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

// 图片预览处理
const handleInsertImage = () => {
  if (imageData) {
    insertText(`![${imageAlt}](${imageData})`);
    closeImagePreview();
  }
};

// 预览区域图片点击查看大图
const handleImageClick = (src: string) => {
  setSelectedImage(src);
};

// 图片查看弹窗
<ImageModal show={!!selectedImage} onClick={closeImagePreview}>
  {selectedImage && <ModalImage src={selectedImage} alt="预览图片" onClick={(e) => e.stopPropagation()} />}
</ImageModal>
```

### 4. 工具提示功能

**功能**：为所有工具按钮提供悬停提示，提升用户体验

**实现**：
- 使用CSS伪元素实现提示框
- 显示功能名称和快捷键(如有)
- 直观的视觉反馈

**关键代码**：
```tsx
// 工具提示样式
const Tooltip = styled.span`
  position: relative;
  
  &:hover::after {
    content: attr(data-tip);
    position: absolute;
    bottom: -30px;
    left: 50%;
    transform: translateX(-50%);
    background-color: #24292e;
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    white-space: nowrap;
    z-index: 10;
  }
`;

// 使用示例
<Tooltip data-tip="粗体 (Ctrl+B)">
  <ToolButton onClick={handleBold}>
    <Bold size={16} />
  </ToolButton>
</Tooltip>
```

### 5. 草稿自动保存

**功能**：自动保存编辑内容，管理草稿列表

**实现**：
- 使用Zustand的persist中间件保存到localStorage
- 定时自动保存草稿
- 支持加载和删除草稿

**关键代码**：
```tsx
// markdownStore.ts
const useMarkdownStore = create<MarkdownState>()(
  persist(
    (set, get) => ({
      // 状态和方法
    }),
    {
      name: 'markdown-storage', // localStorage的键名
    }
  )
);

// Editor.tsx 自动保存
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
```

### 6. 多种视图模式

**功能**：支持三种视图模式：仅编辑、编辑+预览、仅预览

**实现**：
- 使用状态控制组件显示/隐藏
- 条件渲染不同视图组件

**关键代码**：
```tsx
// MarkdownEditor.tsx
const [viewMode, setViewMode] = useState<ViewMode>(initialMode);

// 条件渲染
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
```

### 7. 导出功能

**功能**：支持导出为HTML、PDF和CSS格式

**实现**：
- `exportUtils.ts` - 实现各种导出方法
- 使用marked库解析Markdown
- 使用html2canvas和jsPDF实现PDF导出

**关键代码**：
```tsx
// exportUtils.ts
export const exportToHTML = (markdown: string, title: string): void => {
  let html = parseMarkdown(markdown);
  html = fixHtmlLinks(html);
  // 生成HTML文档并下载
};

// Toolbar.tsx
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
```

### 8. HTML标签支持

**功能**：支持在Markdown中使用HTML标签和样式

**实现**：
- 使用rehype-raw解析HTML
- 自定义rehype-sanitize配置允许style属性
- 修复HTML链接

**关键代码**：
```tsx
// Preview.tsx
const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    // 允许所有元素使用style属性
    '*': [...(defaultSchema.attributes?.['*'] || []), 'style', 'className']
  }
};
```

## 数据流

1. **用户输入** → Editor组件 → markdownStore（setContent）
2. **内容状态** → markdownStore（content）→ Preview组件
3. **自动保存** → Editor useEffect → markdownStore（updateDraft）→ localStorage
4. **加载草稿** → DraftList → markdownStore（loadDraft）→ Editor/Preview
5. **导出功能** → Toolbar → exportUtils → 文件下载
6. **格式化操作** → MenuBar → insertText/insertLineText → markdownStore（setContent）
7. **图片上传** → 文件选择 → 预览窗口 → 确认插入 → markdownStore（setContent）
8. **图片查看** → Preview图片点击 → 图片预览弹窗 → 关闭

## 代码注释指南

### markdownStore.ts

```typescript
// MarkdownState接口定义了应用的状态类型
interface MarkdownState {
  content: string;         // 当前Markdown内容
  setContent: (content: string) => void;  // 更新内容的方法
  title: string;           // 文档标题
  setTitle: (title: string) => void;      // 更新标题的方法
  savedDrafts: DraftType[];  // 保存的草稿列表
  addDraft: () => void;    // 添加新草稿
  updateDraft: (id: string) => void;  // 更新现有草稿
  deleteDraft: (id: string) => void;  // 删除草稿
  loadDraft: (id: string) => void;    // 加载草稿到编辑器
}

// 创建Zustand store并使用persist中间件保存到localStorage
const useMarkdownStore = create<MarkdownState>()(
  persist(
    (set, get) => ({
      // 状态和方法实现
    }),
    {
      name: 'markdown-storage',  // localStorage的键名
    }
  )
);
```

### MenuBar.tsx

```typescript
// 在光标位置插入文本
const insertText = (before: string, after: string = '') => {
  const textarea = document.querySelector('textarea') as HTMLTextAreaElement;
  if (!textarea) return;
  
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selectedText = content.substring(start, end);
  const newText = content.substring(0, start) + before + selectedText + after + content.substring(end);
  
  setContent(newText);
  
  // 重新设置光标位置
  setTimeout(() => {
    textarea.focus();
    textarea.setSelectionRange(
      start + before.length,
      start + before.length + selectedText.length
    );
  }, 0);
};

// 工具提示样式
const Tooltip = styled.span`
  position: relative;
  
  &:hover::after {
    content: attr(data-tip);
    position: absolute;
    bottom: -30px;
    left: 50%;
    transform: translateX(-50%);
    background-color: #24292e;
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    white-space: nowrap;
    z-index: 10;
  }
`;

// 图片上传处理
const handleImageUpload = () => {
  if (fileInputRef.current) {
    fileInputRef.current.click();
  }
};

// 图片预览和插入
const handleInsertImage = () => {
  if (imageData) {
    insertText(`![${imageAlt}](${imageData})`);
    closeImagePreview();
  }
};
```

### MarkdownEditor.tsx

```typescript
// 定义视图模式类型
type ViewMode = 'edit' | 'preview' | 'split';

// 组件接收的属性
interface MarkdownEditorProps {
  height?: string;         // 编辑器高度
  width?: string;          // 编辑器宽度
  className?: string;      // 自定义CSS类名
  initialContent?: string; // 初始内容
  initialMode?: ViewMode;  // 初始视图模式
}

// 视图模式切换按钮
<ViewModeButton 
  active={viewMode === 'edit'} 
  onClick={() => setViewMode('edit')}
>
  <Edit size={16} />
  仅编辑
</ViewModeButton>

// 条件渲染不同视图
{(viewMode === 'edit' || viewMode === 'split') && (
  <EditorSection style={{ flex: viewMode === 'split' ? 1 : 2 }}>
    <Editor />
  </EditorSection>
)}
```

### Preview.tsx

```typescript
// 扩展默认schema配置，允许HTML标签和样式
const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    // 允许所有元素使用style和className属性
    '*': [...(defaultSchema.attributes?.['*'] || []), 'style', 'className']
  }
};

// 处理链接函数，添加协议前缀
const transformLinkUri = (href: string) => {
  if (href && !href.startsWith('http://') && !href.startsWith('https://') && 
      !href.startsWith('mailto:') && !href.startsWith('#')) {
    return `https://${href}`;
  }
  return href;
};

// 图片点击处理
const handleImageClick = (src: string) => {
  setSelectedImage(src);
};

// 图片预览弹窗
<ImageModal show={!!selectedImage} onClick={closeImagePreview}>
  {selectedImage && <ModalImage src={selectedImage} alt="预览图片" onClick={(e) => e.stopPropagation()} />}
</ImageModal>
```

### exportUtils.ts

```typescript
// 解析Markdown内容
function parseMarkdown(markdown: string): string {
  // @ts-ignore - marked类型定义问题
  return marked.parse(markdown);
}

// 修复HTML中的链接
function fixHtmlLinks(html: string): string {
  // 查找链接并添加target和rel属性，补充协议前缀
  return html.replace(/<a\s+href\s*=\s*["']([^"']+)["']/gi, (match, href) => {
    // 检查链接是否已经有协议
    if (href && !href.startsWith('http://') && !href.startsWith('https://') && 
        !href.startsWith('mailto:') && !href.startsWith('#') && !href.startsWith('/')) {
      href = `https://${href}`;
    }
    return `<a href="${href}" target="_blank" rel="noopener noreferrer"`;
  });
}
```

## 扩展建议

1. **添加更多主题**
   - 实现暗色模式
   - 添加主题切换功能
   - 使用CSS变量管理主题样式

2. **扩展编辑功能**
   - 添加键盘快捷键支持
   - 实现拖放图片上传
   - 添加更多格式化选项（如删除线、下划线）
   - 支持代码块语言选择

3. **改进导出功能**
   - 支持更多导出格式（如DOCX、Markdown）
   - 添加自定义导出模板
   - 优化PDF导出分页处理

4. **增强协作功能**
   - 实现云端保存功能
   - 添加分享功能
   - 实现多人协作编辑

5. **性能优化**
   - 大文档渲染性能优化
   - 编辑时延迟预览更新
   - 使用Web Worker处理Markdown解析

## 故障排除

### HTML样式不显示
问题可能出在rehype-sanitize配置上，它默认会移除style属性。确保schema配置正确：
```tsx
const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] || []), 'style', 'className']
  }
};
```

### 链接无法跳转
1. 检查Preview.tsx中的transformLinkUri函数
2. 检查exportUtils.ts中的fixHtmlLinks函数
3. 确保链接有正确的协议前缀（http://或https://）

### 草稿无法保存
1. 检查浏览器localStorage存储是否可用
2. 查看zustand persist中间件配置
3. 验证draftIdRef是否正确初始化

### PDF导出失败
1. 检查html2canvas是否正确配置
2. 确认容器元素样式是否合适
3. 查看浏览器控制台错误信息

### 菜单栏功能不生效
1. 确认textarea能被正确获取到
2. 检查光标位置计算是否正确
3. 查看insertText和insertLineText函数的实现

### 图片预览问题
1. 确保文件类型为图片（image/*)
2. 检查文件大小是否超过限制（默认5MB）
3. 确保FileReader正确读取文件

### 工具提示不显示
1. 检查CSS样式中的z-index值
2. 确保Tooltip组件正确包裹按钮
3. 验证data-tip属性是否正确设置

## 使用HTML标签功能

Markdown编辑器支持在内容中使用HTML标签和内联样式，例如：

```html
<div style="color: red; padding: 10px; border: 1px solid #ccc;">
  这是一个自定义样式的容器
</div>

<button onclick="alert('你好！')">点击我</button>

<span style="background-color: yellow; font-weight: bold;">
  这是高亮文本
</span>
```

您可以通过这种方式实现更丰富的内容展示效果，超出普通Markdown的限制。

## 结语

这个Markdown编辑器项目采用了现代化的React开发实践，结构清晰，功能模块化，具有良好的可扩展性。理解代码结构和数据流对于进一步开发和维护至关重要。希望本指南能帮助您更好地理解和使用这个项目。 