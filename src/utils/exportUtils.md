# exportUtils.ts 详细注释

这个工具文件实现了Markdown内容的多种导出功能，包括HTML、PDF和CSS格式导出。它处理Markdown解析、链接修复和下载操作。

## 技术选择

- **marked**: 用于将Markdown转换为HTML
- **html2canvas**: 用于将HTML内容转换为Canvas图像
- **jsPDF**: 用于生成PDF文档

## 辅助函数

### Markdown解析函数

```typescript
/**
 * 将Markdown文本解析为HTML
 * @param markdown - Markdown格式的文本内容
 * @returns 解析后的HTML字符串
 */
function parseMarkdown(markdown: string): string {
  // @ts-ignore - 忽略marked类型定义问题
  return marked.parse(markdown);
}
```

### HTML链接修复函数

```typescript
/**
 * 修复HTML中的链接，添加target属性和协议前缀
 * @param html - 原始HTML内容
 * @returns 修复后的HTML内容
 */
function fixHtmlLinks(html: string): string {
  // 使用正则表达式查找所有<a>标签的href属性
  return html.replace(/<a\s+href\s*=\s*["']([^"']+)["']/gi, (match, href) => {
    // 检查链接是否已经有协议前缀
    if (href && !href.startsWith('http://') && !href.startsWith('https://') && 
        !href.startsWith('mailto:') && !href.startsWith('#') && !href.startsWith('/')) {
      // 添加https://前缀
      href = `https://${href}`;
    }
    // 添加target="_blank"和rel="noopener noreferrer"属性
    return `<a href="${href}" target="_blank" rel="noopener noreferrer"`;
  });
}
```

### 下载文件函数

```typescript
/**
 * 创建并触发文件下载
 * @param content - 文件内容
 * @param fileName - 文件名
 * @param contentType - 文件MIME类型
 */
function downloadFile(content: string, fileName: string, contentType: string): void {
  // 创建Blob对象
  const blob = new Blob([content], { type: contentType });
  
  // 创建URL对象
  const url = URL.createObjectURL(blob);
  
  // 创建<a>元素用于下载
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  
  // 触发点击事件下载文件
  document.body.appendChild(a);
  a.click();
  
  // 清理
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
```

## 导出功能实现

### HTML导出

```typescript
/**
 * 导出Markdown内容为HTML文件
 * @param markdown - Markdown内容
 * @param title - 文档标题，用于文件名和HTML标题
 */
export const exportToHTML = (markdown: string, title: string): void => {
  // 解析Markdown为HTML
  let html = parseMarkdown(markdown);
  
  // 修复链接
  html = fixHtmlLinks(html);
  
  // 创建完整HTML文档
  const fullHtml = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
      line-height: 1.6;
      padding: 2em;
      max-width: 800px;
      margin: 0 auto;
      color: #333;
    }
    /* 其他样式... */
  </style>
</head>
<body>
  <article class="markdown-body">
    ${html}
  </article>
</body>
</html>
  `;
  
  // 下载文件
  downloadFile(fullHtml, `${title || 'untitled'}.html`, 'text/html');
};
```

### CSS导出

```typescript
/**
 * 导出Markdown的CSS样式
 * @param title - 文件名（可选）
 */
export const exportToCSS = (title: string): void => {
  // 导出的CSS样式内容
  const css = `
/* Markdown样式 */
.markdown-body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  line-height: 1.6;
  color: #333;
  max-width: 800px;
  margin: 0 auto;
  padding: 2em;
}

/* 标题样式 */
.markdown-body h1, .markdown-body h2, .markdown-body h3,
.markdown-body h4, .markdown-body h5, .markdown-body h6 {
  margin-top: 24px;
  margin-bottom: 16px;
  font-weight: 600;
  line-height: 1.25;
}

/* 其他样式... */
  `;
  
  // 下载CSS文件
  downloadFile(css, `${title || 'markdown-style'}.css`, 'text/css');
};
```

### PDF导出

