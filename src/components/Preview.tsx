import React, { useState } from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import styled from '@emotion/styled';
import useMarkdownStore from '../store/markdownStore';

// 预览容器样式
const PreviewContainer = styled.div`
  width: 100%;
  height: 100%;
  overflow-y: auto;
  padding: 20px;
  background-color: #fff;
  color: #333;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  line-height: 1.6;
  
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
  
  h3 {
    font-size: 1.25em;
  }
  
  h4 {
    font-size: 1em;
  }
  
  h5 {
    font-size: 0.875em;
  }
  
  h6 {
    font-size: 0.85em;
    color: #6a737d;
  }
  
  p {
    margin-top: 0;
    margin-bottom: 16px;
  }
  
  a {
    color: #0366d6;
    text-decoration: none;
  }
  
  a:hover {
    text-decoration: underline;
  }
  
  code {
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
    padding: 0.2em 0.4em;
    margin: 0;
    font-size: 85%;
    background-color: rgba(27, 31, 35, 0.05);
    border-radius: 3px;
  }
  
  pre {
    background-color: #f6f8fa;
    border-radius: 3px;
    padding: 16px;
    overflow: auto;
    font-size: 85%;
    line-height: 1.45;
  }
  
  pre code {
    background-color: transparent;
    padding: 0;
  }
  
  blockquote {
    margin: 0;
    padding: 0 1em;
    color: #6a737d;
    border-left: 0.25em solid #dfe2e5;
  }
  
  ul, ol {
    padding-left: 2em;
    margin-top: 0;
    margin-bottom: 16px;
  }
  
  table {
    border-collapse: collapse;
    width: 100%;
    margin-bottom: 16px;
  }
  
  table th, table td {
    padding: 6px 13px;
    border: 1px solid #dfe2e5;
  }
  
  table tr {
    background-color: #fff;
    border-top: 1px solid #c6cbd1;
  }
  
  table tr:nth-child(2n) {
    background-color: #f6f8fa;
  }
  
  img {
    max-width: 100%;
    box-sizing: border-box;
    cursor: pointer;
    transition: transform 0.2s;
  }
  
  hr {
    height: 0.25em;
    padding: 0;
    margin: 24px 0;
    background-color: #e1e4e8;
    border: 0;
  }
`;

// 图片预览弹窗
const ImageModal = styled.div<{ show: boolean }>`
  display: ${props => props.show ? 'flex' : 'none'};
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  z-index: 1000;
  justify-content: center;
  align-items: center;
  padding: 20px;
  cursor: zoom-out;
`;

const ModalImage = styled.img`
  max-width: 90%;
  max-height: 90vh;
  object-fit: contain;
  border: 2px solid white;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
`;

// 设置schema以允许HTML标签和样式，并允许本地上传产生的 data: 图片地址
const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] || []), 'style', 'className']
  },
  protocols: {
    ...defaultSchema.protocols,
    src: [...(defaultSchema.protocols?.src || ['http', 'https']), 'data']
  }
};

// react-markdown 默认会过滤掉 data: 协议，导致本地上传的 base64 图片无法显示
const urlTransform = (url: string) => {
  if (url.startsWith('data:image/')) {
    return url;
  }
  return defaultUrlTransform(url);
};

// 转换链接地址，添加协议前缀
const transformLinkUri = (href: string) => {
  if (href && !href.startsWith('http://') && !href.startsWith('https://') && 
      !href.startsWith('mailto:') && !href.startsWith('#')) {
    return `https://${href}`;
  }
  return href;
};

const Preview: React.FC = () => {
  const { content } = useMarkdownStore();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // 处理图片点击
  const handleImageClick = (src: string) => {
    setSelectedImage(src);
  };
  
  // 关闭图片预览
  const closeImagePreview = () => {
    setSelectedImage(null);
  };
  
  return (
    <>
      <PreviewContainer>
        <ReactMarkdown
          urlTransform={urlTransform}
          rehypePlugins={[
            rehypeRaw, 
            [rehypeSanitize, schema]
          ]}
          components={{
            a: ({ node, ...props }) => {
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
            },
            img: ({ node, ...props }) => {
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
      </PreviewContainer>
      
      {/* 图片预览弹窗 */}
      <ImageModal show={!!selectedImage} onClick={closeImagePreview}>
        {selectedImage && <ModalImage src={selectedImage} alt="预览图片" onClick={(e) => e.stopPropagation()} />}
      </ImageModal>
    </>
  );
};

export default Preview; 