# Repository Workflow

- After every change, run the relevant verification.
- Commit the completed change with a focused commit message.
- Push the current branch to `origin` immediately after committing.
- Verify that the local `HEAD` matches the pushed remote commit.
- Keep unrelated user changes out of the commit unless explicitly requested.
- Do not automatically open or reload browser previews after UI changes; report the URL and let the user refresh.
- If commit or push fails, report the blocker and leave the verified work in a recoverable state.
