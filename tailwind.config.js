// إعداد Tailwind للمنصة (تصميم «المحراب الليلي»). لإعادة البناء بعد إضافة أصناف جديدة:
//   npx tailwindcss@3.4.17 -c tailwind.config.js -i tailwind.input.css -o tailwind.css --minify
const s = (a) => ({ 50: a[0], 100: a[1], 200: a[2], 300: a[3], 400: a[4], 500: a[5], 600: a[6], 700: a[7], 800: a[8], 900: a[9], 950: a[10] });
const emerald = s(['#eef7f3', '#d7ede4', '#b0dac9', '#7fc1a8', '#4ea387', '#2a8668', '#156d54', '#0f5a48', '#0b4a3c', '#0b3b31', '#06251f']);
const teal = s(['#edf6f4', '#d3ebe6', '#a8d6cd', '#74b9ad', '#449b8d', '#247f72', '#16675c', '#11544b', '#0f453e', '#0c3934', '#06231f']);
const gold = s(['#fdf8ec', '#f9edcf', '#f3d9a0', '#eac06a', '#d9a93f', '#c08f2a', '#a07320', '#7f5a1c', '#66481c', '#553c1b', '#2f1f0b']);
const plum = s(['#f7f2f8', '#ece1ef', '#d8c2de', '#bc9ac5', '#9d71a8', '#81568d', '#6a4374', '#57375f', '#482f4f', '#3d2942', '#241526']);
const lapis = s(['#eef4f9', '#d8e6f1', '#b3cde3', '#84aecf', '#5a8db8', '#3f729e', '#315b82', '#2a4b6a', '#263f58', '#23364a', '#172231']);
const clay = s(['#fbf1ee', '#f6e0d9', '#edc0b3', '#e09a85', '#cf7559', '#b85a3d', '#9a4730', '#7e3a29', '#663226', '#552c23', '#2e1510']);
module.exports = {
  content: ['./index.html', './*.js', './check.html'],
  theme: { extend: { colors: {
    emerald, teal, amber: gold, yellow: gold, purple: plum, violet: plum, indigo: lapis, sky: lapis, cyan: teal, rose: clay, red: clay,
    slate: { 50: '#faf7f0', 100: '#f2eee4', 200: '#e5dfd0' }
  } } },
  plugins: []
};
