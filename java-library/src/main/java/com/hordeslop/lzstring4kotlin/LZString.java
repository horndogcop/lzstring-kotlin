/**
 * @license
 * SPDX-License-Identifier: Apache-2.0 OR Unlicense
 */
package com.hordeslop.lzstring4kotlin;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/**
 * LZ-String compression and decompression library for Java and Android.
 *
 * 100% compatible with pieroxy's JavaScript `lz-string` library (v1.4.x - v1.5.x).
 * Thread-safe and zero external dependencies. Compatible with Java 8+ and all Android API levels.
 */
public final class LZString {

    private static final String KEY_STR_BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
    private static final String KEY_STR_URI_SAFE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$";

    private static final int[] BASE64_REVERSE_DIC = new int[128];
    private static final int[] URI_SAFE_REVERSE_DIC = new int[128];

    static {
        for (int i = 0; i < 128; i++) {
            BASE64_REVERSE_DIC[i] = -1;
            URI_SAFE_REVERSE_DIC[i] = -1;
        }
        for (int i = 0; i < KEY_STR_BASE64.length(); i++) {
            char c = KEY_STR_BASE64.charAt(i);
            if (c < 128) {
                BASE64_REVERSE_DIC[c] = i;
            }
        }
        for (int i = 0; i < KEY_STR_URI_SAFE.length(); i++) {
            char c = KEY_STR_URI_SAFE.charAt(i);
            if (c < 128) {
                URI_SAFE_REVERSE_DIC[c] = i;
            }
        }
    }

    private LZString() {
        // Prevent instantiation
    }

    private static int getBaseValue(String alphabet, int[] cache, char c) {
        if (c < 128) {
            int v = cache[c];
            if (v != -1) return v;
        }
        int idx = alphabet.indexOf(c);
        return (idx >= 0) ? idx : 0;
    }

    // =========================================================================
    // URI Safe Encoding (compressToEncodedURIComponent / decompressFromEncodedURIComponent)
    // =========================================================================

    /**
     * Compresses [input] into a URL-safe string suitable for query parameters.
     * Produces characters strictly from `[A-Za-z0-9+-$]`.
     *
     * @param input Input string to compress. Returns "" if null.
     * @return URL-safe compressed string.
     */
    public static String compressToEncodedURIComponent(String input) {
        if (input == null) return "";
        return compressInternal(input, 6, new CharProvider() {
            @Override
            public char getChar(int a) {
                return KEY_STR_URI_SAFE.charAt(a);
            }
        });
    }

    /**
     * Decompresses a URL-safe string produced by {@link #compressToEncodedURIComponent(String)}
     * or JavaScript's `LZString.compressToEncodedURIComponent`.
     *
     * Automatically converts any spaces resulting from HTTP URL decoding back to '+'.
     *
     * @param input Compressed string. Returns "" if null, null if empty or invalid.
     * @return Decompressed string, or null on error.
     */
    public static String decompressFromEncodedURIComponent(final String input) {
        if (input == null) return "";
        if (input.isEmpty()) return null;
        final String normalized = input.replace(' ', '+');
        return decompressInternal(normalized.length(), 32, new IntProvider() {
            @Override
            public int getInt(int index) {
                return getBaseValue(KEY_STR_URI_SAFE, URI_SAFE_REVERSE_DIC, normalized.charAt(index));
            }
        });
    }

    // =========================================================================
    // Base64 Encoding (compressToBase64 / decompressFromBase64)
    // =========================================================================

    /**
     * Compresses input into standard Base64 representation with '=' padding.
     *
     * @param input String to compress. Returns "" if null.
     * @return Base64-encoded compressed string.
     */
    public static String compressToBase64(String input) {
        if (input == null) return "";
        String res = compressInternal(input, 6, new CharProvider() {
            @Override
            public char getChar(int a) {
                return KEY_STR_BASE64.charAt(a);
            }
        });
        switch (res.length() % 4) {
            case 1: return res + "===";
            case 2: return res + "==";
            case 3: return res + "=";
            default: return res;
        }
    }

