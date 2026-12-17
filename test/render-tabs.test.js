const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const {Internals} = require('remotion');
const {loadConfigFile} = require('@remotion/cli/dist/load-config');

// Remotion waits for requestAnimationFrame before capturing a frame. Current
// headless Chrome does not fire it in background tabs, so every tab that the
// project renders with must get animation frames, or the render times out.
test('every tab used for rendering gets animation frames', {timeout: 60000}, async () => {
	loadConfigFile('remotion.config.ts', false);
	// Without a configured value Remotion uses half the cores: 2 on GitHub runners.
	const tabs = Internals.getConcurrency() ?? 2;

	const renderer = path.dirname(require.resolve('@remotion/renderer'));
	const {openBrowser} = require(path.join(renderer, 'open-browser'));
	const browser = await openBrowser('chrome');
	try {
		const pages = [];
		for (let i = 0; i < tabs; i++) {
			pages.push(await browser.newPage());
		}

		for (const [index, page] of pages.entries()) {
			const fired = await page.evaluate(
				() =>
					new Promise((resolve) => {
						requestAnimationFrame(() => resolve(true));
						setTimeout(() => resolve(false), 5000);
					})
			);
			assert.ok(fired, `tab ${index + 1} of ${tabs} got no animation frame`);
		}
	} finally {
		await browser.close();
	}
});
