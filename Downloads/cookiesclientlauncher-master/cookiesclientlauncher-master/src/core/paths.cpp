#include "core/paths.h"

#include <QCoreApplication>
#include <QFile>
#include <QStandardPaths>

namespace {
    QDir appData() {
        const QString roaming = QStandardPaths::writableLocation(QStandardPaths::AppDataLocation);
        QDir dir(roaming);
        dir.cdUp();
        dir.cdUp();
        return dir;
    }

    QDir ensureSubdir(const QDir &parent, const QString &name) {
        QDir d(parent);
        if (!d.exists(name)) d.mkpath(name);
        d.cd(name);
        return d;
    }
}

QDir Paths::launcherDir() {
    QDir base = appData();
    if (!base.exists(".cookieslauncher")) base.mkpath(".cookieslauncher");
    base.cd(".cookieslauncher");
    return base;
}

QDir Paths::gameDir() {
    QDir base = appData();
    if (!base.exists(".cookiesclient")) base.mkpath(".cookiesclient");
    base.cd(".cookiesclient");
    return base;
}

QDir Paths::crashLogsDir() { return ensureSubdir(launcherDir(), "crash-logs"); }
QDir Paths::cacheDir()     { return ensureSubdir(launcherDir(), "cache"); }
QDir Paths::binDir()       { return ensureSubdir(launcherDir(), "bin"); }
QDir Paths::runtimeDir()   { return ensureSubdir(launcherDir(), "runtime"); }

QDir Paths::versionsDir()  { return ensureSubdir(gameDir(), "versions"); }
QDir Paths::modsDir()      { return ensureSubdir(gameDir(), "mods"); }
QDir Paths::librariesDir() { return ensureSubdir(gameDir(), "libraries"); }
QDir Paths::assetsDir()    { return ensureSubdir(gameDir(), "assets"); }

QDir Paths::dotMinecraftDir() {
    QDir base = appData();
    base.cd(".minecraft");
    return base;
}

bool Paths::dotMinecraftHasForge189() {
    return !dotMinecraftForgeProfile().isEmpty();
}

QString Paths::dotMinecraftForgeProfile() {
    QDir mc = dotMinecraftDir();
    if (!mc.exists()) return {};
    if (!mc.cd("versions")) return {};
    const auto entries = mc.entryList(QStringList{"1.8.9-forge*"},
                                      QDir::Dirs | QDir::NoDotAndDotDot);
    for (const QString &e : entries) {
        if (QFile::exists(mc.filePath(e + "/" + e + ".json"))) return e;
    }
    return {};
}

QString Paths::findInGameSources(const QString &rel) {
    const QString a = gameDir().filePath(rel);
    if (QFile::exists(a)) return a;
    const QString b = dotMinecraftDir().filePath(rel);
    if (QFile::exists(b)) return b;
    return {};
}

QString Paths::modEtagsCacheFile() { return cacheDir().filePath("mod-etags.json"); }
QString Paths::configIniFile()     { return launcherDir().filePath("config.ini"); }
QString Paths::forgeInstallerJar() { return binDir().filePath("forge-installer.jar"); }

QDir Paths::bundledRuntimeDir() {
    return QDir(QCoreApplication::applicationDirPath() + "/runtime");
}

QString Paths::bundledForgeInstaller() {
    return QCoreApplication::applicationDirPath() + "/bin/forge-installer.jar";
}
