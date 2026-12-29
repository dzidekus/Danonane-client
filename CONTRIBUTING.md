# Contributing to Danonane Client

Bug reports, ideas and pull requests are welcome.

## Reporting a bug

Open an [issue](https://github.com/dzidekus/Danonane-client/issues) and include:

- Client version, and whether you use the loader or the standalone script
- Browser and userscript manager
- What you did, what you expected, and what happened
- The output of **Copy diagnostics** from the Debug tab. Read it before posting.

## Project layout

| File | Purpose |
| --- | --- |
| `src/` | The client's code, split by feature. **Edit these.** |
| `Danonane-Client-latest.user.js` | Built from `src/`. This is what people install. Do not edit it by hand. |
| `docs/` | The website. `docs/demo/client.js` and `docs/news.js` are built by `build.js` |
| `build.js`, `Build.bat` | Turn `src/` into the userscript |
| `Danonane-Client-8-Loader.user.js` | Small loader that downloads and runs the client |
| `tests/` | Automatic checks |

## Making a change

1. Fork the repository and create a branch.
2. Edit the files in `src/`. Keep each pull request to one fix or feature. The files are pieces of one script, so they are joined in number order and do not import each other.
3. Build and check (needs [Node.js](https://nodejs.org/) 20 or newer, nothing to install). On Windows, double-click `Build.bat`. Elsewhere:

   ```
   node build.js
   node --test
   ```

   Commit both your `src/` change and the rebuilt userscript.

4. Try your change on [survev.io](https://survev.io/). The checks do not run the game.
5. Open a pull request that says what changed and how you tried it.

## Releasing a new version

Loader users get whatever is on `main` the next time they open the game, so only merge code that works.

Update the version in all of these places (the checks fail if they differ):

- `// @version` at the top of `src/01-header.js`
- `const VERSION` (search for it in `src/`)
- A new entry at the top of `CHANGELOG.md`
- The version badge at the top of `README.md`

If you add stored data or a network request, update `PRIVACY.md` too.

## License

By contributing, you agree that your contribution is released under the [MIT License](LICENSE).
