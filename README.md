# 本地数据库治理中心 (LocalDB Governance Center)

这是一个基于 IndexedDB 的现代化纯前端数据管理解决方案，旨在提供比 LocalStorage 更强大的大容量、结构化本地存储能力。

## 🛠 技术栈
- **Frontend**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: Dexie.js (IndexedDB Wrapper)
- **Interaction**: Lucide React (图标) + React Hot Toast (提示) + Framer Motion (动画)

## 🚀 启动指南 (How to Run)
1. 确保已安装并启动 **Docker Desktop**。
2. 在项目根目录执行以下命令进行一键构建并启动：
   ```bash
   docker compose up --build
   ```
3. 等待容器构建完成后，通过浏览器访问服务。

## 🔗 服务地址 (Services)
- **前端页面**: [http://localhost:3000](http://localhost:3000)

## 🧪 核心功能验证 (Verification)

### 1. 数据迁移全流程测试 (LocalStorage -> IndexedDB)
这是本项目最核心的功能点，您可以通过以下步骤手动验证：
1. **注入旧数据**：在浏览器 [http://localhost:3000](http://localhost:3000) 按 `F12` 打开控制台，输入：
   ```javascript
   localStorage.setItem('legacy_notes', JSON.stringify([{ title: '手动旧数据', content: '测试内容', category: '旧系统' }]));
   ```
2. **触发同步**：刷新页面（F5）。
3. **验证结果**：
   - 页面列表中将立即出现“手动旧数据”条目。
   - 打开“开发者工具 -> Application -> Local Storage”，可以观察到 `legacy_notes` 已经被**自动原地删除**，实现了单次、安全的物理迁移。
   - 打开“IndexedDB -> AppLocalDatabase”，可以看到数据已成功持久化。

### 2. CRUD 基础操作
- **立即创建**：在左侧表单输入内容并提交，观察实时列表更新与 Toast 提醒。
- **自定义弹窗**：点击删除，验证弹出的是自定义设计的 Modal 确认框（非原生）。
- **表单校验**：留空标题或内容提交，验证前端验证逻辑与错误 Toast 提示。

### 3. 持久化验证
- 即使关闭 Docker 容器或刷新页面，数据依然会保存在浏览器本地数据库中。

## 🐳 Docker 细节
- 采用多阶段构建，镜像体积小。
- 使用 Nginx 作为 Web 服务器，支持单页应用路由。
- 遵循 `user_rule.md` 规范，完全环境隔离。
