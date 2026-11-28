import { jest } from '@jest/globals';

// Scoped UI test only: this suite replaces the player tabs with stubs.
// Avoid executing the vendor CJS engine while importing their declarations.
jest.unstable_mockModule('video.js', () => ({ default: jest.fn() }));
jest.unstable_mockModule('@yangkghjh/videojs-aspect-ratio-panel', () => ({}));
jest.unstable_mockModule('videojs-contrib-quality-levels', () => ({}));
jest.unstable_mockModule('videojs-quality-selector-hls', () => ({}));
