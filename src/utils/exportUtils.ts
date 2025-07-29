import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { marked } from 'marked';

// 配置marked保留HTML标签和属性
// @ts-ignore - 忽略类型检查，确保marked保留HTML标签和属性
marked.use({
  gfm: true,
  breaks: true
});

// 使用marked解析markdown
function parseMarkdown(markdown: string): string {
  // @ts-ignore
  return marked.parse(markdown);
}

// 修复HTML中的链接
function fixHtmlLinks(html: string): string {
  // 简单的正则表达式来查找链接并添加target和rel属性
  return html.replace(/<a\s+href\s*=\s*["']([^"']+)["']/gi, (match, href) => {
    // 检查链接是否已经有协议
    if (href && !href.startsWith('http://') && !href.startsWith('https://') && 
        !href.startsWith('mailto:') && !href.startsWith('#') && !href.startsWith('/')) {
      href = `https://${href}`;
    }
    return `<a href="${href}" target="_blank" rel="noopener noreferrer"`;
  });
}

export const exportToHTML = (markdown: string, title: string): void => {
  let html = parseMarkdown(markdown);
  html = fixHtmlLinks(html);
  const blob = new Blob([`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          line-height: 1.6;
          padding: 20px;
          max-width: 900px;
          margin: 0 auto;
          color: #333;
        }
        pre {
          background-color: #f5f5f5;
          padding: 10px;
          border-radius: 5px;
          overflow-x: auto;
        }
        code {
          font-family: Menlo, Monaco, Consolas, 'Courier New', monospace;
        }
        blockquote {
          border-left: 4px solid #ddd;
          padding-left: 15px;
          color: #666;
          margin: 20px 0;
        }
        img {
          max-width: 100%;
        }
        table {
          border-collapse: collapse;
          width: 100%;
          margin: 20px 0;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 8px 12px;
        }
        th {
          background-color: #f5f5f5;
        }
        
        /* 自定义HTML元素样式 */
        div, span, section, article, aside, footer, header, nav {
          margin: 0;
          padding: 0;
        }
        
        .custom-html {
          padding: 15px;
          border: 1px solid #eaecef;
          border-radius: 5px;
          margin-bottom: 20px;
        }
        
        /* 支持HTML表单元素样式 */
        input, select, textarea, button {
          margin: 5px 0;
          padding: 8px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-family: inherit;
          font-size: inherit;
        }
        
        button {
          background-color: #0366d6;
          color: white;
          cursor: pointer;
          border: none;
          padding: 8px 16px;
        }
        
        button:hover {
          background-color: #024ea7;
        }
      </style>
    </head>
    <body>
      ${html}
    </body>
    </html>
  `], { type: 'text/html' });
  
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title || 'markdown'}.html`;
  a.click();
  URL.revokeObjectURL(url);
};

export const exportToPDF = async (markdown: string, title: string): Promise<void> => {
  let html = parseMarkdown(markdown);
  html = fixHtmlLinks(html);
  
  // Create a temporary container
  const container = document.createElement('div');
  container.innerHTML = html;
  container.style.width = '800px';
  container.style.padding = '20px';
  container.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  container.style.lineHeight = '1.6';
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  document.body.appendChild(container);
  
  try {
    const canvas = await html2canvas(container, { scale: 2 });
    const imgData = canvas.toDataURL('image/png') as string;
    
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const imgX = (pdfWidth - imgWidth * ratio) / 2;
    
    let heightLeft = imgHeight;
    let position = 0;
    
    pdf.addImage(imgData, 'PNG', imgX, position, imgWidth * ratio, imgHeight * ratio);
    heightLeft -= pdfHeight;
    
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', imgX, position, imgWidth * ratio, imgHeight * ratio);
      heightLeft -= pdfHeight;
    }
    
    pdf.save(`${title || 'markdown'}.pdf`);
  } finally {
    document.body.removeChild(container);
  }
};

export const exportToCSS = (markdown: string, title: string): void => {
  const blob = new Blob([`
/* CSS for Markdown styling */
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  line-height: 1.6;
  padding: 20px;
  max-width: 900px;
  margin: 0 auto;
  color: #333;
}

h1, h2, h3, h4, h5, h6 {
  margin-top: 1.5em;
  margin-bottom: 0.5em;
  font-weight: 600;
}

h1 {
  font-size: 2.5em;
  border-bottom: 1px solid #eaecef;
  padding-bottom: 0.3em;
}

h2 {
  font-size: 2em;
  border-bottom: 1px solid #eaecef;
  padding-bottom: 0.3em;
}

h3 {
  font-size: 1.5em;
}

h4 {
  font-size: 1.25em;
}

p, ul, ol {
  margin-bottom: 1em;
}

pre {
  background-color: #f6f8fa;
  padding: 16px;
  border-radius: 3px;
  overflow: auto;
}

code {
  font-family: Menlo, Monaco, Consolas, 'Courier New', monospace;
  background-color: rgba(27, 31, 35, 0.05);
  padding: 0.2em 0.4em;
  border-radius: 3px;
}

pre code {
  background-color: transparent;
  padding: 0;
}

blockquote {
  padding: 0 1em;
  color: #6a737d;
  border-left: 0.25em solid #dfe2e5;
  margin: 0 0 16px 0;
}

a {
  color: #0366d6;
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

img {
  max-width: 100%;
  box-sizing: border-box;
}

table {
  border-collapse: collapse;
  width: 100%;
  margin: 20px 0;
}

th, td {
  border: 1px solid #ddd;
  padding: 8px 12px;
}

th {
  background-color: #f5f5f5;
  font-weight: 600;
}

hr {
  height: 0.25em;
  padding: 0;
  margin: 24px 0;
  background-color: #e1e4e8;
  border: 0;
}

/* 自定义HTML元素样式 */
div, span, section, article, aside, footer, header, nav {
  margin: 0;
  padding: 0;
}

.custom-html {
  padding: 15px;
  border: 1px solid #eaecef;
  border-radius: 5px;
  margin-bottom: 20px;
}

/* 支持HTML表单元素样式 */
input, select, textarea, button {
  margin: 5px 0;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-family: inherit;
  font-size: inherit;
}

button {
  background-color: #0366d6;
  color: white;
  cursor: pointer;
  border: none;
  padding: 8px 16px;
}

button:hover {
  background-color: #024ea7;
}
  `], { type: 'text/css' });
  
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title || 'markdown'}.css`;
  a.click();
  URL.revokeObjectURL(url);
}; 