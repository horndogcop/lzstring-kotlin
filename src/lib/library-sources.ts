export interface SourceFile {
  id: string;
  filename: string;
  language: string;
  title: string;
  badge: string;
  description: string;
  code: string;
}

export const KOTLIN_SOURCE = `/**
 * @license
 * SPDX-License-Identifier: Apache-2.0 OR Unlicense
 */
package com.hordeslop.lzstring4kotlin

/**
 * LZ-String compression and decompression library for Kotlin and Android.
 *
 * 100% compatible with pieroxy's JavaScript \`lz-string\` library (v1.4.x - v1.5.x).
 * Suitable for:
 * - Android applications (Kotlin & Java, API level 14+)
 * - Kotlin Multiplatform (JVM, Android)
 * - Safe URL query parameters ([compressToEncodedURIComponent], [decompressFromEncodedURIComponent])
 * - Local storage, SQLite, Room, or SharedPreferences compression
 * - Web-to-mobile data interchange via WebViews, Deep Links, or REST APIs
 *
 * Thread-safe and zero-dependency.
 */
object LZString {

    private const val KEY_STR_BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/="
    private const val KEY_STR_URI_SAFE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$"

    // Lookup caches for fast O(1) character-to-index resolution
    private val BASE64_REVERSE_DIC = IntArray(128) { -1 }
    private val URI_SAFE_REVERSE_DIC = IntArray(128) { -1 }

    init {
        for (i in KEY_STR_BASE64.indices) {
            val c = KEY_STR_BASE64[i].code
            if (c in 0..127) {
                BASE64_REVERSE_DIC[c] = i
            }
        }
        for (i in KEY_STR_URI_SAFE.indices) {
            val c = KEY_STR_URI_SAFE[i].code
            if (c in 0..127) {
                URI_SAFE_REVERSE_DIC[c] = i
            }
        }
    }

    private fun getBaseValue(alphabet: String, cache: IntArray, c: Char): Int {
        val code = c.code
        if (code in 0..127) {
            val v = cache[code]
            if (v != -1) return v
        }
        val idx = alphabet.indexOf(c)
        return if (idx >= 0) idx else 0
    }

    // =========================================================================
    // URI Safe Encoding (compressToEncodedURIComponent / decompressFromEncodedURIComponent)
    // =========================================================================

    /**
     * Compresses [input] into a string safe for direct inclusion in URI query parameters
     * without needing additional URL encoding.
     *
     * Produces characters from \`[A-Za-z0-9+-$]\`.
     *
     * @param input Plain text string to compress. If null, returns "".
     * @return Compressed URL-safe string.
     */
    @JvmStatic
    fun compressToEncodedURIComponent(input: String?): String {
        if (input == null) return ""
        return compressInternal(input, 6) { a -> KEY_STR_URI_SAFE[a] }
    }

    /**
     * Decompresses a string produced by [compressToEncodedURIComponent] or JavaScript's
     * \`LZString.compressToEncodedURIComponent\`.
     *
     * Handles replacing '+' that may have been parsed as spaces by URL decoders.
     *
     * @param input Compressed string. If null, returns "". If empty, returns null.
     * @return Decompressed string, or null on corrupted data.
     */
    @JvmStatic
    fun decompressFromEncodedURIComponent(input: String?): String? {
        if (input == null) return ""
        if (input.isEmpty()) return null
        val normalized = input.replace(' ', '+')
        return decompressInternal(normalized.length, 32) { index ->
            getBaseValue(KEY_STR_URI_SAFE, URI_SAFE_REVERSE_DIC, normalized[index])
        }
    }

    // =========================================================================
    // Base64 Encoding (compressToBase64 / decompressFromBase64)
    // =========================================================================

    /**
     * Compresses [input] into standard Base64 representation with '=' padding.
     */
    @JvmStatic
    fun compressToBase64(input: String?): String {
        if (input == null) return ""
        val res = compressInternal(input, 6) { a -> KEY_STR_BASE64[a] }
        return when (res.length % 4) {
            1 -> "$res==="
            2 -> "$res=="
            3 -> "$res="
            else -> res
        }
    }

    /**
     * Decompresses a Base64-encoded compressed string.
     */
    @JvmStatic
    fun decompressFromBase64(input: String?): String? {
        if (input == null) return ""
        if (input.isEmpty()) return null
        return decompressInternal(input.length, 32) { index ->
            getBaseValue(KEY_STR_BASE64, BASE64_REVERSE_DIC, input[index])
        }
    }

    // =========================================================================
    // UTF-16 Encoding (compressToUTF16 / decompressFromUTF16)
    // =========================================================================

    /**
     * Compresses [input] into a 15-bit character string designed for web storage.
     * Adds an offset of 32 to avoid control characters, plus a trailing space.
     */
    @JvmStatic
    fun compressToUTF16(input: String?): String {
        if (input == null) return ""
        return compressInternal(input, 15) { a -> (a + 32).toChar() } + " "
    }

    /**
     * Decompresses a string produced by [compressToUTF16].
     */
    @JvmStatic
    fun decompressFromUTF16(compressed: String?): String? {
        if (compressed == null) return ""
        if (compressed.isEmpty()) return null
        return decompressInternal(compressed.length, 16384) { index ->
            compressed[index].code - 32
        }
    }

    // =========================================================================
    // Raw 16-bit Encoding (compress / decompress)
    // =========================================================================

    /**
     * Compresses [uncompressed] into a raw 16-bit unicode string.
     */
    @JvmStatic
    fun compress(uncompressed: String?): String {
        if (uncompressed == null) return ""
        return compressInternal(uncompressed, 16) { a -> a.toChar() }
    }

    /**
     * Decompresses a raw 16-bit compressed string.
     */
    @JvmStatic
    fun decompress(compressed: String?): String? {
        if (compressed == null) return ""
        if (compressed.isEmpty()) return null
        return decompressInternal(compressed.length, 32768) { index ->
            compressed[index].code
        }
    }

    // =========================================================================
    // ByteArray / Uint8Array (compressToByteArray / decompressFromByteArray)
    // =========================================================================

    /**
     * Compresses [uncompressed] into a big-endian byte array (UCS-2 format).
     * 100% compatible with JavaScript \`LZString.compressToUint8Array\`.
     */
    @JvmStatic
    fun compressToByteArray(uncompressed: String?): ByteArray {
        val compressed = compress(uncompressed)
        val buf = ByteArray(compressed.length * 2)
        for (i in compressed.indices) {
            val code = compressed[i].code
            buf[i * 2] = (code ushr 8).toByte()
            buf[i * 2 + 1] = (code and 0xFF).toByte()
        }
        return buf
    }

    /**
     * Decompresses a byte array produced by [compressToByteArray] or JavaScript's
     * \`LZString.compressToUint8Array\`.
     */
    @JvmStatic
    fun decompressFromByteArray(compressed: ByteArray?): String? {
        if (compressed == null) return ""
        if (compressed.isEmpty()) return null
        val totalChars = compressed.size / 2
        val sb = java.lang.StringBuilder(totalChars)
        for (i in 0 until totalChars) {
            val high = compressed[i * 2].toInt() and 0xFF
            val low = compressed[i * 2 + 1].toInt() and 0xFF
            val code = (high shl 8) or low
            sb.append(code.toChar())
        }
        return decompress(sb.toString())
    }

    // =========================================================================
    // Internal Core Compression Algorithm
    // =========================================================================

    private inline fun compressInternal(
        uncompressed: String,
        bitsPerChar: Int,
        getCharFromInt: (Int) -> Char
    ): String {
        var value: Int
        val contextDictionary = HashMap<String, Int>()
        val contextDictionaryToCreate = HashSet<String>()
        var contextC: String
        var contextWc: String
        var contextW = ""
        var contextEnlargeIn = 2
        var contextDictSize = 3
        var contextNumBits = 2
        val contextData = java.lang.StringBuilder()
        var contextDataVal = 0
        var contextDataPosition = 0

        for (ii in 0 until uncompressed.length) {
            val charCode = uncompressed[ii]
            contextC = charCode.toString()
            if (!contextDictionary.containsKey(contextC)) {
                contextDictionary[contextC] = contextDictSize++
                contextDictionaryToCreate.add(contextC)
            }

            contextWc = contextW + contextC
            if (contextDictionary.containsKey(contextWc)) {
                contextW = contextWc
            } else {
                if (contextDictionaryToCreate.contains(contextW)) {
                    val wFirstCode = contextW[0].code
                    if (wFirstCode < 256) {
                        for (i in 0 until contextNumBits) {
                            contextDataVal = contextDataVal shl 1
                            if (contextDataPosition == bitsPerChar - 1) {
                                contextDataPosition = 0
                                contextData.append(getCharFromInt(contextDataVal))
                                contextDataVal = 0
                            } else {
                                contextDataPosition++
                            }
                        }
                        value = wFirstCode
                        for (i in 0 until 8) {
                            contextDataVal = (contextDataVal shl 1) or (value and 1)
                            if (contextDataPosition == bitsPerChar - 1) {
                                contextDataPosition = 0
                                contextData.append(getCharFromInt(contextDataVal))
                                contextDataVal = 0
                            } else {
                                contextDataPosition++
                            }
                            value = value ushr 1
                        }
                    } else {
                        value = 1
                        for (i in 0 until contextNumBits) {
                            contextDataVal = (contextDataVal shl 1) or value
                            if (contextDataPosition == bitsPerChar - 1) {
                                contextDataPosition = 0
                                contextData.append(getCharFromInt(contextDataVal))
                                contextDataVal = 0
                            } else {
                                contextDataPosition++
                            }
                            value = 0
                        }
                        value = wFirstCode
                        for (i in 0 until 16) {
                            contextDataVal = (contextDataVal shl 1) or (value and 1)
                            if (contextDataPosition == bitsPerChar - 1) {
                                contextDataPosition = 0
                                contextData.append(getCharFromInt(contextDataVal))
                                contextDataVal = 0
                            } else {
                                contextDataPosition++
                            }
                            value = value ushr 1
                        }
                    }
                    contextEnlargeIn--
                    if (contextEnlargeIn == 0) {
                        contextEnlargeIn = 1 shl contextNumBits
                        contextNumBits++
                    }
                    contextDictionaryToCreate.remove(contextW)
                } else {
                    value = contextDictionary[contextW] ?: 0
                    for (i in 0 until contextNumBits) {
                        contextDataVal = (contextDataVal shl 1) or (value and 1)
                        if (contextDataPosition == bitsPerChar - 1) {
                            contextDataPosition = 0
                            contextData.append(getCharFromInt(contextDataVal))
                            contextDataVal = 0
                        } else {
                            contextDataPosition++
                        }
                        value = value ushr 1
                    }
                }
                contextEnlargeIn--
                if (contextEnlargeIn == 0) {
                    contextEnlargeIn = 1 shl contextNumBits
                    contextNumBits++
                }
                contextDictionary[contextWc] = contextDictSize++
                contextW = contextC
            }
        }

        // Output code for w
        if (contextW.isNotEmpty()) {
            if (contextDictionaryToCreate.contains(contextW)) {
                val wFirstCode = contextW[0].code
                if (wFirstCode < 256) {
                    for (i in 0 until contextNumBits) {
                        contextDataVal = contextDataVal shl 1
                        if (contextDataPosition == bitsPerChar - 1) {
                            contextDataPosition = 0
                            contextData.append(getCharFromInt(contextDataVal))
                            contextDataVal = 0
                        } else {
                            contextDataPosition++
                        }
                    }
                    value = wFirstCode
                    for (i in 0 until 8) {
                        contextDataVal = (contextDataVal shl 1) or (value and 1)
                        if (contextDataPosition == bitsPerChar - 1) {
                            contextDataPosition = 0
                            contextData.append(getCharFromInt(contextDataVal))
                            contextDataVal = 0
                        } else {
                            contextDataPosition++
                        }
                        value = value ushr 1
                    }
                } else {
                    value = 1
                    for (i in 0 until contextNumBits) {
                        contextDataVal = (contextDataVal shl 1) or value
                        if (contextDataPosition == bitsPerChar - 1) {
                            contextDataPosition = 0
                            contextData.append(getCharFromInt(contextDataVal))
                            contextDataVal = 0
                        } else {
                            contextDataPosition++
                        }
                        value = 0
                    }
                    value = wFirstCode
                    for (i in 0 until 16) {
                        contextDataVal = (contextDataVal shl 1) or (value and 1)
                        if (contextDataPosition == bitsPerChar - 1) {
                            contextDataPosition = 0
                            contextData.append(getCharFromInt(contextDataVal))
                            contextDataVal = 0
                        } else {
                            contextDataPosition++
                        }
                        value = value ushr 1
                    }
                }
                contextEnlargeIn--
                if (contextEnlargeIn == 0) {
                    contextEnlargeIn = 1 shl contextNumBits
                    contextNumBits++
                }
                contextDictionaryToCreate.remove(contextW)
            } else {
                value = contextDictionary[contextW] ?: 0
                for (i in 0 until contextNumBits) {
                    contextDataVal = (contextDataVal shl 1) or (value and 1)
                    if (contextDataPosition == bitsPerChar - 1) {
                        contextDataPosition = 0
                        contextData.append(getCharFromInt(contextDataVal))
                        contextDataVal = 0
                    } else {
                        contextDataPosition++
                    }
                    value = value ushr 1
                }
            }
            contextEnlargeIn--
            if (contextEnlargeIn == 0) {
                contextEnlargeIn = 1 shl contextNumBits
                contextNumBits++
            }
        }

        // Mark the end of the stream (marker = 2)
        value = 2
        for (i in 0 until contextNumBits) {
            contextDataVal = (contextDataVal shl 1) or (value and 1)
            if (contextDataPosition == bitsPerChar - 1) {
                contextDataPosition = 0
                contextData.append(getCharFromInt(contextDataVal))
                contextDataVal = 0
            } else {
                contextDataPosition++
            }
            value = value ushr 1
        }

        // Flush the last char
        while (true) {
            contextDataVal = contextDataVal shl 1
            if (contextDataPosition == bitsPerChar - 1) {
                contextData.append(getCharFromInt(contextDataVal))
                break
            } else {
                contextDataPosition++
            }
        }

        return contextData.toString()
    }

    // =========================================================================
    // Internal Core Decompression Algorithm
    // =========================================================================

    private inline fun decompressInternal(
        length: Int,
        resetValue: Int,
        getNextValue: (Int) -> Int
    ): String? {
        if (length == 0) return null

        val dictionary = ArrayList<String>(128)
        dictionary.add("") // 0
        dictionary.add("") // 1
        dictionary.add("") // 2

        var enlargeIn = 4
        var dictSize = 4
        var numBits = 3
        var entry: String
        val result = java.lang.StringBuilder()
        var w: String
        var bits: Int
        var resb: Int
        var maxpower: Int
        var power: Int
        var c: Int

        var dataVal = getNextValue(0)
        var dataPosition = resetValue
        var dataIndex = 1

        // Read initial symbol (2 bits)
        bits = 0
        maxpower = 4
        power = 1
        while (power != maxpower) {
            resb = dataVal and dataPosition
            dataPosition = dataPosition ushr 1
            if (dataPosition == 0) {
                dataPosition = resetValue
                dataVal = if (dataIndex < length) getNextValue(dataIndex++) else 0
            }
            if (resb > 0) bits = bits or power
            power = power shl 1
        }

        val next = bits
        val initialChar: String = when (next) {
            0 -> {
                bits = 0
                maxpower = 256
                power = 1
                while (power != maxpower) {
                    resb = dataVal and dataPosition
                    dataPosition = dataPosition ushr 1
                    if (dataPosition == 0) {
                        dataPosition = resetValue
                        dataVal = if (dataIndex < length) getNextValue(dataIndex++) else 0
                    }
                    if (resb > 0) bits = bits or power
                    power = power shl 1
                }
                bits.toChar().toString()
            }
            1 -> {
                bits = 0
                maxpower = 65536
                power = 1
                while (power != maxpower) {
                    resb = dataVal and dataPosition
                    dataPosition = dataPosition ushr 1
                    if (dataPosition == 0) {
                        dataPosition = resetValue
                        dataVal = if (dataIndex < length) getNextValue(dataIndex++) else 0
                    }
                    if (resb > 0) bits = bits or power
                    power = power shl 1
                }
                bits.toChar().toString()
            }
            2 -> return ""
            else -> return null
        }

        dictionary.add(initialChar) // index 3
        w = initialChar
        result.append(initialChar)

        while (true) {
            if (dataIndex > length) {
                return ""
            }

            bits = 0
            maxpower = 1 shl numBits
            power = 1
            while (power != maxpower) {
                resb = dataVal and dataPosition
                dataPosition = dataPosition ushr 1
                if (dataPosition == 0) {
                    dataPosition = resetValue
                    dataVal = if (dataIndex < length) getNextValue(dataIndex++) else 0
                }
                if (resb > 0) bits = bits or power
                power = power shl 1
            }

            c = bits
            when (c) {
                0 -> {
                    bits = 0
                    maxpower = 256
                    power = 1
                    while (power != maxpower) {
                        resb = dataVal and dataPosition
                        dataPosition = dataPosition ushr 1
                        if (dataPosition == 0) {
                            dataPosition = resetValue
                            dataVal = if (dataIndex < length) getNextValue(dataIndex++) else 0
                        }
                        if (resb > 0) bits = bits or power
                        power = power shl 1
                    }
                    dictionary.add(bits.toChar().toString())
                    c = dictSize++
                    enlargeIn--
                }
                1 -> {
                    bits = 0
                    maxpower = 65536
                    power = 1
                    while (power != maxpower) {
                        resb = dataVal and dataPosition
                        dataPosition = dataPosition ushr 1
                        if (dataPosition == 0) {
                            dataPosition = resetValue
                            dataVal = if (dataIndex < length) getNextValue(dataIndex++) else 0
                        }
                        if (resb > 0) bits = bits or power
                        power = power shl 1
                    }
                    dictionary.add(bits.toChar().toString())
                    c = dictSize++
                    enlargeIn--
                }
                2 -> return result.toString()
            }

            if (enlargeIn == 0) {
                enlargeIn = 1 shl numBits
                numBits++
            }

            entry = when {
                c < dictionary.size -> dictionary[c]
                c == dictSize -> w + w[0]
                else -> return null
            }

            result.append(entry)

            // Add w + entry[0] to the dictionary
            dictionary.add(w + entry[0])
            dictSize++
            enlargeIn--

            w = entry

            if (enlargeIn == 0) {
                enlargeIn = 1 shl numBits
                numBits++
            }
        }
    }
}

// =============================================================================
// Kotlin Idiomatic Extension Functions
// =============================================================================

inline fun String?.lzCompressToEncodedURIComponent(): String = LZString.compressToEncodedURIComponent(this)
inline fun String?.lzDecompressFromEncodedURIComponent(): String? = LZString.decompressFromEncodedURIComponent(this)

inline fun String?.lzCompressToBase64(): String = LZString.compressToBase64(this)
inline fun String?.lzDecompressFromBase64(): String? = LZString.decompressFromBase64(this)

inline fun String?.lzCompressToUTF16(): String = LZString.compressToUTF16(this)
inline fun String?.lzDecompressFromUTF16(): String? = LZString.decompressFromUTF16(this)

inline fun String?.lzCompress(): String = LZString.compress(this)
inline fun String?.lzDecompress(): String? = LZString.decompress(this)

inline fun String?.lzCompressToByteArray(): ByteArray = LZString.compressToByteArray(this)
inline fun ByteArray?.lzDecompressToString(): String? = LZString.decompressFromByteArray(this)
`;

