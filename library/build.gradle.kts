plugins {
    id("com.android.library") // or id("org.jetbrains.kotlin.jvm") for pure Kotlin/JVM
    id("org.jetbrains.kotlin.android")
    `maven-publish`
}

android {
    namespace = "com.hordeslop.lzstring4kotlin"
    compileSdk = 34

    defaultConfig {
        minSdk = 14 // Compatible with virtually 100% of Android devices
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        consumerProguardFiles("consumer-rules.pro")
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_1_8
        targetCompatibility = JavaVersion.VERSION_1_8
    }

    kotlinOptions {
        jvmTarget = "1.8"
        freeCompilerArgs += listOf("-opt-in=kotlin.RequiresOptIn")
    }
}

dependencies {
    // 0 external runtime dependencies!
    testImplementation("junit:junit:4.13.2")
}

publishing {
    publications {
        register<MavenPublication>("release") {
            groupId = "com.hordeslop"
            artifactId = "lzstring4kotlin"
            version = "1.5.0"

            afterEvaluate {
                from(components["release"])
            }
        }
    }
}
