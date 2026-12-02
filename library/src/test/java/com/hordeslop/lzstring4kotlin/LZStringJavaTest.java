/**
 * @license
 * SPDX-License-Identifier: Apache-2.0 OR Unlicense
 */
package com.hordeslop.lzstring4kotlin;

import org.junit.Assert;
import org.junit.Test;

/**
 * Java unit tests verifying full Java 8+ compatibility and JVM 21 execution.
 */
public class LZStringJavaTest {

    private static final String HELLO_PLAIN = "Hello, Kotlin Android!";
    private static final String HELLO_URI = "BIUwNmD2A0AEDSkAuYCWA7WBBdATATpKrgIRA";
    private static final String HELLO_B64 = "BIUwNmD2A0AEDSkAuYCWA7WBBdATATpKrgIRA===";

    @Test
    public void testCompressToEncodedURIComponent() {
        String compressed = LZString.compressToEncodedURIComponent(HELLO_PLAIN);
        Assert.assertEquals(HELLO_URI, compressed);

        String decompressed = LZString.decompressFromEncodedURIComponent(HELLO_URI);
        Assert.assertEquals(HELLO_PLAIN, decompressed);
    }

    @Test
    public void testCompressToBase64() {
        String compressed = LZString.compressToBase64(HELLO_PLAIN);
        Assert.assertEquals(HELLO_B64, compressed);

        String decompressed = LZString.decompressFromBase64(HELLO_B64);
        Assert.assertEquals(HELLO_PLAIN, decompressed);
    }

    @Test
    public void testCompressToUTF16() {
        String compressed = LZString.compressToUTF16(HELLO_PLAIN);
        Assert.assertTrue(compressed.endsWith(" "));

        String decompressed = LZString.decompressFromUTF16(compressed);
        Assert.assertEquals(HELLO_PLAIN, decompressed);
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
    }

    @Test
    public void testSpaceNormalizationInUriDecoding() {
        String withSpaces = HELLO_URI.replace('+', ' ');
        String restored = LZString.decompressFromEncodedURIComponent(withSpaces);
        Assert.assertEquals(HELLO_PLAIN, restored);
    }
}
