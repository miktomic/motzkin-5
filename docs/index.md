# Motzkin 5 building model -- documentation

How the interactive model of the planned building at Motzkin 5 works, and how to change it.

This directory is a wiki maintained by an LLM: linked markdown pages, nothing outside the
repository. The rules are in [`CLAUDE.md`](CLAUDE.md).

## Start here

1. [[page-overview]]
2. [[change-and-release]]

---

## concepts

No pages yet.

## architecture

- [[page-overview]] -- the two pages, their files, links, areas and sockets

## subsystems

No pages yet.

## decisions

No pages yet.

## reference

No pages yet.

## operations

- [[change-and-release]] -- run, release, version numbers, three languages, printing

## history

No pages yet.

---

## Using this wiki

```
/docs-sync     right after a deploy or release -- reads only what changed since verified_at
/docs-lint     integrity check (orphans, broken links, broken sources, stale, unverified)
/docs-query    ask the docs. If it is not there, the answer says so
/docs-status   commits not yet reflected, stale pages, recent work
```

Every page carries `verified_at`, the commit it was checked against. Change code, run
`/docs-sync`.
