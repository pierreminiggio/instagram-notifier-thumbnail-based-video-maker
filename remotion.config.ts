import {Config} from 'remotion';

Config.Rendering.setImageFormat('jpeg');

// Render in a single tab. Current headless Chrome does not fire
// requestAnimationFrame in background tabs, which makes Remotion 2 time out.
Config.Rendering.setConcurrency(1);
