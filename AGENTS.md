# AI Engineering Uzbekistan — Agent Guidance

- Work independently using the existing architecture and repository evidence. Choose implementation and test approaches without repeatedly asking the user to select among routine technical options.
- Do not repeat completed audits without a specific reason. Continue independent work when an external permission or manual action blocks one path; group any required user actions into one clear request.
- Preserve existing users, learning content, and database records. Never use destructive database operations or migrations. Do not introduce mock UI, fake success responses, or claims unsupported by tests.
- Keep secrets out of source, logs, terminal output, chat, and commits. Never ask the user to send passwords or tokens. Use ignored local configuration such as `.env.e2e` for dedicated test credentials.
- Enforce authentication and authorization on the server and through RLS. Do not bypass repository or account permissions. Use only an existing identity with verified repository access; never force-push.
- Avoid creating persistent Vercel deployment-protection bypass secrets for routine checks. If a tool creates one, revoke it immediately through project Deployment Protection settings.
- Run focused tests for each change and the project verification suites before release. Report skipped, blocked, and failed checks distinctly from passing checks.
- Do not deploy unverified changes to production. Verify the deployed health endpoint and browser smoke tests after deployment.
