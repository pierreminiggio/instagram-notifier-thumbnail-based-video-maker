const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {bundle} = require('@remotion/bundler');
const {getCompositions, renderFrames} = require('@remotion/renderer');
const {openBrowser} = require('@remotion/renderer/dist/open-browser');

// A thumbnail wider and taller than parts of the story, like real ones can be.
const thumbnail =
	'data:image/svg+xml,' +
	encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1920">' +
			'<rect width="2560" height="1920" fill="#c00"/>' +
			'<circle cx="1280" cy="960" r="500" fill="#fff"/></svg>'
	);

// Reads width and height from a JPEG's "start of frame" segment.
const jpegSize = (file) => {
	const data = fs.readFileSync(file);
	let i = 2;
	while (data[i + 1] < 0xc0 || data[i + 1] > 0xc2) {
		i += 2 + data.readUInt16BE(i + 2);
	}
	return `${data.readUInt16BE(i + 7)}x${data.readUInt16BE(i + 5)}`;
};

test('frames are vertical 1080x1920, even with a large thumbnail', {timeout: 180000}, async (t) => {
	const webpackBundle = await bundle(path.resolve('src/index.tsx'));
	const inputProps = {thumbnail, title: 'A title'};
	// One shared browser for all the steps, as `remotion render` does.
	const browser = await openBrowser('chrome');
	t.after(() => browser.close());
	const comps = await getCompositions(webpackBundle, {
		inputProps,
		browserInstance: browser,
	});
	const config = comps.find((c) => c.id === 'MyVideo');
	const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'frames-'));

	// From while elements slide in until everything is in place.
	const [first, last] = [25, 100];
	await renderFrames({
		config,
		webpackBundle,
		inputProps,
		outputDir,
		compositionId: config.id,
		imageFormat: 'jpeg',
		parallelism: 1,
		puppeteerInstance: browser,
		frameRange: [first, last],
		onStart: () => {},
		onFrameUpdate: () => {},
	});

	const files = fs.readdirSync(outputDir).filter((f) => f.endsWith('.jpeg'));
	assert.strictEqual(files.length, last - first + 1);
	for (const file of files) {
		assert.strictEqual(jpegSize(path.join(outputDir, file)), '1080x1920', file);
	}

	if (process.env.KEEP_FRAMES) {
		console.log(outputDir);
	} else {
		fs.rmSync(outputDir, {recursive: true});
	}
});
