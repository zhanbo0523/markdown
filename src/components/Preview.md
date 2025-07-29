# Preview组件文档

## 组件概述

`Preview`组件是Markdown编辑器的预览部分，负责将Markdown文本转换为HTML并展示。组件提供了完整的Markdown渲染支持，并增强了图片和链接处理，支持点击图片查看大图、自动处理链接前缀等功能。

## 关键功能

1. **Markdown渲染**：使用React-Markdown将Markdown文本渲染为HTML
2. **HTML标签支持**：允许在Markdown中使用HTML标签和内联样式
3. **图片增强处理**：
   - 点击图片查看大图
   - 图片缺失时显示占位符
   - 支持图片标题和描述
4. **链接增强处理**：
   - 自动添加协议前缀
   - 在新标签页中打开链接
   - 添加安全属性
5. **代码语法高亮**：支持代码块语法高亮显示
6. **样式优化**：针对各种Markdown元素的样式优化

## 核心实现

### Markdown渲染引擎

组件使用React-Markdown库进行Markdown解析和渲染，同时使用rehype插件支持HTML和样式：

```tsx
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';

// 扩展默认schema以支持style和class属性
const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] || []), 'style', 'className']
  }
};

// Markdown渲染组件
<ReactMarkdown
  rehypePlugins={[
    rehypeRaw, // 解析HTML标签
    [rehypeSanitize, schema] // 安全处理HTML，允许style属性
  ]}
  components={{
    a: ({ node, ...props }) => {
      // 链接处理组件
    },
    img: ({ node, ...props }) => {
      // 图片处理组件
      return (
        <img 
          {...props} 
          onClick={() => handleImageClick(props.src || '')}
          title="点击查看大图" 
          alt={props.alt || '图片'}
        />
      );
    },
    code: ({ node, inline, className, children, ...props }) => {
      // 代码处理组件
    }
  }}
>
  {content}
</ReactMarkdown>
```

### 图片查看功能

新增的图片查看功能允许用户点击预览区域的图片查看大图：

```tsx
// 状态管理
const [selectedImage, setSelectedImage] = useState<string | null>(null);

// 图片点击处理
const handleImageClick = (src: string) => {
  setSelectedImage(src);
};

// 关闭图片预览
const closeImagePreview = () => {
  setSelectedImage(null);
};

// 图片预览模态窗口
<ImageModal show={!!selectedImage} onClick={closeImagePreview}>
  {selectedImage && <ModalImage src={selectedImage} alt="预览图片" onClick={(e) => e.stopPropagation()} />}
</ImageModal>
```

### 图片模态窗口样式

```tsx
// 图片模态窗口
const ImageModal = styled.div<{ show: boolean }>`
  display: ${props => props.show ? 'flex' : 'none'};
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  z-index: 1000;
  align-items: center;
  justify-content: center;
  cursor: pointer;
`;

// 模态图片
const ModalImage = styled.img`
  max-width: 90%;
  max-height: 90%;
  object-fit: contain;
  border: 2px solid white;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
`;
```

### 链接处理

优化链接，添加协议前缀并在新标签页打开：

```tsx
// 链接协议处理函数
const transformLinkUri = (href: string) => {
  if (href && !href.startsWith('http://') && !href.startsWith('https://') && 
      !href.startsWith('mailto:') && !href.startsWith('#')) {
    return `https://${href}`;
  }
  return href;
};

// 链接组件
const LinkComponent: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement>> = ({ node, ...props }) => {
  return (
    <a 
      {...props} 
      href={transformLinkUri(props.href || '')}
      target="_blank" 
      rel="noopener noreferrer"
    >
      {props.children}
    </a>
  );
};
```

### 样式优化

为预览区域添加样式优化：

```tsx
// 预览容器
const PreviewContainer = styled.div`
  padding: 20px;
  height: 100%;
  overflow: auto;
  background-color: #ffffff;
  color: #24292e;
  line-height: 1.6;
  font-size: 16px;
  
  /* Markdown样式优化 */
  h1, h2, h3, h4, h5, h6 {
    margin-top: 24px;
    margin-bottom: 16px;
    font-weight: 600;
    line-height: 1.25;
  }
  
  h1 {
    font-size: 2em;
    border-bottom: 1px solid #eaecef;
    padding-bottom: 0.3em;
  }
  
  h2 {
    font-size: 1.5em;
    border-bottom: 1px solid #eaecef;
    padding-bottom: 0.3em;
  }
  
  a {
    color: #0366d6;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
  
  img {
    max-width: 100%;
    box-sizing: border-box;
    cursor: pointer;
    
    &:hover {
      box-shadow: 0 0 5px rgba(0, 0, 0, 0.3);
    }
  }
  
  pre {
    background-color: #f6f8fa;
    border-radius: 3px;
    padding: 16px;
    overflow: auto;
  }
  
  code {
    background-color: rgba(27, 31, 35, 0.05);
    border-radius: 3px;
    font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
    font-size: 85%;
    margin: 0;
    padding: 0.2em 0.4em;
  }
  
  pre > code {
    background-color: transparent;
    padding: 0;
  }
  
  blockquote {
    margin: 0;
    padding: 0 1em;
    color: #6a737d;
    border-left: 0.25em solid #dfe2e5;
  }
  
  table {
    border-collapse: collapse;
    width: 100%;
    margin: 16px 0;
  }
  
  table th, table td {
    border: 1px solid #dfe2e5;
    padding: 6px 13px;
  }
  
  table tr {
    background-color: #fff;
    border-top: 1px solid #c6cbd1;
  }
  
  table tr:nth-child(2n) {
    background-color: #f6f8fa;
  }
  
  ul, ol {
    padding-left: 2em;
  }
  
  li + li {
    margin-top: 0.25em;
  }
  
  /* 任务列表样式 */
  input[type="checkbox"] {
    margin-right: 0.5em;
  }
`;
```

## 完整组件结构

```tsx
import React, { useState } from 'react';
import { styled } from '@emotion/styled';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import useMarkdownStore from '../store/markdownStore';

