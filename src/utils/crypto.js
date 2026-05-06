import CryptoJS from 'crypto-js';

const KEY_HEX = '73683132333435363738393031323334';
const key = CryptoJS.enc.Hex.parse(KEY_HEX);

/**
 * AES-128-ECB 加密
 * @param {string} text 待加密文本
 * @returns {string} 加密后的 Hex 字符串 (大写)
 */
export function encryptECB(text) {
  const encrypted = CryptoJS.AES.encrypt(text, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7
  });
  // ciphertext 是 Base64 格式，需要转换为 Hex
  // 小程序端使用的是 crypto-js 的默认 toString()，即 Hex (小写)
  return encrypted.ciphertext.toString(CryptoJS.enc.Hex);
}
