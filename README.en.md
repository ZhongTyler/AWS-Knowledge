# Knowledge

Original work by ZhongTyler is licensed under [MIT + NO CLAUDE (MITNC-1.0)](LICENSE). Section 2 excludes Anthropic and other defined parties. Independent users may choose their tools for their own non-Anthropic purposes. Third-party material and earlier versions retain their respective terms.

[2.2.0 · Release and recovery](docs/releases/2.2.0.md)

<!-- release:2.2.0 -->
Fixes three Wiki guide links to the current link-standard headings. Link policy and Query/Ingest behavior remain unchanged; a native navigation regression rejects broken incoming anchors.

[简体中文](README.md)

Query source-grounded material and maintain an owned knowledge library.

Version 2.1.0 unifies new Ingest requests into an automatic workflow with recovery checkpoints and exact-version final confirmation. Query supports Wiki, Domain, approved DomainGroup and Wiki Group navigation, related-page follow and Raw/Clippings provenance. Optional configured BM25/hybrid supplements original Query; direct answer delivery is the default and independent enhanced review is opt-in. Meaningful feedback goes to its real owner under the original consent. AWS, meta, Tools and Research remain optional. See the [current workflow](docs/current-workflow.md), [flow diagram](system/query/query-flow.md) and [upgrade notes](docs/releases/2.1.0.md). No private corpus or author service is included; installation starts no ingestion, indexing or paid calls.

This repository is the independent publication authority for Knowledge. Start with the [domain guide](README.md) and the [module contract](module.json). Follow the listed runtime prerequisites. User projects, facts, accounts and runtime stay in user-owned locations. AWS and meta are optional collaboration and governance integrations.

```text
python .module/module_manager.py verify
python .module/module_manager.py related
python .module/module_manager.py audit --target <workspace> --modules <related-id>
python .module/module_manager.py fetch --target <workspace> --modules <related-id> --apply
```

Review existing workflows, ownership and interfaces before retrieval. The manager reuses a matching verified module and preserves existing directories and edits. Fetching a peer does not run its services or complete a business integration. See [cooperation](docs/module-cooperation.md) for handoff and recovery.

<!-- module-panorama:start -->
```mermaid
flowchart LR
    game_analysis_decision["GameAnalysisDecision"]
    knowledge["Knowledge"]
    meta["Meta"]
    research["Research"]
    skills["Skills"]
    tools["Tools"]
    travel["Travel"]
    knowledge -.-> game_analysis_decision
    knowledge -.-> meta
    knowledge -.-> research
    knowledge -.-> skills
    knowledge -.-> tools
    knowledge -.-> travel
```

虚线表示可选协作。具体用途与接口见 module.json 和协作说明。 / Dashed edges indicate optional cooperation. See module.json and the cooperation guide.
<!-- module-panorama:end -->

The [AWS overview](https://github.com/ZhongTyler/AgentWorkSpace) presents the full module network. This module retains original third-party notices and the reviewed 1.30.0 source record. Independent module versioning starts at 2.0.0.
