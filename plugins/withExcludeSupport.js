// plugins/withExcludeSupport.js
// 목적: Android 빌드 시 legacy 'com.android.support:*' AAR이 섞여 들어오는 것을 전역에서 제외하여
//      AndroidX(core 1.x, versionedparcelable 1.x 등)과의 Duplicate class 충돌을 방지합니다.

const { withAppBuildGradle } = require('expo/config-plugins');

module.exports = function withExcludeSupport(config) {
  return withAppBuildGradle(config, (cfg) => {
    const mod = cfg.modResults;
    // 앱 모듈의 build.gradle이 Groovy가 아닐 경우 그대로 반환
    if (mod.language !== 'groovy') return cfg;

    const block = `
configurations.all {
    // Purge legacy support libraries that clash with AndroidX
    exclude group: 'com.android.support'
    exclude group: 'com.android.support', module: 'support-compat'
    exclude group: 'com.android.support', module: 'versionedparcelable'
}
`;

    // 중복 삽입 방지
    if (!mod.contents.includes("exclude group: 'com.android.support'")) {
      mod.contents += `

${block}
`;
    }
    return cfg;
  });
};
