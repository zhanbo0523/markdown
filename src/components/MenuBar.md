# MenuBar组件文档

## 组件概述

`MenuBar`组件是Markdown编辑器的核心功能组件之一，提供了丰富的Markdown格式化工具，帮助用户快速编辑Markdown内容。组件支持文本格式化、列表处理、代码处理、链接/图片插入等多种操作，并通过直观的图标按钮和工具提示提升用户体验。

## 功能列表

MenuBar组件提供以下功能分类：

1. **文本格式化**
   - 粗体 (Ctrl+B)
   - 斜体 (Ctrl+I)

2. **代码处理**
   - 行内代码
   - 代码块

3. **列表处理**
   - 有序列表
   - 无序列表
   - 任务列表

4. **插入元素**
   - 链接 (Ctrl+K)
   - 图片上传

5. **其他元素**
   - 引用块
   - 水平线
   - 表格

6. **Markdown语法帮助**
   - 显示常用Markdown语法参考

## 关键实现细节

### 文本插入系统

MenuBar的核心是文本插入系统，通过以下两个函数实现各种格式化操作：

```tsx
// 在选中文本前后插入指定文本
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

// 在选中行前插入指定文本（用于列表、引用等）
const insertLineText = (lineStart: string) => {
  const textarea = document.querySelector('textarea') as HTMLTextAreaElement;
  if (!textarea) return;
  
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  
  // 查找行首位置
  let lineStartPos = start;
  while (lineStartPos > 0 && content[lineStartPos - 1] !== '\n') {
    lineStartPos--;
  }
  
  // 拼接新文本
  const newText = content.substring(0, lineStartPos) + 
                 lineStart + 
                 content.substring(lineStartPos, end) + 
                 content.substring(end);
  
  setContent(newText);
  
  // 设置新的光标位置
  setTimeout(() => {
    textarea.focus();
    textarea.setSelectionRange(
      start + lineStart.length,
      end + lineStart.length
    );
  }, 0);
};
```

### 图片上传功能

图片上传功能是MenuBar组件的一个重要特性，包含以下实现步骤：

1. **文件选择**：通过隐藏的file input触发文件选择对话框
2. **文件类型检查**：验证选择的文件是否为图片
3. **文件大小限制**：限制图片大小（默认5MB）
4. **图片预览**：提供上传前的预览和描述编辑功能
5. **图片插入**：转换为base64格式并插入到Markdown内容中

```tsx
// 图片上传处理
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;
  
  // 检查文件类型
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

// 图片预览窗口
<ImagePreviewModal show={showImagePreview}>
  <PreviewContainer>
    <h3>图片预览</h3>
    {imageData && <PreviewImage src={imageData} alt="预览" />}
    <FileInfo>
      <p>文件名: {imageFile?.name}</p>
      <p>大小: {formatFileSize(imageFile?.size || 0)}</p>
    </FileInfo>
    <InputGroup>
      <label htmlFor="imageAlt">图片描述:</label>
      <input
        id="imageAlt"
        type="text"
        value={imageAlt}
        onChange={(e) => setImageAlt(e.target.value)}
        placeholder="输入图片描述"
      />
    </InputGroup>
    <ButtonGroup>
      <Button onClick={handleInsertImage}>插入图片</Button>
      <Button onClick={closeImagePreview}>取消</Button>
    </ButtonGroup>
  </PreviewContainer>
</ImagePreviewModal>
```

### 工具提示功能

为提升用户体验，每个工具按钮都附带了工具提示，显示功能名称和快捷键（如有）：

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

// 使用工具提示
<Tooltip data-tip="粗体 (Ctrl+B)">
  <ToolButton onClick={handleBold}>
    <Bold size={16} />
  </ToolButton>
