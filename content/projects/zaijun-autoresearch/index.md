---
title: Zaijun Autoresearch 的设计与实测
date: 2026-12-03T00:00:00+08:00
summary: 介绍 Zaijun Autoresearch 的研究与实验流程，并结合 PMneuraloperator 油藏饱和度预测实测，比较接入 Skill 前后的作业接续、计算投入和模型精度。
tags:
  - AI for Science
  - 科学机器学习
  - 油藏模拟
tech_stack:
  - Agent Skills
  - Slurm
  - Git
status: 开源项目
image:
  preview_only: true
show_date: false
show_date_updated: false
reading_time: false
share: false
profile: false
---

{{< autoresearch-assets >}}

在油藏预测项目 PMneuraloperator 中，Zaijun Autoresearch 能在长作业结束后接着分析和做实验。项目记录也留下了用户改变路线、追问机制和纠正汇报的时刻。

[GitHub 仓库](https://github.com/yezaijun/ZaijunAutoresearch) · [下载 GitHub 最新版](https://github.com/yezaijun/ZaijunAutoresearch/releases/latest)

## Skill 的设计与工作方式 {#design}

用户设定研究问题、评价条件和预算。Agent 据此选择方法、运行实验并核对结果。遇到长作业，完成事件会把结果带回原会话，供下一轮使用。

### 研究循环与实验循环 {#loops}

研究循环决定检验什么，实验循环给出证据。两条循环在结果研判处交换信息，由此决定继续验证、改换路线或收尾。

<div class="autoresearch-visual not-prose">
  <figure class="loop-figure">
    <div class="loop-stage">
      <canvas id="loop-path" aria-hidden="true"></canvas>
      <div class="loop-step left upper">梳理问题、文献与候选</div>
      <div class="loop-name left">研究循环<span>什么值得检验？</span></div>
      <div class="loop-step left lower">修正解释、选择路线</div>
      <div class="loop-step right upper">设计对照、实现与执行</div>
      <div class="loop-name right">实验循环<span>证据支持什么？</span></div>
      <div class="loop-step right lower">核验结果、诊断异常</div>
      <div class="loop-center"><strong>结果研判</strong><span>继续、转向或停止</span></div>
    </div>
    <div class="loop-notes">
      <div><strong>沿实验循环深入</strong><p>训练不足或对照缺项时，保持问题和基线，补做有效的验证。</p></div>
      <div><strong>回到研究循环</strong><p>证据指向假设、输入或表示存在问题时，重开候选比较。</p></div>
      <div><strong>按目标收尾</strong><p>证据充分、预算耗尽或收到停止要求时，冻结结果，交代未决问题。</p></div>
    </div>
    <figcaption>交叉点同时看指标、机制证据、适用条件与下一项投入。<a class="ref" href="https://github.com/yezaijun/ZaijunAutoresearch/blob/v0.1.1/skills/zaijun-autoresearch/references/research-cycle.md">公开研究循环说明</a></figcaption>
  </figure>
</div>

### Skill 架构与实现状态 {#architecture}

Skill 把研究判断接到项目现有的训练和评价入口，并用记录与工作台连接原始证据、决策和研究产出。

<div class="autoresearch-visual not-prose">
  <figure>
    <div class="legend"><span>已有实现或指令</span><span class="planned">规划中的能力</span></div>
    <div class="architecture">
      <div class="arch-band">
        <div class="arch-label">用户 <span>给定任务边界</span></div>
        <div class="arch-nodes">
          <div class="node"><strong>研究问题与可接受改动</strong><span>目标、已知条件、需要检验的假设</span></div>
          <div class="node"><strong>评价规则</strong><span>基线、可用输入、数据划分、指标</span></div>
          <div class="node"><strong>授权与资源</strong><span>代码和算力权限、预算、停止条件</span></div>
        </div>
      </div>
      <div class="arch-link"><b aria-hidden="true">↓</b>明确研究任务</div>
      <div class="arch-band">
        <div class="arch-label">Skill <span>组织研究判断</span></div>
        <div class="arch-nodes">
          <div class="node core"><strong>任务确定与独立反思</strong><span>审查重要前提和完成条件</span></div>
          <div class="node core"><strong>研究循环</strong><span>文献与证据、假设、方法选择</span></div>
          <div class="node core"><strong>实验循环</strong><span>实验设计、执行、评价与诊断</span></div>
        </div>
      </div>
      <div class="arch-link"><b aria-hidden="true">↕</b>实验方案与评价证据</div>
      <div class="arch-band">
        <div class="arch-label">项目与执行 <span>连接实际资源</span></div>
        <div class="arch-nodes two">
          <div class="node"><strong>项目适配与 Slurm</strong><span>训练和评价入口、作业身份、完成回调</span></div>
          <div class="node"><strong>研究记录与条件化记忆</strong><span>方案、实验、决策、原始产物及适用条件</span></div>
        </div>
      </div>
      <div class="arch-link"><b aria-hidden="true">↓</b>从实验和记录生成可读交付</div>
      <div class="arch-band">
        <div class="arch-label">呈现 <span>供人核查和讨论</span></div>
        <div class="arch-nodes two">
          <div class="node"><strong>研究工作台</strong><span>探索方向、决策时间线和作业状态</span></div>
          <div class="node"><strong>实验简报与成果报告</strong><span>做法、对照、发现、适用条件与未决问题</span></div>
        </div>
      </div>
      <div class="arch-band arch-future">
        <div class="arch-label">规划 <span>对应上方模块</span></div>
        <div class="arch-nodes two">
          <div class="node future"><strong>科研推理方法</strong><span>研究循环 · 从物理约束、最小反例和结构类比得到可检验的候选</span></div>
          <div class="node future"><strong>研究品味评测</strong><span>研究循环 · 用真实任务截面评价路线选择、判别实验和可避免的人工纠偏</span></div>
          <div class="node future"><strong>正式结论核验</strong><span>结果分析 · 从关键主张回查原始值、对照条件与反例，验证复核的收益</span></div>
          <div class="node future"><strong>持久执行与恢复</strong><span>执行层 · 扩展掉线、重启和回执丢失后的状态核对与接续</span></div>
        </div>
      </div>
    </div>
    <figcaption>实线表示已有指令、记录或工具，验证深度因模块而异。虚线表示扩展设计。<a class="ref" href="https://github.com/yezaijun/ZaijunAutoresearch/blob/v0.1.1/skills/zaijun-autoresearch/SKILL.md">公开 Skill 入口</a></figcaption>
  </figure>
</div>

### 研究文件与实验代码 {#technical}

<div class="autoresearch-visual not-prose">
  <details class="chapter-details" id="workspace">
    <summary><code>.autoresearch/</code> 文件架构</summary>
    <p class="intro">每个研究项目在自己的根目录维护研究记录。接手时从 <code>index.md</code> 找到当前任务和实验，再沿链接核对原始产物。下列目录按实际需要建立。</p>
    <figure>
      <dl class="record-map">
        <div class="record-row"><dt><code>index.md</code> · <code>brief.md</code></dt><dd>根索引和任务定义。定位当前问题、任务边界、关键状态和已有材料。</dd></div>
        <div class="record-row"><dt><code>protocols/</code><span class="subpath"><code>index.md</code> · <code>方案_a1b2/protocol.md</code></span></dt><dd>记录实验方案、基线、输入条件、预算和评价规则。已经采用的比较口径可回查。</dd></div>
        <div class="record-row"><dt><code>experiments/</code><span class="subpath"><code>index.md</code> · <code>实验_c3d4/experiment.md</code></span></dt><dd>记录一次实验的方案引用、代码与数据身份、实际设置、运行状态和产物。需要时在同目录保存 <code>analysis.md</code>、运行回执和评价结果。</dd></div>
        <div class="record-row"><dt><code>state.json</code> · <code>decisions.jsonl</code></dt><dd>前者保存最近已观察的状态与待处理动作，后者记录继续、转向或结束的依据。恢复时依实际作业与产物核对。</dd></div>
        <div class="record-row"><dt><code>literature.md</code> · <code>literature/</code></dt><dd>文献索引和逐篇阅读笔记，保留原文、引用位置和适用条件。</dd></div>
        <div class="record-row"><dt><code>understanding.md</code> · <code>memory/</code> · <code>reports/</code></dt><dd>项目认识、带适用条件的经验及正式研究报告。大型数据、已有日志或权重可留在项目原位置，由记录链接。</dd></div>
      </dl>
      <figcaption>一个方案可以对应多个实验。不同种子或重跑各留自己的记录。<a class="ref" href="https://github.com/yezaijun/ZaijunAutoresearch/blob/v0.1.1/skills/zaijun-autoresearch/references/research-workspace.md">文件约定和索引规则</a></figcaption>
    </figure>
  </details>
  <details class="chapter-details" id="runtime">
    <summary>数值实验代码与版本管理</summary>
    <p>代码版本和实验身份分别管理。一个代码版本可以跑多组对照，各组独立保留配置、作业和产物。评价结果可以追溯到实际使用的代码、数据及选模规则。</p>
    <figure class="runtime">
      <div class="runtime-flow">
        <div class="node"><strong>项目开发仓库</strong><span>修改训练和评价入口，复用公共模块</span></div>
        <div class="node"><strong>Git 提交</strong><span>固定源码、相关依赖改动和共享默认配置</span></div>
        <div class="node"><strong>版本化代码目录</strong><span>通用 Slurm 工具按提交号创建或复用 detached worktree</span></div>
      </div>
      <div class="arch-link"><b aria-hidden="true">↓</b>共用一份代码，各自保存配置、日志和输出</div>
      <div class="runtime-fork">
        <div class="node"><strong>实验 A · 对照组</strong><span><code>run-config/</code> 配置副本、独立作业 ID、<code>outputs/</code></span></div>
        <div class="node"><strong>实验 B · 候选组</strong><span><code>run-config/</code> 配置副本、独立作业 ID、<code>outputs/</code></span></div>
      </div>
      <figcaption><code>submission.json</code> 把实际提交号、运行目录、配置副本和 Slurm 作业关联起来。<code>completion.json</code> 记录终态，评价产物和分析保留相应证据。</figcaption>
    </figure>
    <p class="runtime-aside">只改参数时复用代码版本，另存配置和输出。改源码时固定新版本。运行脚本从指定目录读代码和配置，把日志和权重写到各自的实验目录。数据版本、环境和输入权重由项目记录。</p>
    <p class="small">PMneuraloperator 早期服务器的旧版 Git 用独立的代码快照提交来实现同样的隔离，按版本复用 <code>.autoresearch/code-cache/</code>，并在临时夹具上验证过复用和拒绝脏缓存。<a class="ref" href="https://github.com/yezaijun/ZaijunAutoresearch/blob/v0.1.1/skills/zaijun-autoresearch/references/experiment-cycle.md">通用执行约定</a></p>
  </details>
</div>

## PMneuraloperator 饱和度预测实测 {#case}

PMneuraloperator 预测油藏里水的空间分布，每一步的预测都会成为下一步的输入。2026 年 11 月 22–23 日在 `bscc-n26` 开展的这轮研究中，用户给了 10 小时预算，要求两条轨迹各完整递推 65 步的合并相对 L₂ 误差低于 3%。

<div class="autoresearch-visual not-prose">
  <div class="metrics">
    <div class="metric"><strong>3 小时 22 分</strong><span>从启动到核验收尾的墙钟时间</span></div>
    <div class="metric"><strong>6 / 9</strong><span>由完成回调触发的回合发起的作业</span></div>
    <div class="metric"><strong>4.13% → 2.77%</strong><span>固定谱模型的 0% 与 8% 压力纠偏对照</span></div>
  </div>
  <div class="tracks" aria-label="用户与 Agent 的行动时间线">
    <div class="track head"><div class="time">北京时间</div><div class="human">用户</div><div class="agent">Agent 与实验结果</div></div>
    <div class="track"><div class="time">22 日 23:17</div><div class="human"><p>给定 10 小时预算和低于 3% 的目标，启动研究。</p></div><div class="agent"><strong>守恒模型首训</strong><p>全程零越界，完整 65 步误差仍达 30.12%。回调后继续检查预测状态反馈和网格间的水量分配。</p></div></div>
    <div class="track"><div class="time">22 日 23:59<br>至 23 日 00:48</div><div class="human"><p>允许按诊断结果调整架构。此回合发起两个新作业。</p></div><div class="agent"><strong>递推误差诊断</strong><p>固定旧谱模型，每步给真实起始饱和度时误差约 0.40%，反馈自己的预测时为 4.13%。随后检验独立压力估计能否减轻误差积累。</p></div></div>
    <div class="track"><div class="time">23 日 01:09<br>至 02:39</div><div class="human"></div><div class="agent"><strong>压力纠偏对照与冻结复核</strong><p>8% 压力纠偏达到 2.77%。固定两条分支的权重和混合比例，复核两条验证轨迹和四条复用历史轨迹，共 390 个全场步零越界，随后收尾。</p></div></div>
  </div>
  <div class="scope">
    <p>这轮对照给定真实区间两端压力、已知井控和真实逐井水量。9 个终态作业全部核对到回调发送、接收及回执。</p>
    <p class="small"><a class="ref" href="#audit-scope">作业与回调核验口径</a> · <a class="ref" href="https://github.com/yezaijun/ZaijunAutoresearch/blob/v0.1.1/README.md">公开实测摘要</a></p>
  </div>
</div>

## 直接使用 Agent 与使用 Skill 的对比 {#comparison}

接入前，用户和 Agent 已经建立了数据处理、模型、训练和评价基线。接入后，最直接的变化是作业结束能触发下一轮。在两个等长的历史窗口里，作业减少，GPU 投入增加。

<div class="autoresearch-visual not-prose">
  <div class="comparison-legend"><span>接入前 / 原模型</span><span class="with-skill">接入后 / 改进模型</span></div>
  <div class="comparison-panels">
    <figure class="comparison-panel">
      <h3>两个 24 天窗口的作业与算力</h3>
      <div class="comparison-metric">
        <strong>Slurm 作业数</strong>
        <div class="comparison-bar"><span>前</span><span class="bar-track" aria-hidden="true"><i class="bar-fill" style="--width:100%"></i></span><b>444</b></div>
        <div class="comparison-bar with-skill"><span>后</span><span class="bar-track" aria-hidden="true"><i class="bar-fill" style="--width:68.24%"></i></span><b>303</b></div>
      </div>
      <div class="comparison-metric">
        <strong>累计分配 GPU·小时</strong>
        <div class="comparison-bar"><span>前</span><span class="bar-track" aria-hidden="true"><i class="bar-fill" style="--width:86.88%"></i></span><b>410.03</b></div>
        <div class="comparison-bar with-skill"><span>后</span><span class="bar-track" aria-hidden="true"><i class="bar-fill" style="--width:100%"></i></span><b>471.95</b></div>
      </div>
      <div class="comparison-metric">
        <strong>单作业运行时长中位数</strong>
        <div class="comparison-bar"><span>前</span><span class="bar-track" aria-hidden="true"><i class="bar-fill" style="--width:36.52%"></i></span><b>2 分 52 秒</b></div>
        <div class="comparison-bar with-skill"><span>后</span><span class="bar-track" aria-hidden="true"><i class="bar-fill" style="--width:100%"></i></span><b>7 分 51 秒</b></div>
      </div>
      <figcaption>2026 年 10 月 13 日至 11 月 5 日与 11 月 7 日至 11 月 30 日。作业数减少 <strong>31.8%</strong>，GPU·小时增加 <strong>15.1%</strong>。按提交日期归属，运行时长只统计已启动且运行时间大于零的作业。后期仍包含用户主导的任务，两段任务构成不同。<a class="ref" href="#audit-scope">分期统计口径</a></figcaption>
    </figure>
    <figure class="comparison-panel">
      <h3>同一评价口径下的模型精度</h3>
      <div class="comparison-metric">
        <strong>验证集 65 步相对 L₂ 误差</strong>
        <div class="comparison-bar"><span>原</span><span class="bar-track" aria-hidden="true"><i class="bar-fill" style="--width:100%"></i></span><b>12.55%</b></div>
        <div class="comparison-bar with-skill"><span>新</span><span class="bar-track" aria-hidden="true"><i class="bar-fill" style="--width:78.81%"></i></span><b>9.89%</b></div>
      </div>
      <div class="comparison-metric">
        <strong>四条复用历史轨迹 65 步相对 L₂ 误差</strong>
        <div class="comparison-bar"><span>原</span><span class="bar-track" aria-hidden="true"><i class="bar-fill" style="--width:100%"></i></span><b>12.89%</b></div>
        <div class="comparison-bar with-skill"><span>新</span><span class="bar-track" aria-hidden="true"><i class="bar-fill" style="--width:75.92%"></i></span><b>9.78%</b></div>
      </div>
      <figcaption>给定真实压力、既有井控和真实初始饱和度。改进模型冻结早期编码器，重做深残差解码器并进行递推训练。验证误差下降 <strong>2.66 个百分点</strong>，四条历史轨迹下降 <strong>3.10 个百分点</strong>。该轮增量对照与评价用 <strong>0.93 GPU·小时</strong>，两段共约 <strong>13.67 GPU·小时</strong> 的预训练是继承的前置投入。误差差异对应模型和训练改动。</figcaption>
    </figure>
  </div>
  <p class="small comparison-note">每项条形从零起算，以该项较大值为满格。不同指标各用自己的尺度。</p>
</div>

### Token 用量 {#token-usage}

接续减少了用户重复发指令的时间。回调触发的分析和实验回合仍会产生 token 用量。接入前缺少逐请求日志，两种方式的实际消耗差值尚无法量化。

<div class="autoresearch-visual not-prose">
  <table class="comparison-table" role="table" aria-label="接入 Skill 前后的 Token 记录">
    <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">统计口径</th><th scope="col" role="columnheader">接入前</th><th scope="col" role="columnheader">接入后</th></tr></thead>
    <tbody role="rowgroup">
      <tr role="row"><th scope="row" role="rowheader">主会话索引累计值</th><td role="cell"><strong>5.76 亿</strong>，27 条主会话中 26 条有用量值。</td><td role="cell"><strong>55.85 亿</strong>，14 条主会话均有用量值，已剔除 12 月 1 日续载尾项。</td></tr>
      <tr role="row"><th scope="row" role="rowheader">可核验逐请求用量</th><td role="cell">原始逐请求日志无留存。</td><td role="cell"><strong>37.63 亿</strong>，来自 15,073 次请求。其中 37.54 亿输入 token（37.01 亿命中缓存），925.48 万输出 token。</td></tr>
    </tbody>
  </table>
  <p class="small comparison-note">主会话索引按前文两个等长窗口分组，累计值可能带入继承和续载的历史用量。逐请求统计包含 PMneuraloperator 可核验的主会话与子 Agent 回合，后期可见记录集中在 11 月 21–30 日。<a class="ref" href="#audit-scope">审计口径</a></p>
</div>

### 工作方式、交付与使用成本

<div class="autoresearch-visual not-prose">
  <table class="comparison-table" role="table" aria-label="直接使用 Agent 与接入 Skill 后的工作方式">
    <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">维度</th><th scope="col" role="columnheader">直接使用 Agent</th><th scope="col" role="columnheader">接入 Skill 后</th></tr></thead>
    <tbody role="rowgroup">
      <tr role="row"><th scope="row" role="rowheader">作业接续</th><td role="cell">早期两段代表会话分别有 28/28 和 62/62 个回合包含用户消息，样本中未识别到作业回调。</td><td role="cell">有 Skill 使用记录的 7 条会话中，100 个已知终态作业里有 <strong>66 个</strong>由上一作业的完成回调触发提交。一条长链的 <strong>15 个后续作业</strong>全部由回调发起。</td></tr>
      <tr role="row"><th scope="row" role="rowheader">失败与恢复</th><td role="cell">用户曾纠正续训总轮数并要求取消误排作业。另有作业已完成，提交文件仍显示运行中的记录。</td><td role="cell">上述 100 个终态中，<strong>97 个</strong>可核验到回调接收确认，其中 14 个是失败或取消的作业。另 3 个取消作业缺少发送登记。恢复仍要核对实际作业和产物。</td></tr>
      <tr role="row"><th scope="row" role="rowheader">研究判断</th><td role="cell">用户推动做充分训练、比较长期误差和分析负结果。早期模型第 155 轮的 65 步历史误差为 12.89%，续到第 200 轮后升至 21.20%。</td><td role="cell">沿完整递推指标安排诊断和成对训练，可以据结果继续或收尾。关键方向仍需用户介入，例如引入 MENO、找回充分训练的结果并追问哪个模块发挥作用。</td></tr>
      <tr role="row"><th scope="row" role="rowheader">交付与追溯</th><td role="cell">已有训练日志、评价脚本和报告，可回查模型与权重。比较口径和后续决定分散在项目文件与对话中。</td><td role="cell">方案、实验、作业和关键决策可以沿 <code>.autoresearch/</code> 索引查找。12 月 1 日审计仍发现 342 个有主文档的实验目录中有 98 个缺索引登记。</td></tr>
      <tr role="row"><th scope="row" role="rowheader">接入与时间成本</th><td role="cell">沿用项目已有入口。按逐次手动接续的用法，用户需要查看进展和重新发指令。</td><td role="cell">需适配训练入口与宿主回调，并维护研究记录。日常投入集中在定期审阅、调整方向和处理例外。人工用时与模型用量的差值仍待同任务实测。</td></tr>
    </tbody>
  </table>
  <div class="scope"><p><strong>目前证据最清楚的变化是长作业接续。</strong> 同任务、同模型和同预算下的提效幅度，仍需做直接使用 Agent 与使用 Skill 的配对实验。</p></div>
</div>

## 使用反馈与人工纠偏 {#taste}

### 研究品味

改动是否回答原问题？现有证据支持哪种解释？哪一项对照能帮助决定下一步？以下几次纠偏都改变了研究接下来的做法。

<div class="autoresearch-visual not-prose">
  <div class="taste-grid">
    <article class="taste">
      <h4>研究目标与指标投机</h4>
      <p>早期 Agent 把推理时将预测增量乘 0.9 当成主要成果，四条历史轨迹的误差从 12.89% 降到 11.64%。</p>
      <blockquote>增量乘0.9是投机取巧，并不是改进模型。</blockquote>
      <p class="rule">这种 trick 可以作为幅度偏差的诊断线索。为改善模型和训练方式，用户提出固定编码器、重做解码器，并在训练中纳入递推。</p>
    </article>
    <article class="taste">
      <h4>已有路线与新方法探索</h4>
      <p>沿原图网络深化，四条复用历史轨迹的完整递推误差降到约 8.24%。后续数项结构改动和追加训练的收益减弱。</p>
      <blockquote>打开思路，继续寻找其他可以获得较高精度的方法</blockquote>
      <p class="rule">此时可以比较输入信息、表示方式和误差反馈等不同解释。用户随后引入 MENO 论文，全局表示由此成为一条可检验的路线。</p>
    </article>
    <article class="taste">
      <h4>机制消融与架构迁移</h4>
      <blockquote>没有对问题本身有更多的理解。</blockquote>
      <p>用户提醒 Agent 找回门控 MENO 的充分训练结果，并要求检验各模块的作用。Agent 固定权重做了 13 组干预，发现模型明显依赖全局谱值通路。</p>
      <p class="rule">用户随后提出把该通路迁入图网络。两组各从头训练 200 轮，四条复用历史轨迹的相对 L₂ 从 12.31% 降到 6.87%。参数量也增加，容量的独立贡献仍缺匹配对照。</p>
    </article>
    <article class="taste">
      <h4>精度与训练成本</h4>
      <p>后来一组实验在同一起点、相同更新量下比较不同训练长度。四步组的 65 步误差只比两步组低约 <strong>0.00048 个百分点</strong>，纯训练时间却是 <strong>3.10 倍</strong>。</p>
      <p class="rule">本轮优先选两步组。长递推精度、训练成本、结构是否清楚和机制证据，共同影响下一项研究投入。</p>
    </article>
  </div>
  <aside class="reader">
    <div>
      <h3>结果汇报的可读性</h3>
      <p>Agent 汇报了「块内形状」和扰动的结果。用户回复「我没懂你的意思」。Agent 随后用一个两格例子解释形状误差。</p>
    </div>
    <div>
      <div class="cells" aria-label="真值为 0.8 和 0.2，预测为 0.2 和 0.8">
        真值 <div aria-hidden="true"><span class="wet">0.8</span><span>0.2</span></div>
        预测 <div aria-hidden="true"><span>0.2</span><span class="wet">0.8</span></div>
      </div>
      <p>同一个区域里，真值和预测的平均值都是 0.5，水却分到了另一侧。下一步会从这个偏移的前缘继续推。先用这个例子解释形状误差，再展示固定各区水量的对照。</p>
    </div>
  </aside>
</div>

### 下一步验证与数据来源 {#evidence}

选取基线复跑、失败恢复、方法选择和结果汇报四类 PMneuraloperator 任务。两组固定模型、项目快照、数据、工具权限、评价规则和预算，只改变是否使用 Skill。从验收交付出发，统计用户主动操作的时间与次数、端到端墙钟、GPU·小时和 token，并核对留出轨迹精度、关键结论及人工纠偏。方案待执行。

<div class="autoresearch-visual not-prose">
  <details id="audit-scope">
    <summary>实测数据与统计口径</summary>
    <p>3 小时 22 分案例来自 2026 年 11 月 22–23 日的饱和度研究。按 Slurm 作业号核对提交回执、完成记录和接收确认，再用触发回合和提交命令确认下一项作业的来源。时长从启动计至核验收尾，包含排队、运行和回调后的分析。</p>
    <p>接入前后数据来自 2026 年 12 月 1 日 PMneuraloperator 审计。按项目工作目录归属、提交日期分期，按 Slurm 作业号去重，排除 11 月 6 日过渡日。累计 GPU·小时按分配 GPU 数乘作业运行时长求和。模型精度来自同一评价口径下的解码器对照，成本包含本轮训练、对照及评价。</p>
    <p>Token 索引按主会话索引日期分组。逐请求统计使用留存的主会话和子 Agent 请求记录，输入 token 包含已缓存的输入。记录覆盖见对比表。</p>
  </details>
  <details>
    <summary>长作业链与跨会话统计</summary>
    <p>另一条持续研究链跨 18 小时 35 分，共 16 个作业，后续 15 个由前一作业的完成回调发起。2026 年 11 月 23 日的独立对话复核中找到 100 个已知终态，97 个有已发送且确认接收的回调。<a class="ref" href="https://github.com/yezaijun/ZaijunAutoresearch/blob/v0.1.1/README.md">公开实测摘要</a></p>
  </details>
  <details>
    <summary>研究品味与可读性的案例来源</summary>
    <p>反馈摘自 2026 年 11 月的 PMneuraloperator 对话回放，包含早期持续研究和后期饱和度预测。两步与四步的对照来自饱和度算子学习会话，两格说明来自双分支模型的机制分析会话。</p>
    <p>现有规则覆盖竞争解释、候选成熟度和实验简报。历史改写走查可检查首报是否覆盖已知追问，新会话中的效果仍待配对验证。<a class="ref" href="https://github.com/yezaijun/ZaijunAutoresearch/blob/v0.1.1/skills/zaijun-autoresearch/references/reporting.md">公开成果报告说明</a></p>
  </details>
</div>
