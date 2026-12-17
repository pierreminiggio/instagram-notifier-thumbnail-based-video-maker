const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

// Launches the browser the same way `remotion render` does, using whatever
// browser Remotion picks on this machine (system Chrome on GitHub runners).
test('Remotion can start the browser and run a page', {timeout: 60000}, async () => {
	const renderer = path.dirname(require.resolve('@remotion/renderer'));
	const {openBrowser} = require(path.join(renderer, 'open-browser'));
	const browser = await openBrowser('chrome');
	try {
		const page = await browser.newPage();
		assert.strictEqual(await page.evaluate(() => 1 + 1), 2);
	} finally {
		await browser.close();
	}
});
