#include "core/java_runtime.h"
#include "core/paths.h"

#include <QCoreApplication>
#include <QDir>
#include <QFile>
#include <QFileInfo>
#include <QProcessEnvironment>
#include <QStandardPaths>

namespace {
#ifdef _WIN32
    constexpr const char *kJavaw = "javaw.exe";
    constexpr const char *kJava  = "java.exe";
#else
    constexpr const char *kJavaw = "java";
    constexpr const char *kJava  = "java";
#endif

    // Forge 1.8.9's launchwrapper hard-casts the system classloader to URLClassLoader,
    // which only works on Java 8. We ship a Java 8 JRE with the launcher and must
    // prefer it over whatever the user happens to have on JAVA_HOME / PATH.
    QString bundledJava(const char *exeName) {
        // Installed layout: runtime/ sits next to the exe.
        const QString prod = Paths::bundledRuntimeDir().filePath(
            QStringLiteral("bin/%1").arg(exeName));
        if (QFile::exists(prod)) return prod;

        // Dev layout: walk up from the build dir looking for a bundled JRE 8 under
        // third_party/. Accept Temurin (jdk8u*-jre), Zulu (zulu8*), or Liberica.
        const QStringList patterns{"jdk8u*-jre", "zulu8*", "liberica-jre-8*"};
        QDir d(QCoreApplication::applicationDirPath());
        for (int i = 0; i < 6; ++i) {
            const QString tp = d.filePath("third_party");
            if (QFileInfo::exists(tp)) {
                const auto entries = QDir(tp).entryList(
                    patterns, QDir::Dirs | QDir::NoDotAndDotDot);
                for (const QString &e : entries) {
                    const QString cand = QDir(tp).filePath(e + "/bin/" + exeName);
                    if (QFile::exists(cand)) return cand;
                }
            }
            if (!d.cdUp()) break;
        }
        return {};
    }

    QString resolveJava(const char *exeName) {
        QString bundled = bundledJava(exeName);
        if (!bundled.isEmpty()) return bundled;

        const QString javaHome = QProcessEnvironment::systemEnvironment().value("JAVA_HOME");
        if (!javaHome.isEmpty()) {
            const QString candidate = QDir(javaHome).filePath(QStringLiteral("bin/%1").arg(exeName));
            if (QFile::exists(candidate)) return candidate;
        }

        return QStandardPaths::findExecutable(QString::fromLatin1(exeName));
    }
}

QString JavaRuntime::javawPath() { return resolveJava(kJavaw); }
QString JavaRuntime::javaPath()  { return resolveJava(kJava); }
