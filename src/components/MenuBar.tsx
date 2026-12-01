import React, { useRef, useState } from 'react';
import styled from '@emotion/styled';
import {
  Bold,
  Italic,
  Code,
  List,
  MessageSquare as Quote,
  Image,
  Link,
  CheckSquare,
  Minus,
  Table,
  AlignLeft,
  Type,
  List as ListOrdered,
} from 'react-feather';
import useMarkdownStore from '../store/markdownStore';

// 菜单栏容器样式
const MenuBarContainer = styled.div`
  display: flex;
  background-color: #f6f8fa;
  border-bottom: 1px solid #e1e4e8;
  padding: 8px 16px;
  flex-wrap: wrap;
  /* 避免 overflow 裁剪按钮下方的工具提示；换行已由 flex-wrap 处理 */
  overflow: visible;
  position: relative;
  z-index: 20;
`;

// 工具按钮组样式
const ToolGroup = styled.div`
  display: flex;
  margin-right: 16px;
  border-right: 1px solid #e1e4e8;
  padding-right: 16px;
  
  &:last-of-type {
    border-right: none;
  }
`;

// 工具按钮样式
const ToolButton = styled.button`
  background: transparent;
  border: none;
  border-radius: 4px;
  padding: 6px;
  margin: 0 2px;
  color: #586069;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  
  &:hover {
    background-color: #e1e4e8;
    color: #24292e;
  }
  
  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(3, 102, 214, 0.3);
  }
`;

// 工具提示样式
const Tooltip = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  
  &:hover::after {
    content: attr(data-tip);
    position: absolute;
    top: calc(100% + 6px);
    left: 50%;
    transform: translateX(-50%);
    background-color: #24292e;
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    line-height: 1.4;
    white-space: nowrap;
    z-index: 100;
    pointer-events: none;
  }
`;

// 隐藏的文件输入
const HiddenFileInput = styled.input`
  display: none;
`;

// 帮助弹窗容器
const HelpModal = styled.div<{ show: boolean }>`
  display: ${props => props.show ? 'block' : 'none'};
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 100;
`;

// 帮助弹窗内容
const HelpContent = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

// 关闭按钮
const CloseButton = styled.button`
  position: absolute;
  top: 10px;
  right: 10px;
  background: transparent;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #586069;
  
  &:hover {
    color: #24292e;
  }
`;

// 标题下拉菜单
const HeadingDropdown = styled.select`
  background-color: transparent;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  padding: 5px;
  margin: 0 2px;
  color: #586069;
  font-size: 14px;
  cursor: pointer;
  
  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(3, 102, 214, 0.3);
  }
`;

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

const ImagePreviewContent = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  max-width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const ImagePreviewImg = styled.img`
  max-width: 100%;
  max-height: 60vh;
  object-fit: contain;
`;

const ImagePreviewForm = styled.div`
  width: 100%;
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const ImageAltInput = styled.input`
  width: 100%;
  padding: 8px;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  font-size: 14px;
`;

const ImageButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 10px;
`;

const ImageButton = styled.button`
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  
  &.cancel {
    background-color: #e1e4e8;
    color: #24292e;
  }
  
  &.insert {
    background-color: #0366d6;
    color: white;
  }
