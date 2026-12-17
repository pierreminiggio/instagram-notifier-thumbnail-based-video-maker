# AGENTS.md

Requirements for any agent or contributor changing this project.

## Development

Use TDD (test-driven development) for every new feature and every fix:

1. Write a test for the expected behaviour.
2. Run it and confirm it fails for the expected reason.
3. Write the smallest change that makes it pass.
4. Run all tests again, then refactor if needed.

## Delivery

For every change to the project, deliver:

- A zip containing all created and edited files, each at its correct path
  relative to the project root.
- In chat, a list of `rm` commands for the files that must be deleted, if any.

## Commands

- `npm run test:unit`: unit tests (`test/`, Node's built-in test runner).
- `npm test`: lint and type check.
- `npm run build -- --props="./props.json"`: render the video to `out.mp4`.
