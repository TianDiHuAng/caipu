---
AIGC:
    Label: "1"
    ContentProducer: 001191440300708461136T1XGW3
    ProduceID: 85619cd5995234b3d1364a6e82d89574_3bf0c181ed4611f1aa8b525400dc9a98
    ReservedCode1: Vwbx1x9uHgW3+dCd6xdmp7+iypyKf/ASR8A/ZpFv75/+8QoudIIwjRWUV5CocrGoCK1emDLxUzvSRVEa3hk7ErdxlGbGvcCvkUww5Fp5fuTb60kTIRNhYUsxbuMzHYtyDaVdJITRbf+trs5j3kL0HiS66V+F3x2jkTcg42zO/WaqGRiK6/nzcfd/Apo=
    ContentPropagator: 001191440300708461136T1XGW3
    PropagateID: 85619cd5995234b3d1364a6e82d89574_3bf0c181ed4611f1aa8b525400dc9a98
    ReservedCode2: Vwbx1x9uHgW3+dCd6xdmp7+iypyKf/ASR8A/ZpFv75/+8QoudIIwjRWUV5CocrGoCK1emDLxUzvSRVEa3hk7ErdxlGbGvcCvkUww5Fp5fuTb60kTIRNhYUsxbuMzHYtyDaVdJITRbf+trs5j3kL0HiS66V+F3x2jkTcg42zO/WaqGRiK6/nzcfd/Apo=
---

# 终止条件自检（2026-12-01）

> 本文件为终止条件的逐项客观自检，所有结论均来自 2026-12-01 本轮实际执行的命令输出。
> 凡未实际执行或无法验证的项，明确标注「未验证」及原因，不做粉饰、不虚构结果。

## 一、本轮实际执行的命令与原始输出摘要

| 命令 | 输出摘要 |
| --- | --- |
| `node -v` | `v22.12.0` |
| `node scripts/gen-progress.mjs` | `progress.json 已生成：59 菜系 / 660 格 / 目标 3274 / 已完成 3274（100.0%）` |
| `node scripts/sync-tasks.mjs` | 首轮 `TASKS.md 已生成：工程 49/53，内容 3274/3274`；勾选 P6-01~P6-04 后重跑为 `工程 53/53，内容 3274/3274` |
| `node scripts/validate.mjs` | 解析 3021 个文件（成功 3021）；分类体系 59 菜系 / 26 品类；食材词典 498 项；`✅ 全部通过：3021 道菜谱，0 错误` |
| `npm test` | `tests 29 / pass 29 / fail 0 / cancelled 0 / skipped 0`，duration 9566 ms |
| `node temp_scan_dep.mjs`（套话扫描） | `{"totalFiles":3021,"dirsWithHit":0,"filesWithHit":0,"rows":[]}` |
| `npm run audit`（结果见 `tasks/AUDIT_REPORT.md`） | 生成于 2026-12-01T04:25:43.936Z，59 菜系、180 道、平均分 99.73、A 级 180、C/D 级 0 |
| `Get-ChildItem data/recipes -Recurse -Filter *.json` | 3021 个 JSON 文件 |
| `git log --oneline -3` | `7bde752 feat(recipes): batch-441 藏餐饮品三道与澳新沙拉三道，达成 3274 目标`（2026-11-30 09:50:34 +0800） |
| `docker info --format "{{.ServerVersion}} \| {{.OSType}}"` | `29.9.2 \| linux` |
| `docker compose config -q` | 退出码 0 |
| `docker pull node:20-bookworm-slim` | 拉取成功（`Status: Downloaded newer image`） |
| `docker compose build` | `#20 naming to docker.io/library/caipu:local done` → `Image caipu:local Built` |
| `docker compose up -d` | 容器 `caipu` → `Up (healthy)`，端口 3000、4000 已映射 |
| `docker compose logs` | `建表完成` → `基础数据导入完成：{"cuisines":59,"categories":26,"ingredients":498}` → `导入完成：{"files":3021,"imported":3021,"skipped":0,"recipes":3021,"ingredients":29235,"steps":20479}` → `服务已就绪，启动耗时 42ms` |
| `docker exec caipu node /app/httpcheck.mjs`（容器内实测 9 个端点） | 见下方「六、网站能力实测」 |
| `docker exec caipu node /app/httpcheck2.mjs` | `home?lang=en -> 200 [含英文导航]`；`recipe zh -> 200 [含份量换算控件] [人份标注]` |

