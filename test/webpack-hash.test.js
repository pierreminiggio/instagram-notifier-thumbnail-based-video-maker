const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

// Webpack hashes with MD4 while bundling. Node >= 17 (OpenSSL 3) no longer
// provides MD4, so old webpack versions crash with ERR_OSSL_EVP_UNSUPPORTED.
// Remotion's packages can each carry their own webpack, so check the copy
// that each of them actually loads.
for (const name of ['@remotion/bundler', '@remotion/cli']) {
	test(`webpack used by ${name} can compute MD4 hashes`, () => {
		const from = path.dirname(require.resolve(`${name}/package.json`));
		const createHash = require(require.resolve('webpack/lib/util/createHash', {
			paths: [from],
		}));
		const digest = createHash('md4').update('abc').digest('hex');
		assert.strictEqual(digest, 'a448017aaf21d8525fc10ae87aa6729d');
	});
}

// file-loader (used for the mp3 and png imports) names files through
// loader-utils, which computes its own MD4 hashes.
test('file-loader can name emitted files on this Node version', () => {
	const bundler = path.dirname(require.resolve('@remotion/bundler/package.json'));
	const fileLoader = path.dirname(
		require.resolve('file-loader/package.json', {paths: [bundler]})
	);
	const {interpolateName} = require(require.resolve('loader-utils', {
		paths: [fileLoader],
	}));
	const name = interpolateName({resourcePath: '/a.png'}, '[contenthash].[ext]', {
		content: Buffer.from('abc'),
	});
	assert.strictEqual(name, 'a448017aaf21d8525fc10ae87aa6729d.png');
});
