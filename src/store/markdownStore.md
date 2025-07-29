# markdownStore.ts 详细注释

这个文件实现了Markdown编辑器的状态管理，使用Zustand库创建全局状态存储，并通过persist中间件实现数据持久化。

## 技术选择

- **Zustand**: 轻量级状态管理库，API简洁，比Redux更简单
- **Zustand的persist中间件**: 提供自动本地存储功能
- **localStorage**: 保存草稿和编辑内容，实现离线使用

## 数据类型定义

```typescript
// 草稿类型定义
interface DraftType {
  id: string;           // 唯一标识符，使用uuid生成
  title: string;        // 草稿标题
  content: string;      // 草稿内容
  lastUpdated: number;  // 最后更新时间戳
}

// 主状态接口
interface MarkdownState {
  // 基础状态
  content: string;         // 当前编辑内容
  setContent: (content: string) => void;  // 更新内容的方法
  title: string;           // 当前文档标题
  setTitle: (title: string) => void;      // 更新标题的方法
  
  // 草稿管理
  savedDrafts: DraftType[];  // 已保存的草稿列表
  addDraft: () => void;      // 添加新草稿
  updateDraft: (id: string) => void;  // 更新指定草稿
  deleteDraft: (id: string) => void;  // 删除指定草稿
  loadDraft: (id: string) => void;    // 加载指定草稿到编辑器
}
```

## Store创建

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

// 创建Zustand store
const useMarkdownStore = create<MarkdownState>()(
  // 使用persist中间件持久化数据到localStorage
  persist(
    (set, get) => ({
      // 初始状态
      content: '',  // 初始内容为空
      title: '无标题文档',  // 默认标题
      savedDrafts: [],  // 初始草稿列表为空
      
      // 更新内容的方法
      setContent: (content: string) => set({ content }),
      
      // 更新标题的方法
      setTitle: (title: string) => set({ title }),
      
      // 添加新草稿
      addDraft: () => {
        // 获取当前状态
        const { content, title, savedDrafts } = get();
        
        // 如果内容为空，则不添加草稿
        if (!content.trim()) return;
        
        // 创建新草稿对象
        const newDraft: DraftType = {
          id: uuidv4(),            // 生成唯一ID
          title,                   // 使用当前标题
          content,                 // 使用当前内容
          lastUpdated: Date.now(), // 设置为当前时间
        };
        
        // 更新状态，将新草稿添加到列表前端
        set({ savedDrafts: [newDraft, ...savedDrafts] });
      },
      
      // 更新现有草稿
      updateDraft: (id: string) => {
        // 获取当前状态
        const { content, title, savedDrafts } = get();
        
        // 查找并更新草稿
        const updatedDrafts = savedDrafts.map(draft => 
          draft.id === id
            ? { ...draft, title, content, lastUpdated: Date.now() }
            : draft
        );
        
        // 更新状态
        set({ savedDrafts: updatedDrafts });
      },
      
      // 删除草稿
      deleteDraft: (id: string) => {
        // 获取当前草稿列表
        const { savedDrafts } = get();
        
        // 过滤掉要删除的草稿
        const filteredDrafts = savedDrafts.filter(draft => draft.id !== id);
        
        // 更新状态
        set({ savedDrafts: filteredDrafts });
      },
      
      // 加载草稿到编辑器
      loadDraft: (id: string) => {
        // 获取当前草稿列表
        const { savedDrafts } = get();
        
        // 查找指定ID的草稿
        const draftToLoad = savedDrafts.find(draft => draft.id === id);
        
        // 如果找到草稿，则加载其内容和标题
        if (draftToLoad) {
          set({
            content: draftToLoad.content,
            title: draftToLoad.title
          });
        }
      },
    }),
    {
      name: 'markdown-storage',  // localStorage中的键名
      // 可以在这里添加其他持久化选项，如加密、选择性存储等
    }
  )
);

export default useMarkdownStore;
```

## 使用方式

```typescript
// 在组件中使用
import useMarkdownStore from '../store/markdownStore';

const MyComponent = () => {
  // 解构需要的状态和方法
  const { 
    content, 
    setContent, 
    title, 
    setTitle, 
    addDraft, 
    savedDrafts 
  } = useMarkdownStore();
  
  // 使用解构的状态和方法
  return (
    <div>
      <input 
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="输入标题"
      />
      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="输入Markdown内容"
      />
      <button onClick={addDraft}>保存草稿</button>
      
      <div>
        <h3>已保存草稿({savedDrafts.length})</h3>
        {savedDrafts.map(draft => (
          <div key={draft.id}>
            {draft.title} - {new Date(draft.lastUpdated).toLocaleString()}
          </div>
        ))}
      </div>
    </div>
  );
};
```

## 数据流说明

1. **内容更新流程**:
   - 用户在Editor组件中输入内容
   - 触发onChange事件，调用setContent方法
   - Zustand更新store中的content状态
   - 订阅content的组件(如Preview)自动重新渲染

2. **草稿保存流程**:
   - 用户触发保存操作或自动保存触发
   - 调用addDraft或updateDraft方法
   - 方法获取当前content和title，创建/更新草稿对象
   - 更新savedDrafts状态
   - Zustand的persist中间件自动将更新后的状态保存到localStorage

3. **草稿加载流程**:
   - 用户在DraftList中选择草稿
   - 调用loadDraft方法，传入草稿ID
   - 方法从savedDrafts中查找对应草稿
   - 更新content和title状态
   - 编辑器和预览组件自动使用新内容渲染

## 状态持久化

Zustand的persist中间件使状态持久化变得简单：
- 在创建store时包装状态和方法
- 自动将状态序列化并保存到localStorage
- 页面刷新或重新访问时自动从localStorage恢复状态
- 可以配置要持久化的状态子集，或自定义存储机制

## 扩展建议

1. **添加更多元数据**:
   - 增加创建时间、修改次数等字段
   - 实现标签系统对草稿进行分类

2. **改进同步机制**:
   - 添加云端同步功能
   - 实现版本历史记录

3. **性能优化**:
   - 添加防抖或节流来减少状态更新频率
   - 选择性持久化，避免存储过大的内容 