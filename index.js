import { AppRegistry, Platform } from 'react-native';

// Install a defensive global error handler early to avoid native aborts
// when a JS exception propagates during module initialization.
// This will log the error but prevent the app from terminating while
// we iterate on fixes. Remove or relax in production.
try {
	if (global && typeof global.ErrorUtils !== 'undefined' && typeof global.ErrorUtils.setGlobalHandler === 'function') {
		const previousHandler = global.ErrorUtils.getGlobalHandler && global.ErrorUtils.getGlobalHandler();
		global.ErrorUtils.setGlobalHandler(function (error, isFatal) {
			// eslint-disable-next-line no-console
			console.warn('[Global ErrorHandler] fatal=' + !!isFatal + ' ->', error && (error.stack || error.message) ? (error.stack || error.message) : error);
			try {
				if (previousHandler) previousHandler(error, isFatal);
			} catch (e) {
				// swallow
			}
		});
	}
} catch (e) {
	// ignore errors setting the handler
}

// Also avoid treating console error logs as exceptions in dev overlay
try {
	if (typeof console !== 'undefined') {
		// Metro/Dev overlay sometimes treats console.error as an exception
		// Setting this flag prevents that behavior in some environments.
		// @ts-ignore
		console.reportErrorsAsExceptions = false;
	}
} catch (e) {}

try {
	// require inside try/catch so we can surface initialization errors early
	const App = require('./App').default || require('./App');
	AppRegistry.registerComponent('main', () => App);
} catch (e) {
	// Log the full error so logcat shows the stack and we can diagnose
	// Do not rethrow here to avoid a JNI exception aborting the process
	// while we continue debugging on-device.
	// eslint-disable-next-line no-console
	console.error('App startup failed (caught):', e && e.stack ? e.stack : e);
}