`;

const MenuBar: React.FC = () => {
  const { content, setContent } = useMarkdownStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [imageData, setImageData] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  
  // 在光标位置插入文本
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
  
  // 在光标位置的行前后添加文本
  const insertLineText = (before: string, after: string = '') => {
    const textarea = document.querySelector('textarea') as HTMLTextAreaElement;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    
    // 找到当前行的开始和结束
    let lineStart = content.lastIndexOf('\n', start - 1) + 1;
    if (lineStart === -1) lineStart = 0;
    
    let lineEnd = content.indexOf('\n', end);
    if (lineEnd === -1) lineEnd = content.length;
    
    const selectedText = content.substring(lineStart, lineEnd);
    const newText = content.substring(0, lineStart) + before + selectedText + after + content.substring(lineEnd);
    
    setContent(newText);
    
    // 设置新的光标位置
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        lineStart + before.length,
        lineStart + before.length + selectedText.length
      );
    }, 0);
  };
  
  // 处理加粗
  const handleBold = () => {
    insertText('**', '**');
  };
  
  // 处理斜体
  const handleItalic = () => {
    insertText('*', '*');
  };
  
  // 处理行内代码
  const handleInlineCode = () => {
    insertText('`', '`');
  };
  
  // 处理代码块
  const handleCodeBlock = () => {
    insertText('```\n', '\n```');
  };
  
  // 处理无序列表
  const handleUnorderedList = () => {
    insertLineText('- ');
  };
  
  // 处理有序列表
  const handleOrderedList = () => {
    insertLineText('1. ');
  };
  
  // 处理引用
  const handleQuote = () => {
    insertLineText('> ');
  };
  
  // 处理任务列表
  const handleTaskList = () => {
    insertLineText('- [ ] ');
  };
  
  // 处理水平线
  const handleHorizontalRule = () => {
    insertText('\n---\n');
  };
  
  // 处理链接
  const handleLink = () => {
    const url = prompt('请输入链接URL:', 'https://');
    if (url !== null) {
      const title = prompt('请输入链接文字:', '链接文字');
      if (title !== null) {
        insertText(`[${title}](${url})`);
      }
    }
  };
  
  // 处理表格
  const handleTable = () => {
    const rows = prompt('请输入行数:', '3');
    const cols = prompt('请输入列数:', '3');
    
    if (rows && cols) {
      const numRows = parseInt(rows);
      const numCols = parseInt(cols);
      
      if (isNaN(numRows) || isNaN(numCols) || numRows < 1 || numCols < 1) {
        alert('请输入有效的行数和列数');
        return;
      }
      
      let tableText = '';
      
      // 表头
      tableText += '|';
      for (let i = 0; i < numCols; i++) {
        tableText += ` 标题 ${i + 1} |`;
      }
      tableText += '\n';
      
      // 分隔行
      tableText += '|';
      for (let i = 0; i < numCols; i++) {
        tableText += ' --- |';
      }
      tableText += '\n';
      
      // 表格内容
      for (let i = 0; i < numRows - 1; i++) {
        tableText += '|';
        for (let j = 0; j < numCols; j++) {
          tableText += ` 内容 |`;
        }
        tableText += '\n';
      }
      
      insertText('\n' + tableText + '\n');
    }
  };
  
  // 处理图片上传
  const handleImageUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };
  
  // 文件上传改变事件
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件');
      return;
    }
    
    // 限制文件大小（例如 5MB）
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
    
    // 清除文件输入，允许再次选择同一文件
    e.target.value = '';
  };
  
  // 插入图片
  const handleInsertImage = () => {
    if (imageData) {
      insertText(`![${imageAlt}](${imageData})`);
      closeImagePreview();
    }
  };
  
  // 关闭图片预览
  const closeImagePreview = () => {
    setShowImagePreview(false);
    setImageData('');
    setImageAlt('');
    setImageFile(null);
  };
  
  // 处理标题选择
  const handleHeadingChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const level = e.target.value;
    if (level === '') return;
    
    insertLineText(`${level} `, '');
  };
  
  // 帮助内容
  const helpContent = (
    <div>
      <h2>Markdown 语法帮助</h2>
      <h3>基础语法</h3>
      <ul>
        <li><strong>标题:</strong> 使用 # 符号，1-6个表示不同级别</li>
        <li><strong>粗体:</strong> **粗体文字** 或 __粗体文字__</li>
        <li><strong>斜体:</strong> *斜体文字* 或 _斜体文字_</li>
        <li><strong>行内代码:</strong> `代码`</li>
        <li><strong>代码块:</strong> 使用三个反引号包裹，可指定语言</li>
        <li><strong>链接:</strong> [链接文本](URL)</li>
        <li><strong>图片:</strong> ![替代文本](图片URL)</li>
      </ul>
      
      <h3>列表</h3>
      <ul>
        <li><strong>无序列表:</strong> 使用 - 或 * 或 +</li>
        <li><strong>有序列表:</strong> 使用数字和点，如 1.</li>
        <li><strong>任务列表:</strong> - [ ] 未完成任务，- [x] 已完成任务</li>
      </ul>
      
      <h3>其他元素</h3>
      <ul>
        <li><strong>引用:</strong> 以 {">"} 开始一行</li>
        <li><strong>水平线:</strong> 使用三个或更多的 - 或 * 或 _</li>
        <li><strong>表格:</strong> 使用 | 分隔列，使用 - 分隔表头</li>
      </ul>
      
      <h3>HTML支持</h3>
      <p>您可以在Markdown中使用HTML标签，例如:</p>
      <pre><code>{`<div style="color: red;">自定义样式文本</div>