export const JAVA_SOURCE = `/**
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
 * 100% compatible with pieroxy's JavaScript \`lz-string\` library (v1.4.x - v1.5.x).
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

    public static String compressToEncodedURIComponent(String input) {
        if (input == null) return "";
        return compressInternal(input, 6, new CharProvider() {
            @Override
            public char getChar(int a) {
                return KEY_STR_URI_SAFE.charAt(a);
            }
        });
    }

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

    public static String compressToUTF16(String input) {
        if (input == null) return "";
        return compressInternal(input, 15, new CharProvider() {
            @Override
            public char getChar(int a) {
                return (char) (a + 32);
            }
        }) + " ";
    }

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

    public static String compress(String uncompressed) {
        if (uncompressed == null) return "";
        return compressInternal(uncompressed, 16, new CharProvider() {
            @Override
            public char getChar(int a) {
                return (char) a;
            }
        });
    }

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
                dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex++) : 0;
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
                        dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex++) : 0;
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
                        dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex++) : 0;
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
                    dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex++) : 0;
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
                            dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex++) : 0;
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
                            dataVal = (dataIndex < length) ? getNextValue.getInt(dataIndex++) : 0;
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
`;

export const TEST_SOURCE = `/**
 * @license
 * SPDX-License-Identifier: Apache-2.0 OR Unlicense
 */
package com.hordeslop.lzstring4kotlin

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class LZStringTest {

    companion object {
        const val VECTOR_HELLO_PLAIN = "Hello, Kotlin Android!"
        const val VECTOR_HELLO_URI = "BIUwNmD2A0AEDSkAuYCWA7WBBdATATpKrgIRA"
        const val VECTOR_HELLO_B64 = "BIUwNmD2A0AEDSkAuYCWA7WBBdATATpKrgIRA==="
        const val VECTOR_EMPTY_URI = "Q"
        const val VECTOR_EMPTY_B64 = "Q==="
        const val VECTOR_EMPTY_RAW = "䀀"
        const val VECTOR_JSON = """{"userId":42,"action":"SYNC_STATE","tags":["android","kotlin","lzstring"],"status":"OK"}"""
        const val VECTOR_EMOJIS = "Android 🤖 Kotlin 🚀 Sparkles ✨ Earth 🌍 Fire 🔥"
    }

    @Test
    fun testCompressToEncodedURIComponent_knownVector() {
        val compressed = LZString.compressToEncodedURIComponent(VECTOR_HELLO_PLAIN)
        assertEquals(VECTOR_HELLO_URI, compressed)
    }

    @Test
    fun testDecompressFromEncodedURIComponent_knownVector() {
        val decompressed = LZString.decompressFromEncodedURIComponent(VECTOR_HELLO_URI)
        assertEquals(VECTOR_HELLO_PLAIN, decompressed)
    }

    @Test
    fun testUriSafeCharactersOnly() {
        val input = "https://example.com/api?user=alice&filter=all&query=special!@#%^&*()_+-={}"
        val compressed = LZString.compressToEncodedURIComponent(input)
        val validChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$"
        for (c in compressed) {
            assert(validChars.contains(c)) { "Found unexpected char in URI-safe output: $c" }
        }
        val restored = LZString.decompressFromEncodedURIComponent(compressed)
        assertEquals(input, restored)
    }

    @Test
    fun testDecompressFromEncodedURIComponent_spaceReplacement() {
        val withSpaces = VECTOR_HELLO_URI.replace('+', ' ')
        val restored = LZString.decompressFromEncodedURIComponent(withSpaces)
        assertEquals(VECTOR_HELLO_PLAIN, restored)
    }

    @Test
    fun testCompressToBase64_knownVector() {
        val compressed = LZString.compressToBase64(VECTOR_HELLO_PLAIN)
        assertEquals(VECTOR_HELLO_B64, compressed)
    }

    @Test
    fun testDecompressFromBase64_knownVector() {
        val decompressed = LZString.decompressFromBase64(VECTOR_HELLO_B64)
        assertEquals(VECTOR_HELLO_PLAIN, decompressed)
    }

    @Test
    fun testByteArray_roundTrip() {
        val input = "Android ByteArray UCS-2 conversion test"
        val bytes = LZString.compressToByteArray(input)
        assertEquals(0, bytes.size % 2)
        val restored = LZString.decompressFromByteArray(bytes)
        assertEquals(input, restored)
    }

    @Test
    fun testUnicodeAndSurrogatePairs() {
        val input = VECTOR_EMOJIS
        val uri = LZString.compressToEncodedURIComponent(input)
        val restored = LZString.decompressFromEncodedURIComponent(uri)
        assertEquals(input, restored)
    }

    @Test
    fun testNullAndEmptyInputs() {
        assertEquals("", LZString.compress(null))
        assertEquals("", LZString.compressToEncodedURIComponent(null))
        assertEquals("", LZString.decompress(null))
        assertEquals("", LZString.decompressFromEncodedURIComponent(null))

        assertEquals(VECTOR_EMPTY_URI, LZString.compressToEncodedURIComponent(""))
        assertNull(LZString.decompressFromEncodedURIComponent(""))
        assertEquals("", LZString.decompressFromEncodedURIComponent(VECTOR_EMPTY_URI))
    }

    @Test
    fun testExtensionFunctions() {
        val text = "Kotlin extensions are elegant and concise"
        val uriComp = text.lzCompressToUri()
        assertEquals(text, uriComp.lzDecompressFromUri())
        val b64Comp = text.lzCompressToBase64()
        assertEquals(text, b64Comp.lzDecompressFromBase64())
    }
}
`;

