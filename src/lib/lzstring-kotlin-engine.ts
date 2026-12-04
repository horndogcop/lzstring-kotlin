/**
 * TypeScript mirror of the Kotlin / Java LZString implementation.
 * Used by the web applet to test and cross-verify the Kotlin algorithm directly in the browser
 * alongside the reference JavaScript `lz-string` library.
 */

export const KEY_STR_BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
export const KEY_STR_URI_SAFE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$";

const BASE64_REVERSE_DIC: number[] = new Array(128).fill(-1);
const URI_SAFE_REVERSE_DIC: number[] = new Array(128).fill(-1);

for (let i = 0; i < KEY_STR_BASE64.length; i++) {
  const code = KEY_STR_BASE64.charCodeAt(i);
  if (code < 128) BASE64_REVERSE_DIC[code] = i;
}

for (let i = 0; i < KEY_STR_URI_SAFE.length; i++) {
  const code = KEY_STR_URI_SAFE.charCodeAt(i);
  if (code < 128) URI_SAFE_REVERSE_DIC[code] = i;
}

function getBaseValue(alphabet: string, cache: number[], c: string): number {
  const code = c.charCodeAt(0);
  if (code < 128) {
    const v = cache[code];
    if (v !== -1) return v;
  }
  const idx = alphabet.indexOf(c);
  return idx >= 0 ? idx : 0;
}