```typescript
/**
 * 导出Markdown内容为PDF文件
 * @param markdown - Markdown内容
 * @param title - 文档标题
 * @returns Promise<void>
 */
export const exportToPDF = async (
  markdown: string,
  title: string
): Promise<void> => {
  // 解析Markdown为HTML
  let html = parseMarkdown(markdown);
  
  // 修复链接
  html = fixHtmlLinks(html);
  
  // 创建临时容器元素
  const container = document.createElement('div');
  container.className = 'markdown-pdf-container';
  container.innerHTML = html;
  container.style.width = '800px';
  container.style.padding = '40px';
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.fontFamily = 
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif';
  container.style.lineHeight = '1.6';
  container.style.color = '#333';
  
  // 添加到文档
  document.body.appendChild(container);
  
  try {
    // 使用html2canvas将内容转换为Canvas
    const canvas = await html2canvas(container, {
      scale: 2, // 提高分辨率
      useCORS: true, // 允许加载跨域图片
      logging: false,
    });
    
    // 计算PDF尺寸
    const imgWidth = 210; // A4宽度(mm)
    const pageHeight = 297; // A4高度(mm)
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    const heightLeft = imgHeight;
    
    // 创建PDF文档
    const pdf = new jsPDF('p', 'mm');
    const position = 0;
    
    // 将Canvas添加到PDF
    pdf.addImage(
      canvas.toDataURL('image/jpeg', 1.0),
      'JPEG',
      0,
      position,
      imgWidth,
      imgHeight
    );
    
    // 如果内容超过一页，添加更多页
    let heightLeft = imgHeight;
    
    // 下载PDF
    pdf.save(`${title || 'untitled'}.pdf`);
  } catch (error) {
    console.error('导出PDF时出错:', error);
    throw error;
  } finally {
    // 清理临时元素
    document.body.removeChild(container);
  }
};
```

## 使用示例

```typescript
// 导入工具函数
import { exportToHTML, exportToCSS, exportToPDF } from '../utils/exportUtils';

// 在组件中使用
const Toolbar = () => {
  const { content, title } = useMarkdownStore();
  
  const handleExportHTML = () => {
    if (!content.trim()) {
      alert('内容为空，无法导出');
      return;
    }
    exportToHTML(content, title || 'untitled');
  };
  
  const handleExportPDF = async () => {
    if (!content.trim()) {
      alert('内容为空，无法导出');
      return;
    }
    try {
      await exportToPDF(content, title || 'untitled');
    } catch (error) {
      console.error('PDF导出失败:', error);
      alert('PDF导出失败，请稍后重试');
    }
  };
  
  const handleExportCSS = () => {
    exportToCSS(title || 'markdown-style');
  };
  
  return (
    <div className="toolbar">
      <button onClick={handleExportHTML}>导出HTML</button>
      <button onClick={handleExportPDF}>导出PDF</button>
      <button onClick={handleExportCSS}>导出CSS</button>
    </div>
  );
};
```

## 注意事项

1. **PDF导出的局限性**:
   - PDF导出使用html2canvas将内容转换为图像，这可能导致某些复杂元素渲染不正确
   - 对于非常长的文档，可能需要手动分页处理
   - 某些浏览器可能存在兼容性问题

2. **链接处理**:
   - fixHtmlLinks函数确保所有链接有正确的协议前缀，并在新标签页打开
   - 这对于HTML导出尤其重要，因为用户可能会点击导出文件中的链接

3. **样式问题**:
   - 导出的HTML包含内联样式，确保基本样式一致性
   - 对于更复杂的样式需求，可以扩展CSS导出功能

## 性能优化

- 对于大型文档，考虑在Web Worker中执行Markdown解析和HTML处理
- PDF导出可能较慢，应添加加载指示器
- 对于频繁导出，可以实现缓存机制避免重复解析

## 扩展建议

1. **添加更多导出格式**:
   - Markdown纯文本导出
   - Word (.docx)格式导出
   - 图片导出

2. **改进PDF导出**:
   - 添加页眉页脚支持
   - 实现目录生成
   - 支持自定义页面大小和方向

3. **自定义模板**:
   - 允许用户选择不同的导出样式模板
   - 支持自定义CSS样式导出 