// 扩展schema配置，允许style属性
const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] || []), 'style', 'className']
  }
};

// 链接处理函数
const transformLinkUri = (href: string) => {
  if (href && !href.startsWith('http://') && !href.startsWith('https://') && 
      !href.startsWith('mailto:') && !href.startsWith('#')) {
    return `https://${href}`;
  }
  return href;
};

// Preview组件
const Preview: React.FC = () => {
  const { content } = useMarkdownStore();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // 图片点击处理
  const handleImageClick = (src: string) => {
    setSelectedImage(src);
  };
  
  // 关闭图片预览
  const closeImagePreview = () => {
    setSelectedImage(null);
  };
  
  return (
    <PreviewContainer>
      <ReactMarkdown
        rehypePlugins={[
          rehypeRaw, 
          [rehypeSanitize, schema]
        ]}
        components={{
          a: ({ node, ...props }) => (
            <a 
              {...props} 
              href={transformLinkUri(props.href || '')}
              target="_blank" 
              rel="noopener noreferrer"
            >
              {props.children}
            </a>
          ),
          img: ({ node, ...props }) => (
            <img 
              {...props} 
              onClick={() => handleImageClick(props.src || '')}
              title="点击查看大图"
              alt={props.alt || '图片'}
            />
          )
        }}
      >
        {content}
      </ReactMarkdown>
      
      {/* 图片预览模态窗口 */}
      <ImageModal show={!!selectedImage} onClick={closeImagePreview}>
        {selectedImage && <ModalImage src={selectedImage} alt="预览图片" onClick={(e) => e.stopPropagation()} />}
      </ImageModal>
    </PreviewContainer>
  );
};

export default Preview;
```

## 图片查看功能详解

图片查看功能是Preview组件的重要增强特性，其主要实现包括：

1. **点击事件绑定**：通过自定义img组件，为每个图片添加点击事件
2. **模态窗口显示**：点击图片时设置selectedImage状态，触发模态窗口显示
3. **原图显示**：在模态窗口中显示原图，支持更大分辨率查看
4. **点击关闭**：点击模态窗口背景可关闭预览
5. **阻止冒泡**：点击图片本身不会触发关闭，通过阻止事件冒泡实现

```tsx
// 图片组件
<img 
  {...props} 
  onClick={() => handleImageClick(props.src || '')}
  title="点击查看大图"
  alt={props.alt || '图片'}
/>

// 模态窗口事件处理
<ImageModal show={!!selectedImage} onClick={closeImagePreview}>
  {selectedImage && <ModalImage src={selectedImage} alt="预览图片" onClick={(e) => e.stopPropagation()} />}
</ImageModal>
```

## 最佳实践

### 图片处理

1. **优化大图显示**：通过模态窗口和样式控制，确保大图展示效果
2. **提示信息**：通过title属性提示用户可以点击图片查看大图
3. **提供替代文本**：确保每张图片都有alt文本，提升可访问性

### 链接处理

1. **安全处理**：使用rel="noopener noreferrer"防止新打开的页面访问window.opener
2. **协议补充**：自动为缺少协议的URL添加https://前缀
3. **新标签打开**：所有链接默认在新标签页打开，不干扰当前编辑

### 性能优化

1. **延迟加载**：可以考虑为图片添加延迟加载特性，提升页面加载性能
2. **图片大小限制**：通过CSS控制图片最大尺寸，防止超大图片破坏布局
3. **滚动优化**：预览容器支持独立滚动，与编辑区域分离

## 扩展建议

### 图片延迟加载

```tsx
// 使用Intersection Observer实现图片延迟加载
import { useEffect, useRef } from 'react';