</Tooltip>
```

### 按钮和分组

按钮以功能分组的方式排列，使界面清晰易用：

```tsx
<MenuBarContainer>
  {/* 文本格式组 */}
  <ButtonGroup>
    <Tooltip data-tip="粗体 (Ctrl+B)">
      <ToolButton onClick={handleBold}>
        <Bold size={16} />
      </ToolButton>
    </Tooltip>
    <Tooltip data-tip="斜体 (Ctrl+I)">
      <ToolButton onClick={handleItalic}>
        <Italic size={16} />
      </ToolButton>
    </Tooltip>
  </ButtonGroup>
  
  {/* 代码组 */}
  <ButtonGroup>
    <Tooltip data-tip="行内代码">
      <ToolButton onClick={handleInlineCode}>
        <Code size={16} />
      </ToolButton>
    </Tooltip>
    <Tooltip data-tip="代码块">
      <ToolButton onClick={handleCodeBlock}>
        <Terminal size={16} />
      </ToolButton>
    </Tooltip>
  </ButtonGroup>
  
  {/* 列表组 */}
  <ButtonGroup>
    <Tooltip data-tip="有序列表">
      <ToolButton onClick={handleOrderedList}>
        <List size={16} />
      </ToolButton>
    </Tooltip>
    <Tooltip data-tip="无序列表">
      <ToolButton onClick={handleBulletList}>
        <Menu size={16} />
      </ToolButton>
    </Tooltip>
    <Tooltip data-tip="任务列表">
      <ToolButton onClick={handleTaskList}>
        <CheckSquare size={16} />
      </ToolButton>
    </Tooltip>
  </ButtonGroup>
  
  {/* 其他组件... */}
</MenuBarContainer>
```

## 处理函数实现

以下是各种Markdown元素的处理函数实现：

### 文本格式

```tsx
// 粗体
const handleBold = () => {
  insertText('**', '**');
};

// 斜体
const handleItalic = () => {
  insertText('*', '*');
};
```

### 代码处理

```tsx
// 行内代码
const handleInlineCode = () => {
  insertText('`', '`');
};

// 代码块
const handleCodeBlock = () => {
  insertText('```\n', '\n```');
};
```

### 列表处理

```tsx
// 有序列表
const handleOrderedList = () => {
  insertLineText('1. ');
};

// 无序列表
const handleBulletList = () => {
  insertLineText('- ');
};

// 任务列表
const handleTaskList = () => {
  insertLineText('- [ ] ');
};
```

### 其他元素

```tsx
// 引用块
const handleQuote = () => {
  insertLineText('> ');
};

// 水平线
const handleHorizontalRule = () => {
  insertText('\n---\n');
};

// 链接
const handleLink = () => {
  const url = prompt('请输入链接地址:', 'https://');
  const text = prompt('请输入链接文本:', '链接文本');
  
  if (url) {
    insertText(`[${text || url}](${url})`);
  }
};

// 表格
const handleTable = () => {
  insertText('\n| 标题1 | 标题2 | 标题3 |\n| --- | --- | --- |\n| 内容1 | 内容2 | 内容3 |\n| 内容4 | 内容5 | 内容6 |\n');
};
```

## 图片上传逻辑

图片上传功能包含预览窗口，能够让用户在插入前查看图片效果并编辑描述：

```tsx
// 图片上传初始化
const fileInputRef = useRef<HTMLInputElement>(null);

// 状态管理
const [imageFile, setImageFile] = useState<File | null>(null);
const [imageData, setImageData] = useState<string>('');
const [imageAlt, setImageAlt] = useState<string>('');
const [showImagePreview, setShowImagePreview] = useState<boolean>(false);

// 触发文件选择
const handleImageUpload = () => {
  if (fileInputRef.current) {
    fileInputRef.current.click();
  }
};

// 处理文件选择
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;
  
  // 文件类型和大小验证...
  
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

// 插入图片
const handleInsertImage = () => {
  if (imageData) {
    insertText(`![${imageAlt}](${imageData})`);
    closeImagePreview();
  }
};

// 关闭预览
const closeImagePreview = () => {
  setShowImagePreview(false);
  setImageFile(null);
  setImageData('');
  setImageAlt('');
  
  // 重置文件输入
  if (fileInputRef.current) {
    fileInputRef.current.value = '';
  }
};
```

## 格式化文件大小

辅助函数，用于格式化文件大小显示：

```tsx
// 格式化文件大小
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
```

## 样式实现

MenuBar组件使用Emotion进行样式管理，以下是主要样式定义：

```tsx
// 主容器
const MenuBarContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px;
  background-color: #f6f8fa;
  border-bottom: 1px solid #e1e4e8;
`;

// 按钮组
const ButtonGroup = styled.div`
  display: flex;
  gap: 4px;
  margin-right: 8px;
  
  &:not(:last-child)::after {
    content: '';
    height: 16px;
    width: 1px;
    background-color: #e1e4e8;
    margin-left: 8px;
    align-self: center;
  }
`;

// 工具按钮
const ToolButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  color: #24292e;
  
  &:hover {
    background-color: #e1e4e8;
  }
  
  &:active {
    background-color: #d1d5da;
  }
  
  &:focus {
    outline: none;
    border-color: #0366d6;
  }
`;

// 图片预览模态窗口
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

