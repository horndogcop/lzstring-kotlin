/**
 * @license
 * SPDX-License-Identifier: Apache-2.0 OR Unlicense
 */
package com.hordeslop.lzstring4kotlin;

import org.junit.Assert;
import org.junit.Test;

/**
 * Comprehensive Java unit test suite verifying full Java 8+ compatibility and JVM 21 execution
 * for the standalone Java implementation of LZString.
 */
public class LZStringJavaTest {

    private static final String HELLO_PLAIN = "Hello, Kotlin Android!";
    private static final String HELLO_URI = "BIUwNmD2A0AEDSkAuYCWA7WBBdATATpKrgIRA";
    private static final String HELLO_B64 = "BIUwNmD2A0AEDSkAuYCWA7WBBdATATpKrgIRA===";
    private static final String JSON_VECTOR = "{\"userId\":42,\"action\":\"SYNC_STATE\",\"tags\":[\"android\",\"kotlin\",\"lzstring\"],\"status\":\"OK\"}";
    private static final String EMOJI_VECTOR = "Android 🤖 Kotlin 🚀 Sparkles ✨ Earth 🌍 Fire 🔥";

    @Test
    public void testCompressToEncodedURIComponent() {
        String compressed = LZString.compressToEncodedURIComponent(HELLO_PLAIN);
        Assert.assertEquals(HELLO_URI, compressed);

        String decompressed = LZString.decompressFromEncodedURIComponent(HELLO_URI);
        Assert.assertEquals(HELLO_PLAIN, decompressed);
    }

    @Test
    public void testUriSafeAlphabetOnly() {
        String input = "https://example.com/api?user=alice&filter=all&query=special!@#%^&*()_+-={}";
        String compressed = LZString.compressToEncodedURIComponent(input);
        String validChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$";
        for (int i = 0; i < compressed.length(); i++) {
            Assert.assertTrue("Unexpected char: " + compressed.charAt(i), validChars.indexOf(compressed.charAt(i)) >= 0);
        }
        Assert.assertEquals(input, LZString.decompressFromEncodedURIComponent(compressed));
    }

    @Test
    public void testCompressToBase64AndPadding() {
        String compressed = LZString.compressToBase64(HELLO_PLAIN);
        Assert.assertEquals(HELLO_B64, compressed);
        Assert.assertEquals(HELLO_PLAIN, LZString.decompressFromBase64(HELLO_B64));

        String[] inputs = {"A", "AB", "ABC", "ABCD", "Hello World", "Testing Base64 padding behavior"};
        for (String s : inputs) {
            String b64 = LZString.compressToBase64(s);
            Assert.assertEquals(0, b64.length() % 4);
            Assert.assertEquals(s, LZString.decompressFromBase64(b64));
        }
    }

    @Test
    public void testCompressToUTF16() {
        String[] inputs = {"Hello UTF-16", EMOJI_VECTOR, JSON_VECTOR};
        for (String s : inputs) {
            String compressed = LZString.compressToUTF16(s);
            Assert.assertTrue(compressed.endsWith(" "));
            Assert.assertEquals(s, LZString.decompressFromUTF16(compressed));
        }
    }

    @Test
    public void testCompressRaw() {
        String compressed = LZString.compress(HELLO_PLAIN);
        String decompressed = LZString.decompress(compressed);
        Assert.assertEquals(HELLO_PLAIN, decompressed);
    }

    @Test
    public void testCompressToByteArray() {
        byte[] bytes = LZString.compressToByteArray(HELLO_PLAIN);
        Assert.assertTrue(bytes.length > 0);
        Assert.assertEquals(0, bytes.length % 2);

        String decompressed = LZString.decompressFromByteArray(bytes);
        Assert.assertEquals(HELLO_PLAIN, decompressed);

        byte[] emptyBytes = LZString.compressToByteArray("");
        Assert.assertArrayEquals(new byte[]{0x40, 0x00}, emptyBytes);
        Assert.assertEquals("", LZString.decompressFromByteArray(emptyBytes));
    }

    @Test
    public void testUnicodeMultilingualAndJson() {
        String multilingual = "English, 中文, 日本語, 한국어, Русский, العربية, Deutsch";
        Assert.assertEquals(multilingual, LZString.decompressFromEncodedURIComponent(LZString.compressToEncodedURIComponent(multilingual)));
        Assert.assertEquals(EMOJI_VECTOR, LZString.decompressFromEncodedURIComponent(LZString.compressToEncodedURIComponent(EMOJI_VECTOR)));
        Assert.assertEquals(JSON_VECTOR, LZString.decompressFromEncodedURIComponent(LZString.compressToEncodedURIComponent(JSON_VECTOR)));
    }

    @Test
    public void testRepetitiveCompressionEfficiency() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 100; i++) {
            sb.append("ABCDEF123456");
        }
        String repeated = sb.toString();
        String compressed = LZString.compressToEncodedURIComponent(repeated);
        Assert.assertTrue(compressed.length() < repeated.length() / 5);
        Assert.assertEquals(repeated, LZString.decompressFromEncodedURIComponent(compressed));
    }

    @Test
    public void testNullAndEmptyInputs() {
        Assert.assertEquals("", LZString.compress(null));
        Assert.assertEquals("", LZString.compressToEncodedURIComponent(null));
        Assert.assertEquals("", LZString.compressToBase64(null));
        Assert.assertEquals("", LZString.compressToUTF16(null));
        Assert.assertEquals(0, LZString.compressToByteArray(null).length);

        Assert.assertEquals("", LZString.decompress(null));
        Assert.assertEquals("", LZString.decompressFromEncodedURIComponent(null));
        Assert.assertEquals("", LZString.decompressFromBase64(null));
        Assert.assertEquals("", LZString.decompressFromUTF16(null));
        Assert.assertEquals("", LZString.decompressFromByteArray(null));

        Assert.assertEquals("Q", LZString.compressToEncodedURIComponent(""));
        Assert.assertEquals("Q===", LZString.compressToBase64(""));
        Assert.assertEquals("䀀", LZString.compress(""));

        Assert.assertNull(LZString.decompress(""));
        Assert.assertNull(LZString.decompressFromEncodedURIComponent(""));
        Assert.assertNull(LZString.decompressFromBase64(""));
        Assert.assertNull(LZString.decompressFromUTF16(""));
        Assert.assertNull(LZString.decompressFromByteArray(new byte[0]));

        Assert.assertEquals("", LZString.decompressFromEncodedURIComponent("Q"));
        Assert.assertEquals("", LZString.decompressFromBase64("Q==="));
        Assert.assertEquals("", LZString.decompress("䀀"));
    }

    @Test
    public void testSpaceNormalizationAndInvalidInputs() {
        String withSpaces = HELLO_URI.replace('+', ' ');
        String restored = LZString.decompressFromEncodedURIComponent(withSpaces);
        Assert.assertEquals(HELLO_PLAIN, restored);

        Assert.assertNull(LZString.decompressFromBase64("invalid!@#$"));
        Assert.assertEquals("", LZString.decompressFromEncodedURIComponent("???"));
        Assert.assertEquals("", LZString.decompress(" "));
        Assert.assertEquals("", LZString.decompressFromUTF16(" "));
        Assert.assertEquals("", LZString.decompressFromEncodedURIComponent("BIU"));
        Assert.assertEquals("", LZString.decompressFromBase64("BIU"));
        Assert.assertEquals("", LZString.decompress("a"));
    }
}
