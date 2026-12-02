# lzstring4kotlin

A fast, zero-dependency compression and decompression library for Kotlin and Java on Android and the JVM.

Implements full bit-for-bit compatibility with Pieroxy's JavaScript `lz-string` library (v1.4.x – v1.5.x).

## Package & Artifact Information
- **Package**: `com.hordeslop.lzstring4kotlin`
- **Kotlin Artifact**: `com.hordeslop:lzstring4kotlin:1.5.0` (`:library` module)
- **Standalone Java Artifact**: `com.hordeslop:lzstring4java:1.5.0` (`:java-library` module)
- **Bytecode Target**: Java 8 / JVM 1.8 (compatible with Android API 14+ and modern JVMs including JVM 21)
- **Build & CI Toolchain**: JDK 21 + Gradle 8.7
- **License**: Dual-licensed under `Apache-2.0 OR Unlicense`

---

## Supported Methods

| Operation | Kotlin / Java Method | JavaScript Equivalent |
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

Available Kotlin extension functions:
- `lzCompressToEncodedURIComponent()` / `lzDecompressFromEncodedURIComponent()`
- `lzCompressToUri()` / `lzDecompressFromUri()`
- `lzCompressToBase64()` / `lzDecompressFromBase64()`
- `lzCompressToUTF16()` / `lzDecompressFromUTF16()`
- `lzCompressToUtf16()` / `lzDecompressFromUtf16()`
- `lzCompress()` / `lzDecompress()`
- `lzCompressToByteArray()` / `lzDecompressToString()`

---

## Java Usage

Both the Kotlin `LZString` object (`@JvmStatic`) and the standalone pure-Java `LZString` class expose the exact same static API:

```java
import com.hordeslop.lzstring4kotlin.LZString;

String urlSafe = LZString.compressToEncodedURIComponent("Hello Android");
String restored = LZString.decompressFromEncodedURIComponent(urlSafe);
```

---

## Integration

### Option 1: Direct File Copy
Copy either:
- Kotlin: `library/src/main/kotlin/com/hordeslop/lzstring4kotlin/LZString.kt`
- Pure Java (zero Kotlin stdlib dependency): `java-library/src/main/java/com/hordeslop/lzstring4kotlin/LZString.java`

into your Android project under package `com.hordeslop.lzstring4kotlin`. (Do not include both in the same module, as both define `com.hordeslop.lzstring4kotlin.LZString`.)

### Option 2: Gradle Dependency
```kotlin
dependencies {
    implementation("com.hordeslop:lzstring4kotlin:1.5.0")
}
```

---

## Running Tests

### JVM 21 (Gradle)
```bash
gradle check --info
```
Runs JUnit tests for both `:library` (Kotlin + Java interop) and `:java-library` (pure Java).

### Cross-Language Verification (Node.js)
```bash
npm test
```

---

## License

Dual-licensed under either:
- **Apache License, Version 2.0** (`SPDX-License-Identifier: Apache-2.0`)
- **The Unlicense** (`SPDX-License-Identifier: Unlicense`)

You may choose to use this library under the terms of either license.