    /**
     * Decompresses Base64-encoded string.
     *
     * @param input Base64 compressed string. Returns "" if null, null if empty or invalid.
     * @return Decompressed string, or null on error.
     */
    public static String decompressFromBase64(final String input) {
        if (input == null) return "";
        if (input.isEmpty()) return null;
        return decompressInternal(input.length(), 32, new IntProvider() {
            @Override
            public int getInt(int index) {
                return getBaseValue(KEY_STR_BASE64, BASE64_REVERSE_DIC, input.charAt(index));
            }
        });
    }

    // =========================================================================
    // UTF-16 Encoding (compressToUTF16 / decompressFromUTF16)
    // =========================================================================

    /**
     * Compresses input into 15-bit safe unicode characters with offset 32 and trailing space.
     *
     * @param input String to compress. Returns "" if null.
     * @return Compressed UTF-16 string with trailing space.
     */
    public static String compressToUTF16(String input) {
        if (input == null) return "";
        return compressInternal(input, 15, new CharProvider() {
            @Override
            public char getChar(int a) {
                return (char) (a + 32);
            }
        }) + " ";
    }

    /**
     * Decompresses UTF-16 compressed string.
     *
     * @param compressed UTF-16 compressed string. Returns "" if null, null if empty or invalid.
     * @return Decompressed string, or null on error.
     */
    public static String decompressFromUTF16(final String compressed) {
        if (compressed == null) return "";
        if (compressed.isEmpty()) return null;
        return decompressInternal(compressed.length(), 16384, new IntProvider() {
            @Override
            public int getInt(int index) {
                return compressed.charAt(index) - 32;
            }
        });
    }

    // =========================================================================
    // Raw 16-bit Encoding (compress / decompress)
    // =========================================================================

    /**
     * Compresses input into raw 16-bit unicode characters.
     *
     * @param uncompressed String to compress. Returns "" if null.
     * @return Raw 16-bit compressed string.
     */
    public static String compress(String uncompressed) {
        if (uncompressed == null) return "";
        return compressInternal(uncompressed, 16, new CharProvider() {
            @Override
            public char getChar(int a) {
                return (char) a;
            }
        });
    }

    /**
     * Decompresses raw 16-bit compressed string.
     *
     * @param compressed Compressed string. Returns "" if null, null if empty or invalid.
     * @return Decompressed string, or null on error.
     */
    public static String decompress(final String compressed) {
        if (compressed == null) return "";
        if (compressed.isEmpty()) return null;
        return decompressInternal(compressed.length(), 32768, new IntProvider() {
            @Override
            public int getInt(int index) {
                return compressed.charAt(index);
            }
        });
    }

    // =========================================================================
    // ByteArray / Uint8Array (compressToByteArray / decompressFromByteArray)
    // =========================================================================

    /**
     * Compresses string into UCS-2 big-endian byte array.
     * 100% compatible with JavaScript `LZString.compressToUint8Array`.
     *
     * @param uncompressed String to compress.
     * @return Byte array.
     */
    public static byte[] compressToByteArray(String uncompressed) {
        String compressed = compress(uncompressed);
        byte[] buf = new byte[compressed.length() * 2];
        for (int i = 0; i < compressed.length(); i++) {
            char c = compressed.charAt(i);
            buf[i * 2] = (byte) (c >>> 8);
            buf[i * 2 + 1] = (byte) (c & 0xFF);
        }
        return buf;
    }

    /**
     * Decompresses byte array into original string.
     * 100% compatible with JavaScript `LZString.decompressFromUint8Array`.
     *
     * @param compressed Byte array to decompress.
     * @return Decompressed string, or null on error.
     */
    public static String decompressFromByteArray(byte[] compressed) {
        if (compressed == null) return "";
        if (compressed.length == 0) return null;
        int totalChars = compressed.length / 2;
        StringBuilder sb = new StringBuilder(totalChars);
        for (int i = 0; i < totalChars; i++) {
            int high = compressed[i * 2] & 0xFF;
            int low = compressed[i * 2 + 1] & 0xFF;
            sb.append((char) ((high << 8) | low));
        }
        return decompress(sb.toString());
    }

