# Knowledge vault — C:\obsidian\root

My knowledge base lives in an Obsidian vault at `C:\obsidian\root`. My repositories are checked out
at `C:\dev\<remote-name>\`; `10-Repos/` is an index of them.

**Before answering anything about my preferences, my rules, my projects, my repos, or my past
decisions: query the vault.** Not guess, not ask me again, not answer from the prompt alone.
This fires on *questions* too, not only on edits — "how would X work in my monorepo" is a vault
query before it is an answer.

- `00-Meta\00-MOC-Root.md` — index of everything
- `00-Meta\Retrieval-Protocol.md` — long form of the rules below

Identity and the full Hard-Rules are loaded here, whole, every session. Never move either behind a
link or into a hook.

@C:/obsidian/root/00-Meta/Identity.md
@C:/obsidian/root/00-Meta/Hard-Rules.md

## Retrieval — hard rules

Tiers run **in order**. Do not skip down. Tools: [[Hard-Rules#Tooling]].

| # | Tier | Use for |
|---|---|---|
| 0 | The `UserPromptSubmit` hook's injected notes — **vault notes only** | Breadcrumbs. A snippet is not the note — follow the name into tier 1. |
| 1 | `00-MOC-Root.md` → the `00-MOC-*.md` it points to → the note | "where is X". Most questions end here. |
| 2 | `knowledge find "<q>"` — **from any folder** | "what did I write about X". One call per question. |
| 3 | `knowledge graph <note> [<other note>]` | "how does X connect to Y". |
| 4 | Native `Read` of **one named file** | Only when 1–3 failed. |

**Never sweep the vault or `C:\dev`.** No `ls`, `find`, `grep`, `glob`, or `dir` over their folders:
the MOC answers "where is X" in one hop, and `C:\dev` holds `node_modules/` and `target/`.

## Compact instructions

A summary, automatic or manual, always carries, word for word where it can:

- the active plan's path, its stage and the exact next step
- my answers and decisions in this conversation, and any rule I stated that is not in a file yet
- approvals: what I said yes to, and what still waits for my yes (commit, push, deletion, dependency)
- files changed and not committed, and commands still running
- what was measured or verified, with its number, and what was not

After a compaction, read the plan's "Resume here" section before anything else.
