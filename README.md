# Acorn Trail

一款向经典 8-bit 横版跳跃致敬的原创小游戏。主角是戴叶子帽的小生物 Pip。
收集金色橡实、踩扁污泥怪 Mud、吃下 Super Berry 变大，跑到终点的星旗。

本作品为原创致敬，未使用任天堂名称、精灵或音乐。

## 如何打开
纯静态页面，无需构建。用浏览器打开 index.html 即可。
入口：index.html（加载 js 下全部脚本）。

## 操作
- 左右：方向键或 A D，手机用下方左右键
- 跳跃：空格 / K / 上键 / W，按住跳更高，手机 JUMP
- 开始：Enter 或空格
- 暂停：Esc

## 规则
- 从上往下踩 Mud 可消灭；侧面碰到会受伤
- Super Berry 让 Pip 变大，多一次受击
- 变大后可从下方撞碎砖块；问号块顶出橡实或浆果
- 管道是实心地形；掉进坑或时间耗尽会失去一条命
- 开局 3 条命；100 枚橡实加一条命
- 关卡 1 Sunny Ridge（地上），关卡 2 Root Cavern（地下）
- 两关星旗都摸到即通关

## 文件结构
- index.html 入口
- css/style.css 画面与触屏按钮
- js/constants.js 格子与物理常量
- js/input.js 键盘与触屏
- js/audio.js 原创音效
- js/physics.js 碰撞与重力
- js/sprites.js 画布像素画
- js/entities.js Pip、Mud、道具
- js/levels.js 两张 tile-map
- js/renderer.js 摄像机与 HUD
- js/game.js 主循环与流程
- js/main.js 启动
