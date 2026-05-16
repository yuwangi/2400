import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Toaster, toast } from 'react-hot-toast';
import { db, migrateFromLocalStorage, Note } from './db/db';
import { ConfirmModal } from './components/ui/ConfirmModal';
import { Trash2, Edit3, Plus, Database, Archive } from 'lucide-react';

export default function App() {
  const [isMigrating, setIsMigrating] = useState(true);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<number | null>(null);

  // Form State
  const [isEditing, setIsEditing] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');

  // Fetch data live
  const notes = useLiveQuery(() => db.notes.orderBy('updatedAt').reverse().toArray());

  useEffect(() => {
    // Inject legacy data for testing if doesn't exist
    if (!localStorage.getItem('legacy_notes') && !localStorage.getItem('migrated_once')) {
      localStorage.setItem('legacy_notes', JSON.stringify([
        { title: '旧系统迁移数据', content: '这是一条来自于 localStorage 的旧数据记录', category: '系统', createdAt: Date.now(), updatedAt: Date.now() }
      ]));
      localStorage.setItem('migrated_once', 'true');
    }

    const initDb = async () => {
      await migrateFromLocalStorage();
      setIsMigrating(false);
    };
    initDb();
  }, []);

  const resetForm = () => {
    setTitle('');
    setContent('');
    setCategory('');
    setIsEditing(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error('标题和内容为必填项！');
      return;
    }

    try {
      if (isEditing) {
        await db.notes.update(isEditing, {
          title,
          content,
          category: category || '默认',
          updatedAt: Date.now()
        });
        toast.success('记录更新成功！');
      } else {
        await db.notes.add({
          title,
          content,
          category: category || '默认',
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
        toast.success('记录添加成功！');
      }
      resetForm();
    } catch (_error) {
      console.error(_error);
      toast.error('操作失败，请重试！');
    }
  };

  const handleEdit = (note: Note) => {
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
    setIsEditing(note.id!);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteRequest = (id: number) => {
    setNoteToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (noteToDelete) {
      try {
        await db.notes.delete(noteToDelete);
        toast.success('记录已成功删除');
      } catch (_error) {
        toast.error('删除失败');
      }
    }
    setDeleteConfirmOpen(false);
    setNoteToDelete(null);
  };

  if (isMigrating) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        <p className="text-slate-500">正在检查数据与迁移环境...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl p-4 md:p-8">
      <Toaster position="top-right" />
      <ConfirmModal 
        isOpen={deleteConfirmOpen}
        title="确认删除记录"
        message="您确定要删除这条记录吗？此操作无法撤销，数据将从本地 IndexedDB 中永久移除。"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmOpen(false)}
      />

      <header className="mb-10 text-center space-y-3">
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/5 text-primary mb-2">
          <Database size={32} />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">本地数据治理中心</h1>
        <p className="text-slate-500 max-w-xl mx-auto">
          基于 IndexedDB 的前端本地数据库持久化方案，支持自动从 LocalStorage 同步遗留数据，确保离线兼容与高性能。
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Editor Form Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-8">
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-6">
              {isEditing ? <Edit3 size={18} className="text-primary" /> : <Plus size={18} className="text-primary" />}
              {isEditing ? '编辑记录' : '新增记录'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">标题</label>
                <input 
                  type="text" 
                  className="w-full rounded-xl border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors outline-none border"
                  placeholder="请输入标题"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">分类</label>
                <input 
                  type="text" 
                  className="w-full rounded-xl border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors outline-none border"
                  placeholder="分类标签 (选填)"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">内容</label>
                <textarea 
                  className="w-full rounded-xl border-slate-200 px-4 py-2.5 text-sm min-h-[120px] focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors outline-none border resize-none"
                  placeholder="记录详细内容..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="submit"
                  className="flex-1 bg-primary text-white font-medium py-2.5 rounded-xl hover:bg-primary/90 transition-colors shadow-sm"
                >
                  {isEditing ? '保存修改' : '立即创建'}
                </button>
                {isEditing && (
                  <button 
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2.5 border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    取消
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Data List View Panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Archive size={18} className="text-slate-500" />
              全部数据 ({notes?.length || 0})
            </h2>
          </div>

          {!notes ? (
            <div className="text-center py-12 text-slate-400">正在加载数据...</div>
          ) : notes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 border-dashed py-16 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Database size={24} className="text-slate-300" />
              </div>
              <p className="text-slate-500">暂无任何本地数据记录</p>
              <p className="text-sm text-slate-400 mt-1">在左侧表单中创建一个新记录试试</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {notes.map(note => (
                <div key={note.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary/20 group-hover:bg-primary transition-colors"></div>
                  
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-slate-800 text-lg">{note.title}</h3>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleEdit(note)}
                        className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                        title="编辑"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteRequest(note.id!)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="删除"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 items-center mb-3">
                    <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600">
                      {note.category}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(note.createdAt).toLocaleString()}
                    </span>
                  </div>
                  
                  <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
                    {note.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
