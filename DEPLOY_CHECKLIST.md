# 药通宝小程序 - 上线前最终检查清单

> 生成时间: 2025年4月2日
> 构建状态: 通过

---

## 构建产物检查

| 检查项 | 状态 | 详情 |
|--------|------|------|
| 小程序构建 | 通过 | `pnpm build:weapp` 成功，耗时 10.23s |
| 后端构建 | 通过 | `pnpm build:server` 成功 |
| 包体积 | 通过 | 1.3MB（限制 2MB，余量 35%） |
| app.json | 通过 | 包含 18 个页面路由 |
| TabBar 图标 | 通过 | 8 个 PNG 图标已生成 |

---

## 关键功能验证

### 核心页面（18个）
- [x] pages/query/index - 药材查询
- [x] pages/knowledge/index - 知识库入口
- [x] pages/knowledge/policy/index - 政策法规
- [x] pages/knowledge/expert/index - 专家观点
- [x] pages/knowledge/expert/detail - 专家详情
- [x] pages/knowledge/opinion/index - 行业舆情
- [x] pages/knowledge/activity/index - 行业动态
- [x] pages/webview/index - 网页浏览
- [x] pages/video-player/index - 视频播放
- [x] pages/pdf-viewer/index - PDF 阅读
- [x] pages/collection/index - GAP 基地
- [x] pages/profile/index - 个人中心
- [x] pages/trading/index - 采销信息
- [x] pages/trading/detail/index - 采销详情
- [x] pages/market/index - 价格行情
- [x] pages/market/history - 历史行情
- [x] pages/my-posts/index - 我的发布
- [x] pages/favorites/index - 我的收藏

### 功能模块
- [x] 用户登录/微信授权
- [x] 药材数据查询
- [x] 价格行情展示
- [x] GAP 基地信息
- [x] 知识库（政策/专家/舆情/动态）
- [x] 采销信息发布与展示
- [x] 照片上传（可选，5MB限制）
- [x] 定时任务（清理90天前数据）

---

## 配置检查

### 小程序配置
```json
{
  "appid": "wx5ce2828e2a25a41d",
  "miniprogramRoot": "./dist",
  "description": "智链本草 - 全国道地药材数据查询小程序"
}
```

### 网络配置
- 请求域名：由 Network 模块自动处理
- 文件上传：支持 multipart/form-data
- 图片访问：支持相对路径自动补全

### 环境变量
```
TARO_APP_WEAPP_APPID=wx5ce2828e2a25a41d
PROJECT_DOMAIN=(使用系统默认值)
```

---

## 数据库检查

### 已确认表结构
- [x] users - 用户表
- [x] herbs - 药材数据表
- [x] collections - GAP基地表
- [x] policies - 政策法规表
- [x] experts - 专家观点表
- [x] opinions - 行业舆情表
- [x] activities - 行业动态表
- [x] favorites - 收藏表
- [x] suggestions - 反馈建议表
- [x] trading_posts - 采销信息表（含 photos JSONB 字段）

---

## 定时任务

```typescript
// 每天凌晨2点执行
// 清理超过90天的采销信息
@Cron('0 2 * * *')
autoCleanupOldTradingPosts()
```

---

## 微信审核注意事项

### 必填信息
1. **小程序名称**: 药通宝（已认证）
2. **服务类目**: 医疗健康-药品信息服务
3. **主体信息**: 需准备营业执照等资质

### 功能声明
- 提供道地药材数据查询服务
- 展示价格行情与GAP基地信息
- 中药材采销信息撮合平台

### 用户隐私
- 收集用户信息：微信昵称、头像（用户授权后）
- 发布信息需绑定手机号
- 已配置隐私协议页面

---

## 上线步骤

1. **代码上传**
   ```bash
   # 构建产物已生成在 dist/ 目录
   # 使用微信开发者工具导入项目根目录
   ```

2. **开发者工具操作**
   - 打开微信开发者工具
   - 导入项目根目录（含 project.config.json）
   - 点击"上传"按钮
   - 填写版本号（如 1.0.0）
   - 填写项目备注

3. **微信公众平台**
   - 登录 mp.weixin.qq.com
   - 进入"版本管理"
   - 提交审核
   - 等待审核结果（通常1-3个工作日）

4. **审核通过后**
   - 确认发布

---

## 已知限制

1. **照片上传**
   - 单张限制 5MB
   - 最多 3 张
   - 可选字段，非必填

2. **数据清理**
   - 采销信息 90 天后自动清理
   - 用户发布的有效信息需及时跟进

3. **视频播放**
   - 依赖腾讯视频插件
   - 部分视频可能需要转码

---

## 紧急联系人

- 技术负责人: [待填写]
- 运营负责人: [待填写]
- 客服联系方式: [待填写]

---

## 构建产物位置

```
/workspace/projects/dist/
├── app.js              # 应用入口
├── app.json            # 页面配置
├── app.wxss            # 全局样式
├── pages/              # 页面目录（18个）
├── assets/tabbar/      # TabBar 图标（8个）
└── project.config.json # 项目配置
```

---

**状态**: 构建成功，准备上线
**建议**: 建议在提交审核前进行一轮完整的功能测试
