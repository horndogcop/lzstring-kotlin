# lzstring4kotlin

A fast, zero-dependency compression and decompression library for Kotlin and Android.

Implements full bit-for-bit compatibility with Pieroxy's JavaScript `lz-string` library (v1.4.x - v1.5.x).

## Package Information
- **Package**: `com.hordeslop.lzstring4kotlin`
- **Artifact**: `com.hordeslop:lzstring4kotlin:1.5.0`
- **Target**: Android (API 14+) / Kotlin Multiplatform (JVM/Android)
- **License**: Dual-licensed under Apache-2.0 OR Unlicense

---

## Supported Methods

| Operation | Kotlin Function | JavaScript Equivalent |
|---|---|---|
| URI Component | `LZString.compressToEncodedURIComponent(s)` | `LZString.compressToEncodedURIComponent(s)` |
| URI Decompress | `LZString.decompressFromEncodedURIComponent(s)` | `LZString.decompressFromEncodedURIComponent(s)` |
| Base64 | `LZString.compressToBase64(s)` | `LZString.compressToBase64(s)` |
| Base64 Decompress | `LZString.decompressFromBase64(s)` | `LZString.decompressFromBase64(s)` |
| UTF-16 | `LZString.compressToUTF16(s)` | `LZString.compressToUTF16(s)` |
| UTF-16 Decompress | `LZString.decompressFromUTF16(s)` | `LZString.decompressFromUTF16(s)` |
| Raw 16-bit | `LZString.compress(s)` | `LZString.compress(s)` |
| Raw Decompress | `LZString.decompress(s)` | `LZString.decompress(s)` |
| Byte Array | `LZString.compressToByteArray(s)` | `LZString.compressToUint8Array(s)` |
| Byte Array Decompress | `LZString.decompressFromByteArray(bytes)` | `LZString.decompressFromUint8Array(buf)` |

---

## Kotlin Usage

```kotlin
import com.hordeslop.lzstring4kotlin.LZString
import com.hordeslop.lzstring4kotlin.lzCompressToUri
import com.hordeslop.lzstring4kotlin.lzDecompressFromUri

// Compress a payload for URL query parameters or Android deep links
val originalJson = """{"userId":"123","action":"VIEW"}"""
val urlSafeString = LZString.compressToEncodedURIComponent(originalJson)

// Decompress on receiving side
val restored = LZString.decompressFromEncodedURIComponent(urlSafeString)

// Using idiomatic Kotlin extensions
val compressed = originalJson.lzCompressToUri()
val decompressed = compressed.lzDecompressFromUri()
```

---

## Java Usage

```java
import com.hordeslop.lzstring4kotlin.LZString;

String urlSafe = LZString.compressToEncodedURIComponent("Hello Android");
String restored = LZString.decompressFromEncodedURIComponent(urlSafe);
```

---

## Integration

### Direct File Copy
Copy `LZString.kt` (or `LZString.java`) into your project at:
`app/src/main/kotlin/com/hordeslop/lzstring4kotlin/LZString.kt`

### Gradle Dependency
```kotlin
dependencies {
    implementation("com.hordeslop:lzstring4kotlin:1.5.0")
}
```

---

## License

Dual-licensed under either:
- **Apache License, Version 2.0** (`SPDX-License-Identifier: Apache-2.0`)
- **The Unlicense** (`SPDX-License-Identifier: Unlicense`)

You may choose to use this library under the terms of either license.
