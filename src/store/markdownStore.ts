import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface MarkdownState {
  content: string;
  setContent: (content: string) => void;
  title: string;
  setTitle: (title: string) => void;
  savedDrafts: { id: string; title: string; content: string; lastModified: number }[];
  addDraft: () => void;
  updateDraft: (id: string) => void;
  deleteDraft: (id: string) => void;
  loadDraft: (id: string) => void;
}

const defaultContent = `# Markdown编辑器示例

这是一个支持**Markdown**和*HTML标签*的编辑器。

## Markdown功能

- **粗体**和*斜体*
- [链接](https://example.com)
- \`代码\`
- 列表和表格

## HTML标签功能

<div class="custom-html" style="border: 1px solid #ddd; padding: 15px; border-radius: 5px; background-color: #f9f9f9;">
  <h3 style="color: #0366d6;">HTML样式示例</h3>
  <p>这是一个使用HTML标签的<span style="color: red;">彩色文本</span>示例。</p>
  <button style="background-color: #0366d6; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">点击按钮</button>
</div>

你可以混合使用Markdown和HTML标签。
`;

const useMarkdownStore = create<MarkdownState>()(
  persist(
    (set, get) => ({
      content: defaultContent,
      setContent: (content) => set({ content }),
      title: '未命名文档',
      setTitle: (title) => set({ title }),
      savedDrafts: [],
      addDraft: () => {
        const { content, title, savedDrafts } = get();
        const newDraft = {
          id: Date.now().toString(),
          title: title || '未命名文档',
          content,
          lastModified: Date.now(),
        };
        set({ savedDrafts: [newDraft, ...savedDrafts] });
      },
      updateDraft: (id) => {
        const { content, title, savedDrafts } = get();
        const updatedDrafts = savedDrafts.map((draft) =>
          draft.id === id
            ? {
                ...draft,
                title: title,
                content,
                lastModified: Date.now(),
              }
            : draft
        );
        set({ savedDrafts: updatedDrafts });
      },
      deleteDraft: (id) => {
        const { savedDrafts } = get();
        set({ savedDrafts: savedDrafts.filter((draft) => draft.id !== id) });
      },
      loadDraft: (id) => {
        const { savedDrafts } = get();
        const draft = savedDrafts.find((d) => d.id === id);
        if (draft) {
          set({ content: draft.content, title: draft.title });
        }
      },
    }),
    {
      name: 'markdown-storage',
    }
  )
);

export default useMarkdownStore; 