<button onclick="alert('你好')">点击我</button>`}</code></pre>
    </div>
  );
  
  return (
    <>
      <MenuBarContainer>
        {/* 标题工具组 */}
        <ToolGroup>
          <Tooltip data-tip="标题">
            <HeadingDropdown onChange={handleHeadingChange} defaultValue="">
              <option value="">标题</option>
              <option value="#">标题 1</option>
              <option value="##">标题 2</option>
              <option value="###">标题 3</option>
              <option value="####">标题 4</option>
              <option value="#####">标题 5</option>
              <option value="######">标题 6</option>
            </HeadingDropdown>
          </Tooltip>
        </ToolGroup>
        
        {/* 文本格式工具组 */}
        <ToolGroup>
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
          <Tooltip data-tip="行内代码">
            <ToolButton onClick={handleInlineCode}>
              <Code size={16} />
            </ToolButton>
          </Tooltip>
          <Tooltip data-tip="代码块">
            <ToolButton onClick={handleCodeBlock}>
              <Code size={16} style={{ border: '1px solid currentColor', padding: '1px' }} />
            </ToolButton>
          </Tooltip>
        </ToolGroup>
        
        {/* 列表工具组 */}
        <ToolGroup>
          <Tooltip data-tip="无序列表">
            <ToolButton onClick={handleUnorderedList}>
              <List size={16} />
            </ToolButton>
          </Tooltip>
          <Tooltip data-tip="有序列表">
            <ToolButton onClick={handleOrderedList}>
              <ListOrdered size={16} />
            </ToolButton>
          </Tooltip>
          <Tooltip data-tip="任务列表">
            <ToolButton onClick={handleTaskList}>
              <CheckSquare size={16} />
            </ToolButton>
          </Tooltip>
        </ToolGroup>
        
        {/* 插入工具组 */}
        <ToolGroup>
          <Tooltip data-tip="插入链接">
            <ToolButton onClick={handleLink}>
              <Link size={16} />
            </ToolButton>
          </Tooltip>
          <Tooltip data-tip="上传图片">
            <ToolButton onClick={handleImageUpload}>
              <Image size={16} />
            </ToolButton>
          </Tooltip>
          <HiddenFileInput 
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleFileChange}
          />
        </ToolGroup>
        
        {/* 其他工具组 */}
        <ToolGroup>
          <Tooltip data-tip="引用块">
            <ToolButton onClick={handleQuote}>
              <Quote size={16} />
            </ToolButton>
          </Tooltip>
          <Tooltip data-tip="水平线">
            <ToolButton onClick={handleHorizontalRule}>
              <Minus size={16} />
            </ToolButton>
          </Tooltip>
          <Tooltip data-tip="表格">
            <ToolButton onClick={handleTable}>
              <Table size={16} />
            </ToolButton>
          </Tooltip>
        </ToolGroup>
        
        {/* 帮助按钮 */}
        <ToolGroup>
          <Tooltip data-tip="Markdown 帮助">
            <ToolButton onClick={() => setShowHelp(true)}>
              <Type size={16} />
            </ToolButton>
          </Tooltip>
        </ToolGroup>
      </MenuBarContainer>
      
      {/* 帮助弹窗 */}
      <HelpModal show={showHelp}>
        <HelpContent>
          <CloseButton onClick={() => setShowHelp(false)}>×</CloseButton>
          {helpContent}
        </HelpContent>
      </HelpModal>
      
      {/* 图片预览弹窗 */}
      <ImagePreviewModal show={showImagePreview}>
        <ImagePreviewContent>
          <CloseButton onClick={closeImagePreview}>×</CloseButton>
          <h3>图片预览</h3>
          {imageData && <ImagePreviewImg src={imageData} alt="预览" />}
          <ImagePreviewForm>
            <label htmlFor="imageAlt">图片描述:</label>
            <ImageAltInput 
              type="text" 
              id="imageAlt" 
              value={imageAlt} 
              onChange={(e) => setImageAlt(e.target.value)}
              placeholder="请输入图片描述"
            />
            <ImageButtonGroup>
              <ImageButton className="cancel" onClick={closeImagePreview}>取消</ImageButton>
              <ImageButton className="insert" onClick={handleInsertImage}>插入图片</ImageButton>
            </ImageButtonGroup>
          </ImagePreviewForm>
          {imageFile && (
            <div style={{ marginTop: '10px', fontSize: '12px', color: '#586069' }}>
              文件名: {imageFile.name} | 大小: {(imageFile.size / 1024).toFixed(2)} KB
            </div>
          )}
        </ImagePreviewContent>
      </ImagePreviewModal>
    </>
  );
};

export default MenuBar; 