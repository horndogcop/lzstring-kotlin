import KOTLIN_SOURCE from "../../library/src/main/kotlin/com/hordeslop/lzstring4kotlin/LZString.kt?raw";
import JAVA_SOURCE from "../../java-library/src/main/java/com/hordeslop/lzstring4kotlin/LZString.java?raw";
import TEST_SOURCE from "../../library/src/test/kotlin/com/hordeslop/lzstring4kotlin/LZStringTest.kt?raw";
import JAVA_TEST_SOURCE from "../../java-library/src/test/java/com/hordeslop/lzstring4kotlin/LZStringJavaTest.java?raw";
import GRADLE_SOURCE from "../../library/build.gradle.kts?raw";
import README_SOURCE from "../../README.md?raw";

export interface SourceFile {
  id: string;
  filename: string;
  language: string;
  title: string;
  badge: string;
  description: string;
  code: string;
}

export {
  KOTLIN_SOURCE,
  JAVA_SOURCE,
  TEST_SOURCE,
  JAVA_TEST_SOURCE,
  GRADLE_SOURCE,
  README_SOURCE,
};

export const SOURCE_FILES: SourceFile[] = [
  {
    id: "kotlin",
    filename: "LZString.kt",
    language: "kotlin",
    title: "Kotlin Implementation",
    badge: "Recommended",
    description:
      "Idiomatic Kotlin, zero dependencies, Java 8 bytecode (Android API 14+ & JVM 21), with extension functions.",
    code: KOTLIN_SOURCE,
  },
  {
    id: "java",
    filename: "LZString.java",
    language: "java",
    title: "Java Implementation",
    badge: "Java 8+",
    description:
      "Standalone pure-Java implementation with zero Kotlin stdlib dependency for Android & JVM.",
    code: JAVA_SOURCE,
  },
  {
    id: "test",
    filename: "LZStringTest.kt",
    language: "kotlin",
    title: "Kotlin Unit Test Suite",
    badge: "JUnit 4",
    description:
      "Extensive Kotlin test suite covering all 5 formats, null/empty/invalid cases, emojis, surrogate pairs, and extensions.",
    code: TEST_SOURCE,
  },
  {
    id: "java-test",
    filename: "LZStringJavaTest.java",
    language: "java",
    title: "Java Unit Test Suite",
    badge: "JUnit 4",
    description:
      "Standalone Java test suite verifying full Java 8+ & JVM 21 execution parity.",
    code: JAVA_TEST_SOURCE,
  },
  {
    id: "gradle",
    filename: "build.gradle.kts",
    language: "kotlin",
    title: "Gradle Setup",
    badge: "JVM 21 / Java 8",
    description:
      "Canonical :library Gradle build script using JDK 21 toolchain targeting Java 8 bytecode.",
    code: GRADLE_SOURCE,
  },
  {
    id: "readme",
    filename: "README.md",
    language: "markdown",
    title: "Documentation",
    badge: "Docs",
    description:
      "Integration guide, API reference, dual license details, and verification instructions.",
    code: README_SOURCE,
  },
];
