# MeshRank · 我怎么理解搜索与推荐

[阅读交互文章](https://chenyu-dev25.github.io/meshrank/) · [试试其他查询和用户](https://chenyu-dev25.github.io/meshrank/demo.html#amazon) · [实验方法与出处](https://chenyu-dev25.github.io/meshrank/notes.html)

同一位玩家面对两个入口。左边搜索「Switch 手柄」，右边打开推荐首页。滚动对照两条流程，试改精排名额和重排权重，看看哪件商品会换位置。最后把问题带到 3D 资产库。

## 实验范围

- 商品和评分序列来自 [Amazon Reviews 2023](https://amazon-reviews-2023.github.io/) 的 Video Games 类目。搜索词为演示构造。商品图为品类示意。
- 页面回放离线推理结果。`journey.js` 包含分阶段计数和名次，`replay.js` 保存不同场景与权重下的结果。推荐样例计算时关闭了当前 CPU 环境中会产生非有限值的注意力快速路径。
- 3D 示例选用 15 件公开的 [Meshy](https://www.meshy.ai/) 社区作品，配有原帖入口。浏览记录为示例，文件属性核验与项目推荐属于设计设想。原作品及预览的权利归各自权利人所有。本项目为独立实验。
- 本仓库只提供静态文章、前端代码和展示所需的结果。评测不能直接推断线上收益。

## 本地预览

在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，打开浏览器访问 `http://127.0.0.1:8000/`。无需安装前端依赖。
