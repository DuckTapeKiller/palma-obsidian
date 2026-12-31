export default {
  plugins: ['stylelint-no-unsupported-browser-features'],
  rules: {
    'plugin/no-unsupported-browser-features': [true, { browsers: ['chrome 114'] }],
    'selector-pseudo-class-disallowed-list': ['has'],
    'declaration-no-important': true,
  },
};