## 二、终止条件逐项结果

| # | 终止条件 | 结果 | 证据与说明 |
| --- | --- | --- | --- |
| 1 | `tasks/TASKS.md` 无未勾选 `- [ ]` | ❌ 未满足 | 本轮已勾选 P6-01~P6-04（工程任务 53/53），同步后 `unchecked=297`、`checked=416`；剩余 297 项全部是「菜系 × 品类」格子未达单格目标（`- [ ] P4-<cuisine>/<category> ... 已完成 x/目标 y`）。全文 `[BLOCKED]` 标记仅 1 处，且为 P6-01 标题文字本身，无实际阻塞项 |
| 2 | 每个格子完成数 ≥ 目标，且总数 ≥ 3000 | ⚠️ 部分满足 | 总数满足：`data/recipes` 唯一菜谱 3021 道（≥3000），`validate` 同为 3021。单格条件不满足：660 格中 exact 95、over-target 268、under-target 297；格子口径 sum(actual)=3274=sum(target)，但其中 508 道为跨格重复计数（多品类菜谱同时计入多个格子），deficit 508 / surplus 508 相抵。菜系级另有 33/59 个菜系 actual<target（如 jiangsu 106/107、shanghai 32/38、italian 99/107、american 100/107） |
| 3 | 全库 `validate` 通过 | ✅ 满足 | `node scripts/validate.mjs` → `✅ 全部通过：3021 道菜谱，0 错误` |
| 4 | 全部自动化测试通过 | ✅ 满足 | `npm test` → tests 29 / pass 29 / fail 0 |
| 5 | `docker compose up` 可启动且页面 / 接口可访问 | ✅ 满足（本轮实机验证） | daemon 可用（`29.9.2 \| linux`）、`config -q` 退出码 0、镜像构建成功、容器 `Up (healthy)`、容器内 9 个端点全部 200。详见「五、Docker 实测」 |
| 6 | 每个菜系完成过 ≥5% 随机抽检 | ✅ 满足 | `tasks/AUDIT_REPORT.md`：59/59 菜系全覆盖、抽样 180 道（180/3021 = 5.96%），每个菜系均 ≥5%；评级 A 级 180 道、C/D 级 0、平均分 99.73、最低 94 |
| 7 | sitemap / 结构化数据 / 多语言字段 / 打印视图 / 份量换算 | ✅ 满足 | 容器内实测 200；`/sitemap.xml` 549827 字节、`/robots.txt` 122 字节；菜谱页含 `schema.org` Recipe JSON-LD；`?lang=en` 英文导航生效；`/recipes/baiqie-ji/print` 200；菜谱页含份量换算控件与人份标注 |

**综合结论：7 项终止条件中 5 项满足，1 项部分满足（第 2 项），1 项未满足（第 1 项）。**
未满足的根因唯一且可量化：**297 个「菜系 × 品类」格子未达到单格目标数**（缺 508 道格子口径计数）。菜谱总量（3021 道唯一菜谱）已超过 3000 门槛，工程侧（校验、测试、容器化、站点能力、抽检）全部达标。

## 三、数量口径说明（避免误读）

- `progress.json` 的 `totals`：`{"cuisines":59,"cells":660,"target":3274,"actual":3274,"coverage":1}`，该 3274 为**格子口径**（`gen-progress.mjs` 依据 `cuisine.style` + `category[]` 生成 `cuisine|category -> ids`，一道多品类菜谱会同时计入多个格子）。
- 去重后的**唯一菜谱数**为 3021，与 `data/recipes` 下 JSON 文件数、`validate` 校验数、容器内导入数、`/api/v1/recipes` 返回的 `total` 四处一致。
- 目标数由 tier 推导：A 级核心品类 15 道/格、扩展 8 道/格（4 个）；B 级 6/4（2 个）；C 级仅核心品类 5 道/格；tier 分布 A=17 / B=30 / C=12。

## 四、5% 抽检明细（来源：`tasks/AUDIT_REPORT.md`）

