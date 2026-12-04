/**
 * @license
 * SPDX-License-Identifier: Apache-2.0 OR Unlicense
 */
package com.hordeslop.lzstring4kotlin;

import org.junit.Assert;
import org.junit.Test;

/**
 * Verifies Java interoperability against the Kotlin [LZString] implementation via @JvmStatic methods.
 */
public class LZStringKotlinInteropTest {

    private static final String HELLO_PLAIN = "Hello, Kotlin Android!";
    private static final String HELLO_URI = "BIUwNmD2A0AEDSkAuYCWA7WBBdATATpKrgIRA";
    private static final String HELLO_B64 = "BIUwNmD2A0AEDSkAuYCWA7WBBdATATpKrgIRA===";

    @Test
    public void testJavaCallingKotlinStaticMethods() {
        Assert.assertEquals(HELLO_URI, LZString.compressToEncodedURIComponent(HELLO_PLAIN));
        Assert.assertEquals(HELLO_PLAIN, LZString.decompressFromEncodedURIComponent(HELLO_URI));

        Assert.assertEquals(HELLO_B64, LZString.compressToBase64(HELLO_PLAIN));
        Assert.assertEquals(HELLO_PLAIN, LZString.decompressFromBase64(HELLO_B64));

        String utf16 = LZString.compressToUTF16(HELLO_PLAIN);
        Assert.assertEquals(HELLO_PLAIN, LZString.decompressFromUTF16(utf16));

        String raw = LZString.compress(HELLO_PLAIN);
        Assert.assertEquals(HELLO_PLAIN, LZString.decompress(raw));

        byte[] bytes = LZString.compressToByteArray(HELLO_PLAIN);
        Assert.assertEquals(HELLO_PLAIN, LZString.decompressFromByteArray(bytes));
    }

    @Test
    public void testJavaNullAndEmptyInterop() {
        Assert.assertEquals("", LZString.compressToEncodedURIComponent(null));
        Assert.assertEquals("", LZString.decompressFromEncodedURIComponent(null));
        Assert.assertNull(LZString.decompressFromEncodedURIComponent(""));
        Assert.assertEquals("", LZString.decompressFromByteArray(null));
        Assert.assertNull(LZString.decompressFromByteArray(new byte[0]));
    }
}
