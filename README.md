# React Markdown编辑器

一个功能完整的Markdown编辑器，支持实时预览、自动保存、多种视图模式和多格式导出。

## 📋 功能特点

- ✨ **实时预览**：即时查看Markdown渲染效果
- 💾 **自动保存**：草稿自动保存到localStorage，防止内容丢失
- 🔄 **多种视图模式**：
  - 纯编辑模式
  - 编辑+预览模式
  - 纯预览模式
- 📝 **丰富的编辑工具**：
  - 文本格式（粗体、斜体）
  - 代码（行内代码、代码块）
  - 列表（有序、无序、任务列表）
  - 引用块、表格、水平线
  - 图片本地上传（自动转换为base64）
- 🖼️ **图片增强功能**：
  - 图片上传预览窗口
  - 点击预览大图
  - 图片描述编辑
- 📤 **多格式导出**：
  - HTML文件导出
  - PDF文档导出
  - CSS样式导出
- 📃 **草稿管理**：保存、加载和删除草稿
- 🌈 **HTML支持**：支持在Markdown中使用HTML标签和内联样式
- 🔗 **智能链接**：自动处理链接，添加协议前缀，并在新标签页打开
- 💡 **用户体验优化**：
  - 工具提示（悬停显示功能说明）
  - 直观的用户界面
  - Markdown语法帮助

## 🛠️ 技术栈

- **React** + **TypeScript**：前端框架和类型系统
- **Zustand**：轻量级状态管理
- **Emotion**：CSS-in-JS样式解决方案
- **React-Markdown**：Markdown渲染
- **rehype-plugins**：HTML处理
- **html2canvas** + **jsPDF**：PDF导出支持
- **react-feather**：图标库

## 📦 安装

```bash
# 使用npm
npm install

# 使用yarn
yarn install

# 使用pnpm
pnpm install
```

## 🚀 使用方法

```jsx
import { MarkdownEditor } from './components';

function App() {
  return (
    <div className="App">
      <MarkdownEditor 
        height="100vh"
        width="100%"
        initialContent="# 欢迎使用Markdown编辑器"
        initialMode="split"
      />
    </div>
  );
}
```

## 🔧 可定制参数

`MarkdownEditor` 组件接受以下参数：

| 参数名 | 类型 | 默认值 | 描述 |
|--------|------|--------|------|
| `height` | string | "100vh" | 编辑器高度 |
| `width` | string | "100%" | 编辑器宽度 |
| `className` | string | undefined | 自定义CSS类名 |
| `initialContent` | string | "" | 初始Markdown内容 |
| `initialMode` | "edit" \| "preview" \| "split" | "split" | 初始视图模式 |

## 🧰 项目结构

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
  └── index.tsx               # React入口
```

## 📝 使用示例

### 基本使用

```jsx
<MarkdownEditor />
```

### 自定义尺寸

```jsx
<MarkdownEditor height="500px" width="800px" />
```

### 设置初始内容和视图模式

```jsx
<MarkdownEditor 
  initialContent="# 欢迎使用Markdown编辑器" 
  initialMode="edit"
/>
```

### 添加自定义样式

```jsx
<MarkdownEditor className="my-custom-editor" />
```

## 📚 文档

更多文档请参考：

- [GUIDE.md](./GUIDE.md) - 详细的项目指南
- [src/components/MarkdownEditor.tsx.md](./src/components/MarkdownEditor.tsx.md) - MarkdownEditor组件文档
- [src/components/MenuBar.md](./src/components/MenuBar.md) - 功能菜单栏组件文档
- [src/store/markdownStore.md](./src/store/markdownStore.md) - 状态管理文档
- [src/utils/exportUtils.md](./src/utils/exportUtils.md) - 导出功能文档
- [src/components/Preview.md](./src/components/Preview.md) - 预览组件文档

## 🔍 特性详解

### Markdown编辑工具栏

编辑器提供了丰富的Markdown格式化工具，方便快速编辑：

```jsx
// MenuBar.tsx - 文本插入系统核心实现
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
```

### 图片增强功能

编辑器提供了完整的图片处理体验：

1. **图片上传预览**：上传图片时会显示预览窗口，可以确认图片效果并编辑描述
2. **大图查看**：在预览区域点击图片可放大查看
3. **文件信息**：显示图片文件名和大小信息

```jsx
// 图片上传预览
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;
  
  // 检查和限制文件
  if (!file.type.startsWith('image/')) {
    alert('请上传图片文件');
    return;
  }
  
  // 限制文件大小
  if (file.size > 5 * 1024 * 1024) {
    alert('图片大小不能超过 5MB');
    return;
  }
  
  // 读取图片并显示预览
  const reader = new FileReader();
  reader.onload = (event) => {
    const imageData = event.target?.result as string;
    setImageData(imageData);
    setImageAlt(file.name.split('.')[0] || '图片描述');
    setShowImagePreview(true);
  };
  
  reader.readAsDataURL(file);
};

// 预览区域图片点击查看大图
const handleImageClick = (src: string) => {
  setSelectedImage(src);
};
```

### Markdown预览

使用React-Markdown进行渲染，并通过rehype插件支持HTML标签和内联样式。

```jsx
<ReactMarkdown
  rehypePlugins={[
    rehypeRaw, 
    [rehypeSanitize, schema]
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

### 草稿自动保存

使用Zustand的persist中间件实现自动保存到localStorage：

```jsx
const useMarkdownStore = create<MarkdownState>()(
  persist(
    (set, get) => ({
      // 状态和方法
    }),
    {
      name: 'markdown-storage',
    }
  )
);
```

### 工具提示功能

为所有工具按钮提供了悬停提示，提升用户体验：

```jsx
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

### HTML支持功能

您可以在Markdown中使用HTML标签和内联样式，例如：

```html
<div style="color: red;">自定义样式文本</div>
<button onclick="alert('你好')">点击我</button>
```

## 🤝 贡献

欢迎贡献代码、报告问题或提出建议！

## 📄 许可证

本项目使用 [MIT](LICENSE) 许可证。
