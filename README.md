# 我的博客

Fork 自 [hyoban/hyoban.cc](https://github.com/hyoban/hyoban.cc)，按作者 `FORKING.md` 的方式配置。

- 站点：https://blog.konosuba.me
- API：https://my-blog-api.eslovelqy.workers.dev
- 仓库：https://github.com/RainYaya/hyoban.cc

## 相对原版改了什么

只有四处，都是为了能跑起来：

| 文件                                          | 改动                                   | 原因                                         |
| --------------------------------------------- | -------------------------------------- | -------------------------------------------- |
| `site.config.json`                            | 换成我的站点信息、域名、R2 与 API 地址 | 必须                                         |
| `data/zeekr/`                                 | 删除                                   | 没有车，作者说删掉即可                       |
| `apps/web/src/content/posts/`                 | 清空，留一篇 hello                     | 示例文章引用了作者的旅程数据，会构建失败     |
| `apps/web/src/data/store.ts`                  | `routes.json` 缺失时返回空集           | 新站还没有路线数据                           |
| `apps/web/src/search-index.ts`                | 热词不再写死                           | 作者的热词（自驾、露营）搜不到东西会构建失败 |
| `apps/web/src/components/MomentGallery.astro` | 单张竖图保持比例                       | 原版会把竖图拉伸成横框                       |

其余全部是原版代码。

## 日常

**记东西**：手机上用 App（Here）记，发布后网站会重建。

**写文章**：

```sh
# 新建 apps/web/src/content/posts/xxx.md
git add -A && git commit -m "新文章" && git push
```

**手动部署**：

```sh
pnpm build && cd apps/web && npx wrangler deploy
```

## 需要的资源

| 资源         | 值                                           |
| ------------ | -------------------------------------------- |
| D1 数据库    | `my-blog`                                    |
| R2 桶        | `blog-images`                                |
| 图片域名     | `image.konosuba.me`（需要开 Image Resizing） |
| Mapbox token | `.env` 里的 `VITE_MAPBOX_TOKEN`              |

`.env` 不进 git，里面有 `MOMENTS_API_TOKEN`、`MOMENTS_API_URL`、`VITE_MAPBOX_TOKEN`。
