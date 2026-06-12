module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        alias: {
          '@shared': '../shared',
          '@assets': '../attached_assets',
        },
      },
    ],
  ],
};