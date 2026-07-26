# Deep Learning Dashboard

> ⚠️ **已下线 / ARCHIVED（2026-07-25）** — 本站的实验报告已**整体迁入「轻项目」站**，
> 作为「深度学习」大类下各实验的页面呈现（曲线用 plotly、内容与数据一致）。
> 本仓不再更新，作为历史快照归档保留。详见 [`已下线说明.md`](./已下线说明.md)。

**A structured training record for deep-learning experiments — every network, dataset split,
loss term, hyperparameter and curve, laid out in full.**

![License](https://img.shields.io/badge/License-MIT-green)
![Status](https://img.shields.io/badge/Status-WIP-orange)

This is a **records-and-showcase** site, not a tutorial. Each experiment page documents *exactly*
how a model was trained — down to the activation function — and plots its curves. It is the
sibling of [`robot-learning-dashboard`](https://github.com/jeffliulab/robot-learning-dashboard)
(robot learning) and [`traditional-ai-dashboard`](https://github.com/jeffliulab/traditional-ai-dashboard)
(symbolic AI, search & planning, classical ML).

## The inclusion rule

**Anything whose core is a neural network — including large language models — belongs here.**
Symbolic AI, search and planning, classical computer vision, and hand-crafted features fed to
tree/linear models go to `traditional-ai-dashboard` instead.

Note this differs from the robot dashboard's "anything with a training curve" rule: a few
experiments here (adversarial prompt injection, LLM-orchestrated agents) have **no training
curve at all**. Their reports replace the *Results* section with an *Evaluation* section and say
so explicitly under *Limitations*.

## How it is organized

Two axes, kept separate:

- **Navigation (what) — Domain → Group → Experiment.** Top level is the *domain*
  (Optimization, Forecasting, AI Safety, Reinforcement Learning, Agent).
- **Attribute (how) — technical route.** Each experiment carries a *route* tag:
  supervised / optimization-study / time-series / meta-learning / adversarial / RL / agent.

## What's inside

| Path | What |
|---|---|
| `index.html` | The whole app shell — a zero-build static SPA |
| `assets/` | `app.css` / `app.js` (site), `charts.js` (plotly), `net-diagram.js` (architecture SVG), vendored plotly, extracted figures under `media/` |
| `content/views.js` | **All report content**, as `window.DL_CONTENT["<domain>/<exp>"] = \`…html…\`` |
| `data/manifest.js` | The domain → group → experiment tree (single source of truth) |
| `data/<domain>/*.js` | Per-experiment curve data (`DL_RUNS` / `DL_COMPARE`) |
| `scripts/` | Offline tooling — see below |
| `sources/<exp>/` | **The original reports, archived byte-for-byte** (PDF / LaTeX) |
| `reruns/<exp>/` | Re-training scripts + fresh per-epoch logs, for experiments whose original data was lost |
| `docs/` | Scientific review notes, and the list of still-missing source material |
| `实验报告模板.md` | The report skeleton every page follows |

## Offline-first

Open `index.html` directly in a browser (`file://`) — it works with no network. All third-party
code (plotly) is vendored locally; there are no CDN links. Curve data is emitted as `.js` files
that assign to a global (not `.json` fetched at runtime) precisely so local file access is not
blocked by the browser.

## Scripts

| Script | What it does |
|---|---|
| `scripts/export_run.py <run_dir> <domain>/<exp>` | per-epoch `training_log.csv` → `data/<domain>/<exp>.js` |
| `scripts/export_compare.py <domain>/<id> --run L:G:DIR …` | several runs → one overlay chart (`DL_COMPARE`) |
| `scripts/export_npz.py <npz> <domain>/<exp>` | DQN `training_history_*.npz` → curves, **block-mean downsampled** |
| `scripts/extract_figs.py <pdf> <out> <prefix>` | pull the embedded figures out of an original report PDF, measured to the pixel |
| `scripts/check_report.js` | the gate: heading numbering, cross-references, figure/table reference coverage |

Run `node scripts/check_report.js` after every edit to `content/views.js`, and read the
cross-reference list it prints — a stale-but-valid number is something only a human catches.

## Ground rules

- **Nothing is fabricated.** Numbers come from real configs and real runs; a value we cannot
  recover is written as 未记录 ("not recorded"), never as a plausible guess.
- **Nothing is removed.** Every figure, table and number from the original reports survives here;
  the originals themselves are archived under `sources/`. Re-plotted curves are an *addition*
  next to the original image, never a replacement.
- **Re-runs are disclosed.** Where the original per-epoch data was lost and we re-trained,
  the page says so and shows both numbers side by side.
- **Literature wins.** Where an original report's conclusion contradicts established results,
  the experiment is re-checked and the page carries an explicit *Errata* section with citations.

## License

[MIT](LICENSE) © 2026 Jeff Liu
