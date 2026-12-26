const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { AndroidConfig, withAndroidManifest, withDangerousMod } = require('expo/config-plugins');

/**
 * Android mencadangkan data aplikasi ke Google Drive pengguna, paling banyak
 * 25 MB. Murattal unduhan mudah melewati batas itu dan membuat hafalan ikut
 * tidak tercadangkan, jadi foldernya dikecualikan.
 */
const EXCLUDE = '<exclude domain="file" path="murattal/" />';
const FILES = {
  // Android 11 ke bawah
  'backup_rules.xml': `<full-backup-content>${EXCLUDE}</full-backup-content>`,
  // Android 12 ke atas
  'data_extraction_rules.xml': `<data-extraction-rules><cloud-backup>${EXCLUDE}</cloud-backup><device-transfer>${EXCLUDE}</device-transfer></data-extraction-rules>`,
};

module.exports = function withBackupRules(config) {
  config = withAndroidManifest(config, (mod) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    app.$['android:allowBackup'] = 'true';
    app.$['android:fullBackupContent'] = '@xml/backup_rules';
    app.$['android:dataExtractionRules'] = '@xml/data_extraction_rules';
    return mod;
  });
  return withDangerousMod(config, [
    'android',
    (mod) => {
      const folder = join(mod.modRequest.platformProjectRoot, 'app/src/main/res/xml');
      mkdirSync(folder, { recursive: true });
      for (const [name, xml] of Object.entries(FILES)) {
        writeFileSync(join(folder, name), `<?xml version="1.0" encoding="utf-8"?>\n${xml}\n`);
      }
      return mod;
    },
  ]);
};
