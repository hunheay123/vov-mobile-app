// plugins/withAppComponentFactory.js
// 목적: AndroidManifest.xml의 <application> 태그에
// tools:replace="android:appComponentFactory"
// android:appComponentFactory="androidx.core.app.CoreComponentFactory"
// 속성을 자동으로 추가하여 Manifest 병합 충돌을 방지합니다.

const { withAndroidManifest } = require('expo/config-plugins');

module.exports = function withAppComponentFactory(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults;

    // tools 네임스페이스가 없으면 추가
    manifest.manifest.$ = manifest.manifest.$ || {};
    manifest.manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';

    // <application> 태그가 있으면 속성 추가
    const app = manifest.manifest.application?.[0];
    if (app) {
      app.$ = app.$ || {};

      // android:appComponentFactory 설정
      app.$['android:appComponentFactory'] = 'androidx.core.app.CoreComponentFactory';

      // tools:replace가 이미 있으면 병합, 없으면 새로 추가
      const existingReplace = app.$['tools:replace'];
      const key = 'android:appComponentFactory';

      app.$['tools:replace'] = existingReplace
        ? `${existingReplace},${key}`.replace(/(^,|,,+)/g, ',').replace(/,$/, '')
        : key;
    }

    return config;
  });
};