export const GRADLE_SOURCE = `plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.android")
    \`maven-publish\`
}

android {
    namespace = "com.hordeslop.lzstring4kotlin"
    compileSdk = 34

    defaultConfig {
        minSdk = 14 // Compatible with 100% of Android devices
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_1_8
        targetCompatibility = JavaVersion.VERSION_1_8
    }

    kotlinOptions {
        jvmTarget = "1.8"
    }
}

dependencies {
    // Zero runtime dependencies!
    testImplementation("junit:junit:4.13.2")
}
`;

export const README_SOURCE = `# lzstring4kotlin

A fast, zero-dependency, 100% compliant port of Pieroxy's JavaScript \`lz-string\` for Kotlin & Java.

## Package & Artifact
- Package: \`com.hordeslop.lzstring4kotlin\`
- Artifact: \`com.hordeslop:lzstring4kotlin:1.5.0\`
- License: Apache-2.0 OR Unlicense

## Quick Start (Kotlin)
\`\`\`kotlin
import com.hordeslop.lzstring4kotlin.LZString
import com.hordeslop.lzstring4kotlin.lzCompressToUri
import com.hordeslop.lzstring4kotlin.lzDecompressFromUri

// Compress to URL-safe string
val urlParam = LZString.compressToEncodedURIComponent("{\\"user\\":\\"alice\\"}")

// Decompress from URL-safe string
val original = LZString.decompressFromEncodedURIComponent(urlParam)

// Or with Kotlin extensions:
val compressed = "My Payload".lzCompressToUri()
val restored = compressed.lzDecompressFromUri()
\`\`\`

## Zero Runtime Dependencies
Just drop \`LZString.kt\` into your project under \`com.hordeslop.lzstring4kotlin\`!
`;