- 抽样规则：随机种子 20260101，报告生成时间 2026-12-01T04:25:43.936Z。
- 覆盖：59 个菜系全部有样本，单菜系样本 1~7 道，每菜系抽样比例均 ≥5%。
- 评级：A 级 180 道（100%），B/C/D 级 0 道，平均分 99.73。
- 扣分项：8 道为 94 分，扣分点均为「安全性 14/20」——chaoshan-yusheng、filipino-ginataang-gulay、fujian-hongshao-doufu、greek-souvlaki、mexican-flautas、fanqie-daxia（shandong）、thai-gaeng-som-goong、zhejiang-shaoxing-zui-xia。该 8 道仍为 A 级、未触发重写阈值，属「安全性提示可加强」级别，已记录待后续内容迭代时补充安全提示细节。

## 五、Docker 实测（本轮首次完成真实启动验证）

1. 环境探测：`docker info` → `29.9.2 | linux`，守护进程可用（不同于旧记录中「仅有 CLI、npipe 连接失败」的状态）。
2. 配置校验：`docker compose config -q` → 退出码 0。
3. 首次构建失败及原因：`docker compose up -d --build` 时构建在 `FROM node:20-bookworm-slim AS runner` 处失败，报 `failed to fetch anonymous token: ... dial tcp ...: connectex`（Docker Hub 鉴权请求网络失败），本地无该基础镜像缓存（仅有 `node:20-alpine`）。已如实记录为首轮环境性失败，非代码缺陷。
4. 复测通过：`docker pull node:20-bookworm-slim` 成功拉取后，`docker compose build` 完成（`Image caipu:local Built`），`docker compose up -d` 启动成功。
5. 运行态：`docker compose ps` → `Up (healthy)`；日志显示建表、基础数据 59/26/498、导入 3021/3021（0 skipped、29235 条配料、20479 步骤）、服务就绪耗时 42ms。
6. 宿主机端口说明：`127.0.0.1:3000` 在本机被 VS Code（PID 18772）占用，宿主机直连该端口会落到 VS Code 而非容器，故站点侧验证以**容器内请求**完成；宿主侧 `http://127.0.0.1:4000/api/v1/meta` 与 `/api/v1/recipes?limit=1` 实测 200。
7. 验证完成后已 `docker compose stop`，`docker ps -a` 显示 `caipu Exited (0)`，避免长期占用端口与资源。

## 六、网站能力实测（容器内，全部实际请求）

| 端点 | 状态 | 响应体 |
| --- | --- | --- |
| `/api/v1/meta` | 200 | 12989 字节 |
| `/api/v1/recipes?limit=1` | 200 | 7057 字节（`total: 3021`） |
| `/` | 200 | 61656 字节 |
| `/cuisines` | 200 | 50091 字节 |
| `/categories` | 200 | 27564 字节 |
| `/recipes/baiqie-ji` | 200 | 42916 字节，含 `schema.org` Recipe JSON-LD |
| `/recipes/baiqie-ji/print` | 200 | 17493 字节 |
| `/sitemap.xml` | 200 | 549827 字节 |
| `/robots.txt` | 200 | 122 字节 |
| `/?lang=en` | 200 | 含英文导航（多语言生效） |
| `/recipes/baiqie-ji`（份量） | 200 | 含份量换算控件与人份标注 |

## 七、遗留风险与后续建议

1. **格子目标缺口**：297 个格子未达单格目标，缺口 508 道（格子口径）。这是唯一未达成的终止条件，需按 `tasks/TASKS.md` 中对应 `P4-<cuisine>/<category>` 条目继续补菜。
2. **工作区存在大量未提交改动**：`git status --porcelain` 共 2109 条，其中 `data/recipes` 下 1975 个 JSON 改动（阶段 6 套话精修批次结果）、另有 `apps/api/src/query.ts`、`scripts/audit.mjs`、`scripts/lib/rules.mjs`、`tasks/*` 的改动及临时脚本。建议在确认验收后分批提交，避免与后续批次混淆。
3. **Node 版本约束**：脚手架命令需 Node v22.12.0（`better-sqlite3` 原生绑定），Node v24 会因 ABI 不匹配报 `ERR_DLOPEN_FAILED`；Docker 镜像内使用 node:20，不受本机版本影响。
4. **8 道 94 分菜谱**：安全提示偏简，非阻断项，可随内容迭代补充。
*（内容由AI生成，仅供参考）*