    // =========================================================================
    // Internal Interfaces & Implementation
    // =========================================================================

    private interface CharProvider {
        char getChar(int a);
    }

    private interface IntProvider {
        int getInt(int index);
    }

    private static String compressInternal(String uncompressed, int bitsPerChar, CharProvider getCharFromInt) {
        int value;
        Map<String, Integer> contextDictionary = new HashMap<String, Integer>();
        Set<String> contextDictionaryToCreate = new HashSet<String>();
        String contextC;
        String contextWc;
        String contextW = "";
        int contextEnlargeIn = 2;
        int contextDictSize = 3;
        int contextNumBits = 2;
        StringBuilder contextData = new StringBuilder();
        int contextDataVal = 0;
        int contextDataPosition = 0;

        for (int ii = 0; ii < uncompressed.length(); ii++) {
            char charCode = uncompressed.charAt(ii);
            contextC = String.valueOf(charCode);
            if (!contextDictionary.containsKey(contextC)) {
                contextDictionary.put(contextC, contextDictSize++);
                contextDictionaryToCreate.add(contextC);
            }

            contextWc = contextW + contextC;
            if (contextDictionary.containsKey(contextWc)) {
                contextW = contextWc;
            } else {
                if (contextDictionaryToCreate.contains(contextW)) {
                    int wFirstCode = contextW.charAt(0);
                    if (wFirstCode < 256) {
                        for (int i = 0; i < contextNumBits; i++) {
                            contextDataVal = contextDataVal << 1;
                            if (contextDataPosition == bitsPerChar - 1) {
                                contextDataPosition = 0;
                                contextData.append(getCharFromInt.getChar(contextDataVal));
                                contextDataVal = 0;
                            } else {
                                contextDataPosition++;
                            }
                        }
                        value = wFirstCode;
                        for (int i = 0; i < 8; i++) {
                            contextDataVal = (contextDataVal << 1) | (value & 1);
                            if (contextDataPosition == bitsPerChar - 1) {
                                contextDataPosition = 0;
                                contextData.append(getCharFromInt.getChar(contextDataVal));
                                contextDataVal = 0;
                            } else {
                                contextDataPosition++;
                            }
                            value = value >>> 1;
                        }
                    } else {
                        value = 1;
                        for (int i = 0; i < contextNumBits; i++) {
                            contextDataVal = (contextDataVal << 1) | value;
                            if (contextDataPosition == bitsPerChar - 1) {
                                contextDataPosition = 0;
                                contextData.append(getCharFromInt.getChar(contextDataVal));
                                contextDataVal = 0;
                            } else {
                                contextDataPosition++;
                            }
                            value = 0;
                        }
                        value = wFirstCode;
                        for (int i = 0; i < 16; i++) {
                            contextDataVal = (contextDataVal << 1) | (value & 1);
                            if (contextDataPosition == bitsPerChar - 1) {
                                contextDataPosition = 0;
                                contextData.append(getCharFromInt.getChar(contextDataVal));
                                contextDataVal = 0;
                            } else {
                                contextDataPosition++;
                            }
                            value = value >>> 1;
                        }
                    }
                    contextEnlargeIn--;
                    if (contextEnlargeIn == 0) {
                        contextEnlargeIn = 1 << contextNumBits;
                        contextNumBits++;
                    }
                    contextDictionaryToCreate.remove(contextW);
                } else {
                    value = contextDictionary.get(contextW);
                    for (int i = 0; i < contextNumBits; i++) {
                        contextDataVal = (contextDataVal << 1) | (value & 1);
                        if (contextDataPosition == bitsPerChar - 1) {
                            contextDataPosition = 0;
                            contextData.append(getCharFromInt.getChar(contextDataVal));
                            contextDataVal = 0;
                        } else {
                            contextDataPosition++;
                        }
                        value = value >>> 1;
                    }
                }
                contextEnlargeIn--;
                if (contextEnlargeIn == 0) {
                    contextEnlargeIn = 1 << contextNumBits;
                    contextNumBits++;
                }
                contextDictionary.put(contextWc, contextDictSize++);
                contextW = contextC;
            }
        }

        if (!contextW.isEmpty()) {
            if (contextDictionaryToCreate.contains(contextW)) {
                int wFirstCode = contextW.charAt(0);
                if (wFirstCode < 256) {
                    for (int i = 0; i < contextNumBits; i++) {
                        contextDataVal = contextDataVal << 1;
                        if (contextDataPosition == bitsPerChar - 1) {
                            contextDataPosition = 0;
                            contextData.append(getCharFromInt.getChar(contextDataVal));
                            contextDataVal = 0;
                        } else {
                            contextDataPosition++;
                        }
                    }
                    value = wFirstCode;
                    for (int i = 0; i < 8; i++) {
                        contextDataVal = (contextDataVal << 1) | (value & 1);
                        if (contextDataPosition == bitsPerChar - 1) {
                            contextDataPosition = 0;
                            contextData.append(getCharFromInt.getChar(contextDataVal));
                            contextDataVal = 0;
                        } else {
                            contextDataPosition++;
                        }
                        value = value >>> 1;
                    }
                } else {
                    value = 1;
                    for (int i = 0; i < contextNumBits; i++) {
                        contextDataVal = (contextDataVal << 1) | value;
                        if (contextDataPosition == bitsPerChar - 1) {
                            contextDataPosition = 0;
                            contextData.append(getCharFromInt.getChar(contextDataVal));
                            contextDataVal = 0;
                        } else {
                            contextDataPosition++;
                        }
                        value = 0;
                    }
                    value = wFirstCode;
                    for (int i = 0; i < 16; i++) {
                        contextDataVal = (contextDataVal << 1) | (value & 1);
                        if (contextDataPosition == bitsPerChar - 1) {
                            contextDataPosition = 0;
                            contextData.append(getCharFromInt.getChar(contextDataVal));
                            contextDataVal = 0;
                        } else {
                            contextDataPosition++;
                        }
                        value = value >>> 1;
                    }
                }
                contextEnlargeIn--;
                if (contextEnlargeIn == 0) {
                    contextEnlargeIn = 1 << contextNumBits;
                    contextNumBits++;
                }
                contextDictionaryToCreate.remove(contextW);
            } else {
                value = contextDictionary.get(contextW);
                for (int i = 0; i < contextNumBits; i++) {
                    contextDataVal = (contextDataVal << 1) | (value & 1);
                    if (contextDataPosition == bitsPerChar - 1) {
                        contextDataPosition = 0;
                        contextData.append(getCharFromInt.getChar(contextDataVal));
                        contextDataVal = 0;
                    } else {
                        contextDataPosition++;
                    }
                    value = value >>> 1;
                }
            }
            contextEnlargeIn--;
            if (contextEnlargeIn == 0) {
                contextEnlargeIn = 1 << contextNumBits;
                contextNumBits++;
            }
        }

        // End of stream marker (2)
        value = 2;
        for (int i = 0; i < contextNumBits; i++) {
            contextDataVal = (contextDataVal << 1) | (value & 1);
            if (contextDataPosition == bitsPerChar - 1) {
                contextDataPosition = 0;
                contextData.append(getCharFromInt.getChar(contextDataVal));
                contextDataVal = 0;
            } else {
                contextDataPosition++;
            }
            value = value >>> 1;
        }

        // Flush remaining bits
        while (true) {
            contextDataVal = contextDataVal << 1;
            if (contextDataPosition == bitsPerChar - 1) {
                contextData.append(getCharFromInt.getChar(contextDataVal));
                break;
            } else {
                contextDataPosition++;
            }
        }

        return contextData.toString();
    }

