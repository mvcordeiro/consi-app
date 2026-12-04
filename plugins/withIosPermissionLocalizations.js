const { withInfoPlist } = require('@expo/config-plugins');

// Expo's locales plugin writes these entries to the iOS InfoPlist.strings resources.
const permissions = {
  'pt-BR': {
    NSMicrophoneUsageDescription: 'O Consi usa o microfone para gravar áudios no seu diário.',
    NSFaceIDUsageDescription: 'Permita que o Consi use o Face ID para abrir o diário.',
  },
  en: {
    NSMicrophoneUsageDescription: 'Consi uses the microphone to record audio in your diary.',
    NSFaceIDUsageDescription: 'Allow Consi to use Face ID to open your diary.',
  },
  es: {
    NSMicrophoneUsageDescription: 'Consi usa el micrófono para grabar audio en tu diario.',
    NSFaceIDUsageDescription: 'Permite que Consi use Face ID para abrir tu diario.',
  },
};

module.exports = function withIosPermissionLocalizations(config) {
  config.locales = { ...config.locales };
  for (const [locale, strings] of Object.entries(permissions)) {
    const existing = config.locales[locale] || {};
    if (typeof existing === 'string') {
      throw new Error(`withIosPermissionLocalizations: locales.${locale} must be an object.`);
    }
    config.locales[locale] = {
      ...existing,
      ios: { ...existing.ios, ...strings },
    };
  }

  return withInfoPlist(config, (cfg) => {
    cfg.modResults.CFBundleLocalizations = [
      ...new Set([...(cfg.modResults.CFBundleLocalizations || []), ...Object.keys(permissions)]),
    ];
    return cfg;
  });
};