const LazyImage = ({ src, alt, onClick, ...props }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && imgRef.current) {
            imgRef.current.src = src;
            observer.unobserve(imgRef.current);
          }
        });
      },
      { threshold: 0.1 }
    );
    
    if (imgRef.current) {
      observer.observe(imgRef.current);
    }
    
    return () => {
      if (imgRef.current) {
        observer.unobserve(imgRef.current);
      }
    };
  }, [src]);
  
  return (
    <img 
      ref={imgRef}
      data-src={src}
      alt={alt}
      onClick={onClick}
      {...props}
    />
  );
};
```

### 图片缩放控制

```tsx
// 添加图片缩放控制
const [zoomLevel, setZoomLevel] = useState<number>(1);

// 缩放控制按钮
<ZoomControls>
  <ZoomButton onClick={() => setZoomLevel(zoomLevel + 0.1)}>+</ZoomButton>
  <ZoomButton onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.1))}>-</ZoomButton>
  <ZoomButton onClick={() => setZoomLevel(1)}>重置</ZoomButton>
</ZoomControls>

// 应用缩放级别的图片
<ModalImage 
  src={selectedImage} 
  alt="预览图片" 
  style={{ transform: `scale(${zoomLevel})` }}
  onClick={(e) => e.stopPropagation()} 
/>
```

### 键盘导航支持

```tsx
// 添加键盘导航支持
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (!selectedImage) return;
    
    // ESC关闭预览
    if (e.key === 'Escape') {
      closeImagePreview();
    }
  };
  
  document.addEventListener('keydown', handleKeyDown);
  return () => {
    document.removeEventListener('keydown', handleKeyDown);
  };
}, [selectedImage, closeImagePreview]);
```

## 注意事项和常见问题

### 图片加载失败处理

```tsx
// 处理图片加载失败
const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const target = e.target as HTMLImageElement;
  target.src = '/placeholder.png'; // 设置默认占位图片
  target.alt = '图片加载失败';
};

// 使用
<img 
  {...props} 
  onClick={() => handleImageClick(props.src || '')}
  onError={handleImageError}
  title="点击查看大图"
  alt={props.alt || '图片'}
/>
```

### 大型Base64图片处理

当使用base64编码图片时，可能会遇到性能问题，特别是对于大型图片：

```tsx
// 检测和优化大型Base64图片
const isLargeBase64Image = (src: string): boolean => {
  return src.startsWith('data:') && src.length > 200000; // 约200KB
};

// 在图片组件中使用
img: ({ node, ...props }) => {
  const src = props.src || '';
  const isLarge = isLargeBase64Image(src);
  
  return (
    <div className={isLarge ? 'large-image-container' : ''}>
      <img 
        {...props} 
        onClick={() => handleImageClick(src)}
        title="点击查看大图"
        alt={props.alt || '图片'}
        loading={isLarge ? 'lazy' : 'eager'} // 大图使用延迟加载
      />
      {isLarge && <small className="image-size-note">大图 - 点击查看</small>}
    </div>
  );
}
```

### 移动设备支持

为移动设备优化图片查看体验：

```tsx
// 移动设备上的双指缩放支持
const [isPinching, setIsPinching] = useState<boolean>(false);
let initialDistance = 0;

// 触摸开始事件
const handleTouchStart = (e: React.TouchEvent) => {
  if (e.touches.length === 2) {
    setIsPinching(true);
    initialDistance = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
  }
};

// 触摸移动事件
const handleTouchMove = (e: React.TouchEvent) => {
  if (isPinching && e.touches.length === 2) {
    e.preventDefault(); // 防止页面缩放
    
    const currentDistance = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
    
    const scale = currentDistance / initialDistance;
    setZoomLevel(scale);
  }
};

// 触摸结束事件
const handleTouchEnd = () => {
  setIsPinching(false);
};

// 应用到模态图片
<ModalImage 
  src={selectedImage} 
  alt="预览图片" 
  style={{ transform: `scale(${zoomLevel})` }}
  onClick={(e) => e.stopPropagation()}
  onTouchStart={handleTouchStart}
  onTouchMove={handleTouchMove}
  onTouchEnd={handleTouchEnd}
/>
```

## 总结

Preview组件通过React-Markdown实现了高质量的Markdown渲染，并通过自定义组件增强了图片和链接的处理能力。新增的图片查看功能大大提升了用户体验，使用户能够更清晰地查看图片内容。组件的模块化设计使其易于维护和扩展，可以根据需要添加更多功能。
