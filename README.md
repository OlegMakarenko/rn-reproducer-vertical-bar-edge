# rn-reproducer-vertical-bar-edge

![Build](https://github.com/OlegMakarenko/rn-reproducer-vertical-bar-edge/workflows/Pre%20Merge%20Checks/badge.svg)

Reproducer for a bug in React Native 0.89.0. On iPhone Duo, `useVerticalBarEdgeIOS()` returns `null` after the app goes to the background and comes back, while the vertical bar is still on the same edge.

## The bug

- After the app returns from the background, `useVerticalBarEdgeIOS()` returns `null`.
- At the same moment, `StatusBar.getVerticalBarEdgeIOS()` returns the correct edge.
- The last `verticalBarEdgeDidChange` event also carried the correct edge.
- The hook keeps `null` until the edge changes again, for example when the device is rotated or unfolded.

## Reproduces on

| | |
|---|---|
| React Native | 0.89.0 |
| Device | iPhone Duo simulator, iOS 27.2 (Xcode 27.2) |
| Display | Inner display, landscape |

The app is the [reproducer template](https://github.com/react-native-community/reproducer-react-native) with no extra dependencies. The only changes are [`ReproducerApp/App.tsx`](ReproducerApp/App.tsx) and two lines in its test.

## What the app shows

| # | Value | Source |
|---|---|---|
| 1 | `useVerticalBarEdgeIOS()` | The hook |
| 2 | `StatusBar.getVerticalBarEdgeIOS()` | A direct read, made when you press "Read now" |
| 3 | Last `verticalBarEdgeDidChange` event | The `edge` carried by the last native event |

`none` on the screen means `null`.

## How to run

```sh
cd ReproducerApp
yarn install
bundle install
cd ios && bundle exec pod install && cd ..
yarn start                              # Metro, in its own terminal
yarn ios --simulator "iPhone Duo"
```

## Steps to reproduce

1. Run the app on the iPhone Duo simulator. Use the inner display in landscape. Value 1 shows `trailing`.
2. Go to the Home screen, wait about 5 seconds, and open the app again.
3. Press "Read now".

## Result

| # | Value | Expected | Actual |
|---|---|---|---|
| 1 | `useVerticalBarEdgeIOS()` | `trailing` | `none` |
| 2 | `StatusBar.getVerticalBarEdgeIOS()` | `trailing` | `trailing` |
| 3 | Last `verticalBarEdgeDidChange` event | `trailing` | `trailing` |

![The app after it returns from the background: the hook shows none, the direct read and the last event show trailing](evidence/hook-none-after-background.png)

How often the bug showed, starting from a correct value. The runs were made by hand and with `xcrun simctl launch`.

| Path | Runs with the bug |
|---|---|
| Home screen, then back to the app | 5 of 5 |
| Another app (Settings), then back to the app | 1 of 2 |

Other observations:

- The bug was not seen on the outer display. There the edge is `trailing` in every orientation.
- Once the hook shows `none`, folding the device does not repair it: the outer display also shows `none`. Unfolding or rotating the device repairs it.

## Cause

From the 0.89.0 source:

1. On each `verticalBarEdgeDidChange` event, the hook ignores the `edge` in the event and calls `StatusBar.getVerticalBarEdgeIOS()` again ([useVerticalBarEdgeIOS.js#L27-L32](https://github.com/react/react-native/blob/v0.89.0/packages/react-native/Libraries/Components/StatusBar/useVerticalBarEdgeIOS.js#L27-L32)).
2. That call reads the traits of `RCTKeyWindow()` ([RCTStatusBarManager.mm#L226-L233](https://github.com/react/react-native/blob/v0.89.0/packages/react-native/React/CoreModules/RCTStatusBarManager.mm#L226-L233)).
3. In an app with a scene delegate, `RCTKeyWindow()` returns `nil` while no scene is in the foreground ([RCTUtils.mm#L612-L679](https://github.com/react/react-native/blob/v0.89.0/packages/react-native/React/Base/RCTUtils.mm#L612-L679)). The read then reports no vertical bar.

So when an event is handled while the app has no foreground scene, the hook caches `null`, although the event carried the correct edge. Nothing corrects the value when the app returns, because the edge does not change again.

Value 3 on the screen is what the hook would show if it kept the `edge` from the event.