export const KotlinLZString = {
  compressToEncodedURIComponent(input: string | null): string {
    if (input == null) return "";
    return this._compress(input, 6, (a: number) => KEY_STR_URI_SAFE.charAt(a));
  },

  decompressFromEncodedURIComponent(input: string | null): string | null {
    if (input == null) return "";
    if (input.length === 0) return null;
    const normalized = input.replace(/ /g, "+");
    return this._decompress(normalized.length, 32, (index: number) =>
      getBaseValue(KEY_STR_URI_SAFE, URI_SAFE_REVERSE_DIC, normalized.charAt(index))
    );
  },

  compressToBase64(input: string | null): string {
    if (input == null) return "";
    const res = this._compress(input, 6, (a: number) => KEY_STR_BASE64.charAt(a));
    switch (res.length % 4) {
      case 1:
        return res + "===";
      case 2:
        return res + "==";
      case 3:
        return res + "=";
      default:
        return res;
    }
  },

  decompressFromBase64(input: string | null): string | null {
    if (input == null) return "";
    if (input.length === 0) return null;
    return this._decompress(input.length, 32, (index: number) =>
      getBaseValue(KEY_STR_BASE64, BASE64_REVERSE_DIC, input.charAt(index))
    );
  },

  compressToUTF16(input: string | null): string {
    if (input == null) return "";
    return this._compress(input, 15, (a: number) => String.fromCharCode(a + 32)) + " ";
  },

  decompressFromUTF16(compressed: string | null): string | null {
    if (compressed == null) return "";
    if (compressed.length === 0) return null;
    return this._decompress(compressed.length, 16384, (index: number) =>
      compressed.charCodeAt(index) - 32
    );
  },

  compress(uncompressed: string | null): string {
    if (uncompressed == null) return "";
    return this._compress(uncompressed, 16, (a: number) => String.fromCharCode(a));
  },

  decompress(compressed: string | null): string | null {
    if (compressed == null) return "";
    if (compressed.length === 0) return null;
    return this._decompress(compressed.length, 32768, (index: number) =>
      compressed.charCodeAt(index)
    );
  },

  compressToByteArray(uncompressed: string | null): Uint8Array {
    const comp = this.compress(uncompressed);
    const buf = new Uint8Array(comp.length * 2);
    for (let i = 0; i < comp.length; i++) {
      const code = comp.charCodeAt(i);
      buf[i * 2] = code >>> 8;
      buf[i * 2 + 1] = code & 0xff;
    }
    return buf;
  },

  decompressFromByteArray(compressed: Uint8Array | null): string | null {
    if (compressed == null) return "";
    if (compressed.length === 0) return null;
    const totalChars = Math.floor(compressed.length / 2);
    const chars: string[] = new Array(totalChars);
    for (let i = 0; i < totalChars; i++) {
      const high = compressed[i * 2] & 0xff;
      const low = compressed[i * 2 + 1] & 0xff;
      chars[i] = String.fromCharCode((high << 8) | low);
    }
    return this.decompress(chars.join(""));
  },

  _compress(
    uncompressed: string,
    bitsPerChar: number,
    getCharFromInt: (a: number) => string
  ): string {
    let value: number;
    const contextDictionary = new Map<string, number>();
    const contextDictionaryToCreate = new Set<string>();
    let contextC = "";
    let contextWc = "";
    let contextW = "";
    let contextEnlargeIn = 2;
    let contextDictSize = 3;
    let contextNumBits = 2;
    const contextData: string[] = [];
    let contextDataVal = 0;
    let contextDataPosition = 0;

    for (let ii = 0; ii < uncompressed.length; ii++) {
      contextC = uncompressed.charAt(ii);
      if (!contextDictionary.has(contextC)) {
        contextDictionary.set(contextC, contextDictSize++);
        contextDictionaryToCreate.add(contextC);
      }

      contextWc = contextW + contextC;
      if (contextDictionary.has(contextWc)) {
        contextW = contextWc;
      } else {
        if (contextDictionaryToCreate.has(contextW)) {
          const wFirstCode = contextW.charCodeAt(0);
          if (wFirstCode < 256) {
            for (let i = 0; i < contextNumBits; i++) {
              contextDataVal = contextDataVal << 1;
              if (contextDataPosition === bitsPerChar - 1) {
                contextDataPosition = 0;
                contextData.push(getCharFromInt(contextDataVal));
                contextDataVal = 0;
              } else {
                contextDataPosition++;
              }
            }
            value = wFirstCode;
            for (let i = 0; i < 8; i++) {
              contextDataVal = (contextDataVal << 1) | (value & 1);
              if (contextDataPosition === bitsPerChar - 1) {
                contextDataPosition = 0;
                contextData.push(getCharFromInt(contextDataVal));
                contextDataVal = 0;
              } else {
                contextDataPosition++;
              }
              value = value >>> 1;
            }
          } else {
            value = 1;
            for (let i = 0; i < contextNumBits; i++) {
              contextDataVal = (contextDataVal << 1) | value;
              if (contextDataPosition === bitsPerChar - 1) {
                contextDataPosition = 0;
                contextData.push(getCharFromInt(contextDataVal));
                contextDataVal = 0;
              } else {
                contextDataPosition++;
              }
              value = 0;
            }
            value = wFirstCode;
            for (let i = 0; i < 16; i++) {
              contextDataVal = (contextDataVal << 1) | (value & 1);
              if (contextDataPosition === bitsPerChar - 1) {
                contextDataPosition = 0;
                contextData.push(getCharFromInt(contextDataVal));
                contextDataVal = 0;
              } else {
                contextDataPosition++;
              }
              value = value >>> 1;
            }
          }
          contextEnlargeIn--;
          if (contextEnlargeIn === 0) {
            contextEnlargeIn = 1 << contextNumBits;
            contextNumBits++;
          }
          contextDictionaryToCreate.delete(contextW);
        } else {
          value = contextDictionary.get(contextW)!;
          for (let i = 0; i < contextNumBits; i++) {
            contextDataVal = (contextDataVal << 1) | (value & 1);
            if (contextDataPosition === bitsPerChar - 1) {
              contextDataPosition = 0;
              contextData.push(getCharFromInt(contextDataVal));
              contextDataVal = 0;
            } else {
              contextDataPosition++;
            }
            value = value >>> 1;
          }
        }
        contextEnlargeIn--;
        if (contextEnlargeIn === 0) {
          contextEnlargeIn = 1 << contextNumBits;
          contextNumBits++;
        }
        contextDictionary.set(contextWc, contextDictSize++);
        contextW = contextC;
      }
    }

    if (contextW !== "") {
      if (contextDictionaryToCreate.has(contextW)) {
        const wFirstCode = contextW.charCodeAt(0);
        if (wFirstCode < 256) {
          for (let i = 0; i < contextNumBits; i++) {
            contextDataVal = contextDataVal << 1;
            if (contextDataPosition === bitsPerChar - 1) {
              contextDataPosition = 0;
              contextData.push(getCharFromInt(contextDataVal));
              contextDataVal = 0;
            } else {
              contextDataPosition++;
            }
          }
          value = wFirstCode;
          for (let i = 0; i < 8; i++) {
            contextDataVal = (contextDataVal << 1) | (value & 1);
            if (contextDataPosition === bitsPerChar - 1) {
              contextDataPosition = 0;
              contextData.push(getCharFromInt(contextDataVal));
              contextDataVal = 0;
            } else {
              contextDataPosition++;
            }
            value = value >>> 1;
          }
        } else {
          value = 1;
          for (let i = 0; i < contextNumBits; i++) {
            contextDataVal = (contextDataVal << 1) | value;
            if (contextDataPosition === bitsPerChar - 1) {
              contextDataPosition = 0;
              contextData.push(getCharFromInt(contextDataVal));
              contextDataVal = 0;
            } else {
              contextDataPosition++;
            }
            value = 0;
          }
          value = wFirstCode;
          for (let i = 0; i < 16; i++) {
            contextDataVal = (contextDataVal << 1) | (value & 1);
            if (contextDataPosition === bitsPerChar - 1) {
              contextDataPosition = 0;
              contextData.push(getCharFromInt(contextDataVal));
              contextDataVal = 0;
            } else {
              contextDataPosition++;
            }
            value = value >>> 1;
          }
        }
        contextEnlargeIn--;
        if (contextEnlargeIn === 0) {
          contextEnlargeIn = 1 << contextNumBits;
          contextNumBits++;
        }
        contextDictionaryToCreate.delete(contextW);
      } else {
        value = contextDictionary.get(contextW)!;
        for (let i = 0; i < contextNumBits; i++) {
          contextDataVal = (contextDataVal << 1) | (value & 1);
          if (contextDataPosition === bitsPerChar - 1) {
            contextDataPosition = 0;
            contextData.push(getCharFromInt(contextDataVal));
            contextDataVal = 0;
          } else {
            contextDataPosition++;
          }
          value = value >>> 1;
        }
      }
      contextEnlargeIn--;
      if (contextEnlargeIn === 0) {
        contextEnlargeIn = 1 << contextNumBits;
        contextNumBits++;
      }
    }

    value = 2;
    for (let i = 0; i < contextNumBits; i++) {
      contextDataVal = (contextDataVal << 1) | (value & 1);
      if (contextDataPosition === bitsPerChar - 1) {
        contextDataPosition = 0;
        contextData.push(getCharFromInt(contextDataVal));
        contextDataVal = 0;
      } else {
        contextDataPosition++;
      }
      value = value >>> 1;
    }

    while (true) {
      contextDataVal = contextDataVal << 1;
      if (contextDataPosition === bitsPerChar - 1) {
        contextData.push(getCharFromInt(contextDataVal));
        break;
      } else {
        contextDataPosition++;
      }
    }

    return contextData.join("");
  },

  _decompress(
    length: number,
    resetValue: number,
    getNextValue: (index: number) => number
  ): string | null {
    if (length === 0) return null;

    const dictionary: string[] = ["", "", ""];
    let enlargeIn = 4;
    let dictSize = 4;
    let numBits = 3;
    let entry = "";
    const result: string[] = [];
    let w: string;
    let bits: number;
    let resb: number;
    let maxpower: number;
    let power: number;
    let c: number;

    let dataVal = getNextValue(0);
    let dataPosition = resetValue;
    let dataIndex = 1;

    bits = 0;
    maxpower = 4;
    power = 1;
    while (power !== maxpower) {
      resb = dataVal & dataPosition;
      dataPosition = dataPosition >>> 1;
      if (dataPosition === 0) {
        dataPosition = resetValue;
        dataVal = dataIndex < length ? getNextValue(dataIndex) : 0;
        dataIndex++;
      }
      if (resb > 0) bits |= power;
      power = power << 1;
    }

    const next = bits;
    let initialChar: string;
    switch (next) {
      case 0:
        bits = 0;
        maxpower = 256;
        power = 1;
        while (power !== maxpower) {
          resb = dataVal & dataPosition;
          dataPosition = dataPosition >>> 1;
          if (dataPosition === 0) {
            dataPosition = resetValue;
            dataVal = dataIndex < length ? getNextValue(dataIndex) : 0;
            dataIndex++;
          }
          if (resb > 0) bits |= power;
          power = power << 1;
        }
        initialChar = String.fromCharCode(bits);
        break;
      case 1:
        bits = 0;
        maxpower = 65536;
        power = 1;
        while (power !== maxpower) {
          resb = dataVal & dataPosition;
          dataPosition = dataPosition >>> 1;
          if (dataPosition === 0) {
            dataPosition = resetValue;
            dataVal = dataIndex < length ? getNextValue(dataIndex) : 0;
            dataIndex++;
          }
          if (resb > 0) bits |= power;
          power = power << 1;
        }
        initialChar = String.fromCharCode(bits);
        break;
      case 2:
        return "";
      default:
        return null;
    }

    dictionary.push(initialChar);
    w = initialChar;
    result.push(initialChar);

    while (true) {
      if (dataIndex > length) {
        return "";
      }

      bits = 0;
      maxpower = 1 << numBits;
      power = 1;
      while (power !== maxpower) {
        resb = dataVal & dataPosition;
        dataPosition = dataPosition >>> 1;
        if (dataPosition === 0) {
          dataPosition = resetValue;
          dataVal = dataIndex < length ? getNextValue(dataIndex) : 0;
          dataIndex++;
        }
        if (resb > 0) bits |= power;
        power = power << 1;
      }

      c = bits;
      switch (c) {
        case 0:
          bits = 0;
          maxpower = 256;
          power = 1;
          while (power !== maxpower) {
            resb = dataVal & dataPosition;
            dataPosition = dataPosition >>> 1;
            if (dataPosition === 0) {
              dataPosition = resetValue;
              dataVal = dataIndex < length ? getNextValue(dataIndex) : 0;
              dataIndex++;
            }
            if (resb > 0) bits |= power;
            power = power << 1;
          }
          dictionary.push(String.fromCharCode(bits));
          c = dictSize++;
          enlargeIn--;
          break;
        case 1:
          bits = 0;
          maxpower = 65536;
          power = 1;
          while (power !== maxpower) {
            resb = dataVal & dataPosition;
            dataPosition = dataPosition >>> 1;
            if (dataPosition === 0) {
              dataPosition = resetValue;
              dataVal = dataIndex < length ? getNextValue(dataIndex) : 0;
              dataIndex++;
            }
            if (resb > 0) bits |= power;
            power = power << 1;
          }
          dictionary.push(String.fromCharCode(bits));
          c = dictSize++;
          enlargeIn--;
          break;
        case 2:
          return result.join("");
      }

      if (enlargeIn === 0) {
        enlargeIn = 1 << numBits;
        numBits++;
      }

      if (c < dictionary.length) {
        entry = dictionary[c];
      } else if (c === dictSize) {
        entry = w + w.charAt(0);
      } else {
        return null;
      }

      result.push(entry);

      dictionary.push(w + entry.charAt(0));
      dictSize++;
      enlargeIn--;

      w = entry;

      if (enlargeIn === 0) {
        enlargeIn = 1 << numBits;
        numBits++;
      }
    }
  },
};