// 预览容器
const PreviewContainer = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  max-width: 500px;
  width: 90%;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

// 预览图片
const PreviewImage = styled.img`
  max-width: 100%;
  max-height: 300px;
  object-fit: contain;
  margin: 0 auto;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
`;
```

## 使用方式

MenuBar组件在MarkdownEditor中的使用方式：

```tsx
// MarkdownEditor.tsx
import { MenuBar } from './MenuBar';

// ...

<EditorContainer>
  <MenuBar />
  <Editor />
</EditorContainer>
```

## 扩展建议

### 添加键盘快捷键

可以通过监听键盘事件，为常用操作添加快捷键支持：

```tsx
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    // 检查是否在textarea中
    const isTextarea = document.activeElement instanceof HTMLTextAreaElement;
    if (!isTextarea) return;
    
    // Ctrl+B: 粗体
    if (e.ctrlKey && e.key === 'b') {
      e.preventDefault();
      handleBold();
    }
    
    // Ctrl+I: 斜体
    if (e.ctrlKey && e.key === 'i') {
      e.preventDefault();
      handleItalic();
    }
    
    // Ctrl+K: 链接
    if (e.ctrlKey && e.key === 'k') {
      e.preventDefault();
      handleLink();
    }
  };
  
  document.addEventListener('keydown', handleKeyDown);
  return () => {
    document.removeEventListener('keydown', handleKeyDown);
  };
}, []);
```

### 拖放图片上传

通过添加拖放区域，实现拖放图片上传功能：

```tsx
const handleDrop = (e: React.DragEvent) => {
  e.preventDefault();
  
  const file = e.dataTransfer.files[0];
  if (!file || !file.type.startsWith('image/')) {
    alert('请拖放图片文件');
    return;
  }
  
  // 继续处理文件上传...
};

// 在编辑区域添加拖放事件监听
<textarea 
  onDrop={handleDrop}
  onDragOver={(e) => e.preventDefault()}
  // 其他属性...
/>
```

### 添加Markdown语法帮助

提供Markdown语法参考对话框：

```tsx
const [showMarkdownHelp, setShowMarkdownHelp] = useState(false);

// 帮助按钮
<Tooltip data-tip="Markdown语法帮助">
  <ToolButton onClick={() => setShowMarkdownHelp(true)}>
    <HelpCircle size={16} />
  </ToolButton>
</Tooltip>

// 帮助对话框
{showMarkdownHelp && (
  <ModalDialog>
    <h3>Markdown语法参考</h3>
    <table>
      <tbody>
        <tr><td># 标题</td><td>一级标题</td></tr>
        <tr><td>## 标题</td><td>二级标题</td></tr>
        <tr><td>**文本**</td><td>粗体文本</td></tr>
        <tr><td>*文本*</td><td>斜体文本</td></tr>
        <tr><td>[链接文本](URL)</td><td>链接</td></tr>
        <tr><td>![替代文本](图片URL)</td><td>图片</td></tr>
        <tr><td>- 项目</td><td>无序列表项</td></tr>
        <tr><td>1. 项目</td><td>有序列表项</td></tr>
        <tr><td>- [ ] 任务</td><td>未完成任务</td></tr>
        <tr><td>- [x] 任务</td><td>已完成任务</td></tr>
        <tr><td>```代码```</td><td>代码块</td></tr>
        <tr><td>> 引用文本</td><td>引用块</td></tr>
        <tr><td>---</td><td>水平线</td></tr>
      </tbody>
    </table>
    <button onClick={() => setShowMarkdownHelp(false)}>关闭</button>
  </ModalDialog>
)}
```

## 注意事项和限制

1. **DOM依赖**：当前实现依赖于直接操作DOM来获取textarea元素，如果项目结构变化可能需要调整。
2. **文件大小限制**：图片大小默认限制为5MB，可根据需要调整。
3. **BASE64限制**：使用BASE64编码存储图片会增加Markdown文本大小，对于大型文档可能需要考虑其他存储方式。
4. **浏览器兼容性**：FileReader API在现代浏览器中广泛支持，但在老旧浏览器中可能存在兼容性问题。

## 总结

MenuBar组件通过直观的界面和丰富的功能，大大提升了Markdown编辑的效率和体验。主要特点包括：

1. 丰富的格式化工具集
2. 增强的图片上传和预览功能
3. 直观的工具提示
4. 分组布局的清晰界面

通过这些功能，即使不熟悉Markdown语法的用户也能轻松创建格式丰富的文档。 