    private static String decompressInternal(int length, int resetValue, IntProvider getNextValue) {
        if (length == 0) return null;

        ArrayList<String> dictionary = new ArrayList<String>(128);
        dictionary.add("");
        dictionary.add("");
        dictionary.add("");

        int enlargeIn = 4;
        int dictSize = 4;
        int numBits = 3;
        String entry;
        StringBuilder result = new StringBuilder();
        String w;
        int bits;
        int resb;
        int maxpower;
        int power;
        int c;

        int dataVal = getNextValue.getInt(0);
        int dataPosition = resetValue;
        int dataIndex = 1;

        bits = 0;
        maxpower = 4;
        power = 1;
        while (power != maxpower) {
            resb = dataVal & dataPosition;
            dataPosition = dataPosition >>> 1;
            if (dataPosition == 0) {
                dataPosition = resetValue;
                dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex) : 0;
                dataIndex++;
            }
            if (resb > 0) bits |= power;
            power = power << 1;
        }

        int next = bits;
        String initialChar;
        switch (next) {
            case 0:
                bits = 0;
                maxpower = 256;
                power = 1;
                while (power != maxpower) {
                    resb = dataVal & dataPosition;
                    dataPosition = dataPosition >>> 1;
                    if (dataPosition == 0) {
                        dataPosition = resetValue;
                        dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex) : 0;
                        dataIndex++;
                    }
                    if (resb > 0) bits |= power;
                    power = power << 1;
                }
                initialChar = String.valueOf((char) bits);
                break;
            case 1:
                bits = 0;
                maxpower = 65536;
                power = 1;
                while (power != maxpower) {
                    resb = dataVal & dataPosition;
                    dataPosition = dataPosition >>> 1;
                    if (dataPosition == 0) {
                        dataPosition = resetValue;
                        dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex) : 0;
                        dataIndex++;
                    }
                    if (resb > 0) bits |= power;
                    power = power << 1;
                }
                initialChar = String.valueOf((char) bits);
                break;
            case 2:
                return "";
            default:
                return null;
        }

        dictionary.add(initialChar);
        w = initialChar;
        result.append(initialChar);

        while (true) {
            if (dataIndex > length) {
                return "";
            }

            bits = 0;
            maxpower = 1 << numBits;
            power = 1;
            while (power != maxpower) {
                resb = dataVal & dataPosition;
                dataPosition = dataPosition >>> 1;
                if (dataPosition == 0) {
                    dataPosition = resetValue;
                    dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex) : 0;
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
                    while (power != maxpower) {
                        resb = dataVal & dataPosition;
                        dataPosition = dataPosition >>> 1;
                        if (dataPosition == 0) {
                            dataPosition = resetValue;
                            dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex) : 0;
                            dataIndex++;
                        }
                        if (resb > 0) bits |= power;
                        power = power << 1;
                    }
                    dictionary.add(String.valueOf((char) bits));
                    c = dictSize++;
                    enlargeIn--;
                    break;
                case 1:
                    bits = 0;
                    maxpower = 65536;
                    power = 1;
                    while (power != maxpower) {
                        resb = dataVal & dataPosition;
                        dataPosition = dataPosition >>> 1;
                        if (dataPosition == 0) {
                            dataPosition = resetValue;
                            dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex) : 0;
                            dataIndex++;
                        }
                        if (resb > 0) bits |= power;
                        power = power << 1;
                    }
                    dictionary.add(String.valueOf((char) bits));
                    c = dictSize++;
                    enlargeIn--;
                    break;
                case 2:
                    return result.toString();
            }

            if (enlargeIn == 0) {
                enlargeIn = 1 << numBits;
                numBits++;
            }

            if (c < dictionary.size()) {
                entry = dictionary.get(c);
            } else if (c == dictSize) {
                entry = w + w.charAt(0);
            } else {
                return null;
            }

            result.append(entry);

            dictionary.add(w + entry.charAt(0));
            dictSize++;
            enlargeIn--;

            w = entry;

            if (enlargeIn == 0) {
                enlargeIn = 1 << numBits;
                numBits++;
            }
        }
    }
}
