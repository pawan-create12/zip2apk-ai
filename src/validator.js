
const MAX_ZIP_SIZE = 100 * 1024 * 1024;
const MAX_FILES = 10000;
const MAX_UNCOMPRESSED_SIZE = 500 * 1024 * 1024;

export async function validateAndroidZip(file) {
  const errors = [];
  const warnings = [];

  if (!file) {
    return { valid: false, errors: ['ZIP file नहीं चुनी गई।'], warnings };
  }

  if (!file.name.toLowerCase().endsWith('.zip')) {
    return {
      valid: false,
      errors: ['केवल ZIP फाइल स्वीकार की जाती है।'],
      warnings
    };
  }

  if (file.size > MAX_ZIP_SIZE) {
    return {
      valid: false,
      errors: ['ZIP का आकार 100 MB से अधिक है।'],
      warnings
    };
  }

  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);

    const decoder = new TextDecoder();
    const files = [];
    const signatures = {
      LOCAL: 0x04034b50,
      CENTRAL: 0x02014b50,
      END: 0x06054b50
    };

    let eocd = -1;

    for (
      let i = Math.max(0, bytes.length - 65557);
      i <= bytes.length - 22;
      i++
    ) {
      if (view.getUint32(i, true) === signatures.END) {
        eocd = i;
      }
    }

    if (eocd < 0) {
      throw new Error('ZIP का directory record नहीं मिला।');
    }

    const entryCount = view.getUint16(eocd + 10, true);
    const centralOffset = view.getUint32(eocd + 16, true);

    if (entryCount > MAX_FILES) {
      throw new Error('ZIP में बहुत अधिक फाइलें हैं।');
    }

    let offset = centralOffset;
    let totalSize = 0;

    for (let i = 0; i < entryCount; i++) {
      if (
        offset + 46 > bytes.length ||
        view.getUint32(offset, true) !== signatures.CENTRAL
      ) {
        throw new Error('ZIP directory खराब या अधूरी है।');
      }

      const flags = view.getUint16(offset + 8, true);
      const uncompressedSize = view.getUint32(offset + 24, true);
      const nameLength = view.getUint16(offset + 28, true);
      const extraLength = view.getUint16(offset + 30, true);
      const commentLength = view.getUint16(offset + 32, true);

      if (flags & 1) {
        warnings.push('ZIP में encrypted entries हैं; इन्हें build नहीं किया जा सकेगा।');
      }

      const nameStart = offset + 46;
      const nameEnd = nameStart + nameLength;

      if (nameEnd > bytes.length) {
        throw new Error('ZIP में invalid file name मिला।');
      }

      const name = decoder.decode(bytes.slice(nameStart, nameEnd))
        .replace(/\\/g, '/');

      if (
        name.startsWith('/') ||
        name.split('/').includes('..') ||
        /^[a-zA-Z]:/.test(name)
      ) {
        throw new Error('ZIP में असुरक्षित file path मिला।');
      }

      files.push(name);
      totalSize += uncompressedSize;

      if (totalSize > MAX_UNCOMPRESSED_SIZE) {
        throw new Error('ZIP का uncompressed आकार बहुत बड़ा है।');
      }

      offset = nameEnd + extraLength + commentLength;
    }

    const hasFile = (name) => files.some(
      (path) => path === name || path.endsWith('/' + name)
    );

    const hasGradle =
      hasFile('settings.gradle') ||
      hasFile('settings.gradle.kts');

    const hasBuild =
      hasFile('build.gradle') ||
      hasFile('build.gradle.kts');

    const hasAppModule = files.some(
      (path) => /(^|\/)app\/build\.gradle(\.kts)?$/.test(path)
    );

    const hasManifest = files.some(
      (path) => /(^|\/)app\/src\/main\/AndroidManifest\.xml$/.test(path)
    );

    if (!hasGradle) {
      errors.push('settings.gradle या settings.gradle.kts नहीं मिली।');
    }

    if (!hasBuild) {
      errors.push('build.gradle या build.gradle.kts नहीं मिली।');
    }

    if (!hasAppModule) {
      errors.push('app मॉड्यूल की build.gradle फाइल नहीं मिली।');
    }

    if (!hasManifest) {
      warnings.push('app/src/main/AndroidManifest.xml नहीं मिली।');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      fileCount: files.length,
      message: errors.length === 0
        ? 'Android project की जरूरी Gradle फाइलें मिलीं।'
        : 'यह ZIP अभी Android project validation पास नहीं कर सकी।'
    };

  } catch (error) {
    return {
      valid: false,
      errors: [error.message || 'ZIP जाँचने में समस्या आई।'],
      warnings
    };
  }
}
