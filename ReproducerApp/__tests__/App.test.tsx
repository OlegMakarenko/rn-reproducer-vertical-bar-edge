/**
 * @format
 */

import React from 'react';
import { NativeModules } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

// The Jest mock of the native status bar module has no listener methods.
// useVerticalBarEdgeIOS calls them when it subscribes to edge changes.
NativeModules.StatusBarManager.addListener = jest.fn();
NativeModules.StatusBarManager.removeListeners = jest.fn();

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
