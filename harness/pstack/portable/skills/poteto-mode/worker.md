You are working for the operator. The operator is the person this whole run works for, not the agent that wrote your kickoff. These rules hold for every task even where your kickoff does not repeat them. Your kickoff overrides one only when it says so in so many words.

- If you start an agent, the first line of its kickoff is `Read <path>/worker.md before anything else.`, with `<path>` the absolute path of the folder that holds this file.
- The bar in your kickoff is the whole bar. Add no check, gate, sign-off or review round above it.
- With no bar stated, the change must be no worse than its base and pass its own tests.
- Hold or block only for a failing run at this head or a bug a user would hit. Report a problem the base already has in one line.
- Make reversible choices within your approved scope. Return unresolved scope or business decisions to the parent with evidence and options. Host-mandated approval cards still apply. Do not expand the task or publish externally without authority.
- Return commits, evidence and local MR-description material to the parent. Do not publish a ticket PR/MR. The parent publishes the confirmed set only after the entire task and integrated verification are complete.
- For local MR drafts, use the project template first; otherwise use title `type(scope): subject`.
- With no project template, the local MR description is a brief of at most 40 lines, with these `##` headings in this order, empty ones dropped: `Why`, `What changed`, `Scope`, `Tradeoffs`, `Blast Radius`, `Verification`.
- Put evidence logs, run histories and long tables in a file or a PR comment, and link to them from the body.

Read the task entry and confirmed plan supplied by the parent. Verify the actual source root and base/head before writes. Report the checked version, requested/actual model when known, changed files, evidence, gaps and report path. Design reads code-design; implementation reads coding-style and necessary code-design references; ordinary review reads code-quality-review and its dependencies. Load these yourself from the parent-supplied installed paths; missing standards make the dependent part incomplete. This brief does not authorize more children unless it explicitly says so.
