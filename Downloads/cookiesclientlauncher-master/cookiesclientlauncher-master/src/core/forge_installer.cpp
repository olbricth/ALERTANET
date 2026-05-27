#include "core/forge_installer.h"
#include "core/paths.h"
#include "core/java_runtime.h"

#include <QDir>
#include <QFile>
#include <QFileInfo>
#include <QProcess>

ForgeInstaller::ForgeInstaller(QObject *parent) : QObject(parent) {}

bool ForgeInstaller::isInstalled() {
    return !installedProfileName().isEmpty();
}

QString ForgeInstaller::installedProfileName() {
    // 1) Prefer our own profile dir.
    const QDir versions = Paths::versionsDir();
    const auto entries = versions.entryList(QStringList{ "1.8.9-forge*" }, QDir::Dirs | QDir::NoDotAndDotDot);
    for (const QString &e : entries) {
        const QString json = versions.filePath(e + "/" + e + ".json");
        if (QFile::exists(json)) return e;
    }
    // 2) Fall back to the user's regular Mojang-launcher install.
    return Paths::dotMinecraftForgeProfile();
}

void ForgeInstaller::install() {
    if (proc_) { emit finished(false, "Installer already running"); return; }

    // Ensure the launcher's bin/forge-installer.jar exists, copying from the
    // bundled location (next to the exe) on first run.
    const QString target = Paths::forgeInstallerJar();
    if (!QFile::exists(target)) {
        const QString bundled = Paths::bundledForgeInstaller();
        if (!QFile::exists(bundled)) {
            emit finished(false,
                "forge-installer.jar not found. Place it in third_party/forge-installer.jar "
                "and rebuild, or copy it manually to " + target);
            return;
        }
        if (!QFile::copy(bundled, target)) {
            emit finished(false, "Failed to copy bundled forge-installer.jar to " + target);
            return;
        }
    }

    const QString java = JavaRuntime::javaPath();
    if (java.isEmpty()) {
        emit finished(false, "Java was not found. Install Java 8 or set JAVA_HOME so java.exe is available.");
        return;
    }

    // The Forge 1.8.9 installer's --installClient takes a path-to-.minecraft-equivalent.
    const QString gameDir = Paths::gameDir().absolutePath();
    QFile::remove(gameDir + "/launcher_profiles.json");
    // Forge installer refuses to run without an existing launcher_profiles.json
    // — write a minimal stub so it can append its own entry.
    {
        QFile stub(gameDir + "/launcher_profiles.json");
        if (stub.open(QIODevice::WriteOnly | QIODevice::Truncate)) {
            stub.write("{\"profiles\":{},\"selectedProfile\":\"\",\"clientToken\":\"0\"}");
        }
    }

    proc_ = new QProcess(this);
    proc_->setProgram(java);
    proc_->setArguments({ "-jar", target, "--installClient", gameDir });
    proc_->setProcessChannelMode(QProcess::MergedChannels);

    connect(proc_, &QProcess::readyReadStandardOutput, this, [this]() {
        const QByteArray data = proc_->readAllStandardOutput();
        for (const QByteArray &line : data.split('\n')) {
            if (!line.trimmed().isEmpty()) emit output(QString::fromUtf8(line));
        }
    });
    connect(proc_, &QProcess::finished, this, &ForgeInstaller::onProcessExit);

    emit started();
    proc_->start();
}

void ForgeInstaller::onProcessExit(int exitCode, QProcess::ExitStatus /*exitStatus*/) {
    const bool ok = (exitCode == 0) && isInstalled();
    if (!ok) {
        emit finished(false, QStringLiteral("Forge installer exited with code %1").arg(exitCode));
    } else {
        emit finished(true, QStringLiteral("Forge installed: %1").arg(installedProfileName()));
    }
    proc_->deleteLater();
    proc_ = nullptr;
}
