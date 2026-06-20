# socialMiGame

哈气咪 · 会客游戏化前端工程（React Native + Expo，电脑/手机通调）。
产品与开发文档见 `BasePm2025/D+2026+haqimi/3+Product/gameCat/`（PRD v1.1 + 开发计划 + 3D 调研）。

> 当前阶段：**前端 only**。体感/语音/表情用键鼠·屏上控件·麦克风**模拟**，真实 CV/硬件/JoyInside 留抽象接口（见开发计划 §8）。重点：**电脑(Web)演示各功能**。

## 运行（macOS / VS Code）

```bash
cd socialMiGame
npm run web      # 浏览器打开（电脑演示主力）
npm start        # 终端按 w=Web / i=iOS / a=Android，或手机扫码 Expo Go
```

## 美术方向
- **UI 外壳 = 像素风**（HUD / 菜单 / 招财猫脸 / 画框 / 计分）。
- **游戏内容 = three.js 低 poly 3D**（经 `@react-three/fiber`，web 主力）；低收益游戏保持 2D 像素。
- 3D 素材：Kenney / Quaternius（CC0），登记于 `assets/CREDITS.md`。

## 架构（四层解耦，见开发计划 §3）
- `src/input/` 输入抽象层 —— 键鼠 / DevPanel / 麦克风 / (未来)摄像头 → 标准 `InputEvent`
- `src/output/` 输出抽象层 —— 香氛/泡泡/舵机/声 命令 → UI 动画（未来→CatClaw 硬件桥）
- `src/render3d/` 3D 渲染层 —— `GameStage3D`（web=r3f / native=占位 / 2D 降级）
- `src/games/` 游戏逻辑（纯逻辑，不 import three，可测试）+ `engine/`（RAF 循环/计分/rng）
- `src/screens/` 像素 UI 界面；`src/components/` 像素原语/猫脸/HUD/反馈/菜单；`src/state/` zustand

## 已实现（M0–M3 全部可演示）
**外壳**：首页（趣味值/邀玩门控/B-C 模式）、游戏厅、调试面板、排行榜、设置。
**7 个游戏**（全部可玩，3D 用 three.js / 2D 用像素）：
- **G1 接财猫**（3D）体感位置接福袋金元宝、躲乌云 · `←→`/滑块
- **G2 吹吹乐**（3D）吹气放飞透明泡泡撞目标 · 真实麦克风/按住🎤
- **G3 猜拳招财**（2D）手势猜拳，先锁定后揭示，连胜奖励 · `J/K/L`
- **G4 招财舞**（3D）低 poly 猫随节拍，挥臂踩点 · `Q/E/W`
- **G5 大声招财**（3D）喊爆金气球，金币雨 · 麦克风/按住🎤
- **G6 做个鬼脸**（2D）表情模仿招财猫 · 表情按钮
- **G7 像素餐厅**（3D）移托盘到同色站台出餐、喷对应菜系香 · `←→`/滑块
**2 个会客模式**：
- **桌游搭子**：教规则(打字)→会客咪记规则卡 / 当计分计时官 / 当社交推理主持(发身份保密)
- **无接触点单**：菜品卡点单、选菜喷香、订单合计、付款码(mock)
**四套抽象层** input/output/render3d/engine + 香氛·泡泡·奖励·猫表情反馈。

## 操作（演示）
- 每个游戏页底部都有「模拟输入 DevPanel」滑块/按钮，无摄像头也能玩。
- 位置类：`← →` 或拖滑块。猜拳：`J/K/L`。招财舞：`Q/E/W`。语音类：按住🎤 或允许麦克风。

## 路线（剩余 · 开发计划 §6 M4）
正式像素美术与音效 / 真实体感(地瓜板 BoardPerceptionSource 经 WS 推感知，见计划 §8.1) / 原生 3D(webgpu) / CatClaw·JoyInside 真链路对接 / 品牌·节日皮肤 / i18n。
