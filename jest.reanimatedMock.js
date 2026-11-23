/* global jest */
// A small Reanimated stand-in for Jest (D108). Reanimated 4.7's own mock
// (react-native-reanimated/mock) loads its native initializer under the React
// Native Jest preset and throws (`setCSSEventHandler` is not available in
// JSReanimated). Like the official mock, animations end at once: values jump
// to their target and completion callbacks run with `finished = true`.
// Animated props and styles are computed once and passed straight through.
const React = require('react');
const RN = require('react-native');

function createAnimatedComponent(Component) {
  const Animated = React.forwardRef(function Animated(
    { animatedProps, ...props },
    ref,
  ) {
    return React.createElement(Component, { ...props, ...animatedProps, ref });
  });
  Animated.displayName = `Animated(${Component.displayName || Component.name || 'Component'})`;
  return Animated;
}

const Animated = {
  View: RN.View,
  Text: RN.Text,
  ScrollView: RN.ScrollView,
  Image: RN.Image,
  createAnimatedComponent,
};

const identity = x => x;

module.exports = {
  __esModule: true,
  default: Animated,
  ...Animated,
  Easing: {
    linear: identity,
    ease: identity,
    quad: identity,
    cubic: identity,
    in: () => identity,
    out: () => identity,
    inOut: () => identity,
    bezier: () => identity,
  },
  useSharedValue: initial => React.useRef({ value: initial }).current,
  useAnimatedStyle: updater => updater(),
  useAnimatedProps: updater => updater(),
  useDerivedValue: updater => ({ value: updater() }),
  withTiming: jest.fn((toValue, _config, callback) => {
    callback?.(true);
    return toValue;
  }),
  withSpring: jest.fn((toValue, _config, callback) => {
    callback?.(true);
    return toValue;
  }),
  withDelay: (_delay, animation) => animation,
  cancelAnimation: () => {},
  runOnJS: fn => fn,
  useReducedMotion: jest.fn(() => false),
};