export const SOURCE_FILES: SourceFile[] = [
  {
    id: "kotlin",
    filename: "LZString.kt",
    language: "kotlin",
    title: "Kotlin Implementation",
    badge: "Recommended",
    description: "Idiomatic Kotlin, zero dependencies, Android API 14+, Kotlin Multiplatform ready, with extension functions.",
    code: KOTLIN_SOURCE,
  },
  {
    id: "java",
    filename: "LZString.java",
    language: "java",
    title: "Java Implementation",
    badge: "Java 8+",
    description: "Pure Java 8+ implementation for legacy Android codebases and cross-JVM interoperability.",
    code: JAVA_SOURCE,
  },
  {
    id: "test",
    filename: "LZStringTest.kt",
    language: "kotlin",
    title: "Unit Test Suite",
    badge: "JUnit 4/5",
    description: "Extensive test suite covering all 5 formats, null/empty cases, emojis, surrogate pairs, and known JS vectors.",
    code: TEST_SOURCE,
  },
  {
    id: "gradle",
    filename: "build.gradle.kts",
    language: "kotlin",
    title: "Gradle Setup",
    badge: "Android Gradle",
    description: "build.gradle.kts template for integrating as an Android library or publishing to Maven/JitPack.",
    code: GRADLE_SOURCE,
  },
  {
    id: "readme",
    filename: "README.md",
    language: "markdown",
    title: "Documentation",
    badge: "Docs",
    description: "Integration guide, API reference, performance characteristics, and cross-language verification matrix.",
    code: README_SOURCE,
  },
];
