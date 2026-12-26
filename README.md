# 云间斗地主

用 Cocos2d-JS 3.17（HTML5）实现的单机三人斗地主，玩家与两名本地 AI 对局。项目使用 Cocos 的场景、图层、精灵、动作、触摸分发和调度器。引擎已打包，无需安装 Cocos Creator、Node 或其他依赖即可游玩。这是 Cocos2d-JS 网页源码工程，不是 Creator 编辑器的 `.scene` 工程。

![云间斗地主实机截图](preview.png)

## 运行

- Windows：解压整个文件夹后双击 `开始游戏.cmd`，或用 Chrome / Edge 打开 `index.html`。请保留相邻的 `assets`、`src`、`vendor` 目录。
- 手机：将目录作为静态网站提供，在手机浏览器中打开，横向操作。也可以在项目目录执行 `python -m http.server 8080`，从同一局域网访问电脑的 8080 端口。
- 所有图片、字体、背景音乐和语音均存放在本地。累计积分、静音偏好保存在当前浏览器，刷新后会重新发牌。

## Cloudflare Workers 静态部署

在 Cloudflare 的 Workers 和 Pages 中打开对应的 Worker，进入「设置 → 构建」，连接本仓库，生产分支选择 `main`。

- 根目录：`/`（仓库根目录）
- 构建命令：留空
- 部署命令：`npx wrangler deploy`

保存后，在「部署」中对最新提交发起构建。`index.html` 是访问首页时返回的文件，不要把它填成部署命令。`wrangler.jsonc` 和 `.assetsignore` 限定只发布 `index.html`、`assets/`、`src/` 和 `vendor/`。

## 玩法

开局每人 17 张，剩下 3 张为底牌。首次叫分可选 1 至 3 分或不叫。有人叫分后，可加分抢地主或选择不抢。叫到 3 分直接成为地主。三家都不叫时重发。地主拿底牌并先出；先打光手牌的一方获胜。

- 点击单张牌抬起或放下；从未选的牌滑过多张可连选，从已选的牌开始滑动可取消选中。点击桌面空白处可取消选择。
- **提示**只帮你选牌，重复点击切换合法方案，点**出牌**确认。跟牌时可以选择**不出**。两家都不出，上一位出牌者重新领出。
- **记牌器**显示除本人手牌和已出牌之外的各点数张数。**托管**交给 AI 叫分和出牌，可随时取消，本局结算后自动关闭。
- 右上角从左到右是玩法说明、静音、重新发牌。查看说明、确认重发时 AI 暂停；中途重发不计分。

首次点按牌桌后开始循环播放背景音乐。三位玩家分别用不同的中文声音叫分、抢地主、报牌和过牌。单张、对子和三张报具体点数，组合牌报牌型。报牌时音乐自动降低，喇叭按钮可同时开关音乐、语音和操作音效。

单张、对子、三张、三带一、三带一对、顺子、连对、飞机及带单或带对、四带二、四带两对、炸弹和王炸均可使用。顺子至少 5 张，连对至少 3 对，飞机至少 2 组，连续牌型不含 2 和大小王。四带二的两张单牌可以是一对。

底分为最高叫分。炸弹、王炸、春天（地主获胜且两名农民均未出过牌）、反春天（农民获胜且地主只出过一手）各翻一倍。每位农民的输赢为底分 × 倍数，地主的输赢为该数的两倍。积分仅用于本地记分。

## 源码与验证

- `src/rules.js`：洗牌、叫分、牌型判断、提示、AI 策略和结算。
- `src/art.js`：牌面、头像框、牌桌和按钮纹理。
- `src/game.js`：Cocos 场景、交互、动画和报牌时机。
- `src/audio.js`：背景音乐、语音队列和操作音效。
- `tests/rules.test.js`：安装 Node.js 18 或更新版本后执行 `node --test tests/rules.test.js`。测试包含牌型边界、叫分和轮次、春天、反春天，以及 200 组固定种子的模拟。

## 素材与许可

- `assets/Audio/clouds.mp3`：本项目原创循环配乐《云间小调》，由拨弦、笛声和打击乐合成。
- `assets/Audio/calls.js`：用 [Kokoro v1.1 中文模型](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) 和 [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) 离线合成的三套普通话报牌录音。游戏只读取本地音频，无需安装语音模型。
- [Cocos2d-HTML5](https://github.com/cocos2d/cocos2d-html5/tree/develop) · MIT。`vendor/cocos2d-js-3.17.js` 按官方 `moduleConfig.json` 顺序合并 `CCBoot.js`、`core`、`actions`；各模块的作者及许可头保留在文件内。
- [Kenney · Casino Audio 1.1](https://kenney.nl/assets/casino-audio) · CC0。`assets/Audio/` 中的发牌、滑牌、落牌和筹码音效，原始许可见 `assets/License.txt`。
- [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) · SIL Open Font License 1.1。标题字使用本地 WOFF2 字形子集，许可见 `assets/OFL.txt`。
- [Unsplash 山景原图](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=85) · [Unsplash License](https://unsplash.com/license)。取局部明暗纹理，合成到 `assets/valley.webp` 的山脊；山形、云雾、松树、楼阁和花枝为另行绘制。
- 三只猫咪头像为项目原创 SVG，扑克牌、花纹和界面图标由项目代码绘制。
