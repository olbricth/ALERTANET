#include "core/game_launcher.h"
#include "core/paths.h"
#include "core/java_runtime.h"
#include "core/forge_installer.h"
#include "core/crash_logger.h"

#include <QDir>
#include <QFile>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QProcess>
#include <QUuid>
#include <QCoreApplication>
#include <QDebug>

namespace {
    // Walk a Forge version JSON's `libraries[]` to produce a classpath list of
    // absolute paths under <gameDir>/libraries/<path>. Returns the natives dir
    // we should extract into via -Djava.library.path as well.
    struct ResolvedClasspath {
        QStringList cp;
        QString mainClass;
        QStringList minecraftArgs;     // "tokenized" — substitution happens at call site
        QString assetIndex;            // e.g. "1.8"
    };

    void mergeJson(QJsonObject &target, const QJsonObject &source) {
        for (auto it = source.constBegin(); it != source.constEnd(); ++it) {
            if (it.key() == "libraries" && target.contains("libraries")) {
                QJsonArray combined = target.value("libraries").toArray();
                const QJsonArray add = it.value().toArray();
                for (const auto &v : add) combined.append(v);
                target.insert("libraries", combined);
            } else {
                target.insert(it.key(), it.value());
            }
        }
    }

    QJsonObject loadVersionJson(const QString &profileName) {
        QJsonObject merged;
        QString name = profileName;
        QStringList chain;
        while (!name.isEmpty() && !chain.contains(name) && chain.size() < 8) {
            chain.append(name);
            const QString path = Paths::findInGameSources("versions/" + name + "/" + name + ".json");
            QFile f(path);
            if (path.isEmpty() || !f.open(QIODevice::ReadOnly)) break;
            const auto doc = QJsonDocument::fromJson(f.readAll());
            if (!doc.isObject()) break;
            const QJsonObject obj = doc.object();
            const QString parent = obj.value("inheritsFrom").toString();
            QJsonObject parentMerged;
            if (!parent.isEmpty()) {
                parentMerged = loadVersionJson(parent);
            }
            mergeJson(parentMerged, obj);
            merged = parentMerged;
            break;
        }
        return merged;
    }

    QString artifactPathFromName(const QString &name) {
        // "group:artifact:version[:classifier]" -> "group/artifact/version/artifact-version[-classifier].jar"
        const QStringList parts = name.split(':');
        if (parts.size() < 3) return {};
        const QString group   = parts[0];
        const QString artId   = parts[1];
        const QString version = parts[2];
        const QString classifier = parts.size() >= 4 ? "-" + parts[3] : "";
        return QStringLiteral("%1/%2/%3/%2-%3%4.jar")
                .arg(QString(group).replace('.', '/'), artId, version, classifier);
    }

    // Extracts LWJGL/JInput native .dlls from each library declaring a
    // `natives.windows` classifier into `nativesDir`. tar.exe ships with
    // Windows 10+ and reads zip/jar archives.
    void extractNatives(const QJsonObject &v, const QString &nativesDir) {
        QDir().mkpath(nativesDir);
        for (const auto &val : v.value("libraries").toArray()) {
            const QJsonObject lib = val.toObject();
            const QJsonObject natives = lib.value("natives").toObject();
            if (natives.isEmpty()) continue;
            QString classifier = natives.value("windows").toString();
            if (classifier.isEmpty()) continue;
            classifier.replace("${arch}", "64");
            const QString fullName = lib.value("name").toString() + ":" + classifier;
            const QString relPath = artifactPathFromName(fullName);
            const QString jar = Paths::findInGameSources("libraries/" + relPath);
            if (jar.isEmpty()) continue;
            QProcess::execute("tar", { "-xf", jar, "-C", nativesDir });
        }
        // tar dumps META-INF/ as well; trim it.
        QDir(nativesDir + "/META-INF").removeRecursively();
    }

    ResolvedClasspath resolve(const QString &profileName) {
        ResolvedClasspath out;
        QJsonObject v = loadVersionJson(profileName);
        out.mainClass  = v.value("mainClass").toString();
        out.assetIndex = v.value("assetIndex").toObject().value("id").toString();
        if (out.assetIndex.isEmpty())
            out.assetIndex = v.value("assets").toString("legacy");

        const QString legacyArgs = v.value("minecraftArguments").toString();
        if (!legacyArgs.isEmpty()) out.minecraftArgs = legacyArgs.split(' ', Qt::SkipEmptyParts);

        for (const auto &val : v.value("libraries").toArray()) {
            const QJsonObject lib = val.toObject();
            const QString name = lib.value("name").toString();
            if (name.isEmpty()) continue;
            const QString relPath = artifactPathFromName(name);
            if (relPath.isEmpty()) continue;
            const QString abs = Paths::findInGameSources("libraries/" + relPath);
            if (!abs.isEmpty()) out.cp.append(abs);
        }

        const QString selfJar = Paths::findInGameSources("versions/" + profileName + "/" + profileName + ".jar");
        if (!selfJar.isEmpty()) out.cp.append(selfJar);

        const QString inherits = v.value("inheritsFrom").toString();
        if (!inherits.isEmpty()) {
            const QString vanillaJar = Paths::findInGameSources(
                "versions/" + inherits + "/" + inherits + ".jar");
            if (!vanillaJar.isEmpty()) out.cp.append(vanillaJar);
        }

        return out;
    }
}

GameLauncher::GameLauncher(QObject *parent)
    : QObject(parent), logger_(new CrashLogger(this)) {}

void GameLauncher::deployMainMenuBackground() {
    // Locate the background asset staged inside our compiled application installation environment
    QString sourceImg = QCoreApplication::applicationDirPath() + "/bin/assets/background.png";
    
    // Resolve targeted deployment folder parameters via Paths matrix maps (%APPDATA%/.cookiesclient)
    QDir clientDir = Paths::gameDir();
    QString targetSubDir = "config/CustomMainMenu/images";
    
    // Safely generate directory trees inside the sandboxed game container workspace
    if (clientDir.mkpath(targetSubDir)) {
        QString targetImg = clientDir.absoluteFilePath(targetSubDir + "/background.png");
        
        // Evict structural locks or historical frames to permit hot adjustments
        if (QFile::exists(targetImg)) {
            QFile::remove(targetImg);
        }
        
        // Transit the custom celestial design canvas to the working instance
        if (QFile::copy(sourceImg, targetImg)) {
            qDebug() << "Successfully deployed custom main menu background to:" << targetImg;
        } else {
            qWarning() << "Failed to copy background image from" << sourceImg << "to" << targetImg;
        }
    } else {
        qWarning() << "Failed to create directory structure inside game folder:" << targetSubDir;
    }
}

void GameLauncher::launch(int ramMB) {
    if (proc_) { emit failed("Game already running"); return; }

    // Intercept launch sequencing and synchronize visual interface assets first
    deployMainMenuBackground();

    const QString profile = ForgeInstaller::installedProfileName();
    if (profile.isEmpty()) {
        emit failed("Forge profile not installed — run the installer first.");
        return;
    }

    const QString javaw = JavaRuntime::javawPath();
    if (javaw.isEmpty()) {
        emit failed("Java was not found. Install Java 8 or set JAVA_HOME so javaw.exe is available.");
        return;
    }

    const ResolvedClasspath rc = resolve(profile);
    if (rc.cp.isEmpty() || rc.mainClass.isEmpty()) {
        emit failed("Failed to resolve Minecraft classpath. Reinstall Forge.");
        return;
    }

    const QString gameDir = Paths::gameDir().absolutePath();
    // AssetDownloader makes .cookiesclient/assets complete; keep .minecraft as
    // a fallback for older installs that have not gone through that step yet.
    QString assetsDir = Paths::assetsDir().absolutePath();
    if (!QFile::exists(assetsDir + "/indexes/" + rc.assetIndex + ".json")) {
        const QString dotMinecraftAssets = Paths::dotMinecraftDir().filePath("assets");
        if (QFile::exists(dotMinecraftAssets + "/indexes/" + rc.assetIndex + ".json"))
            assetsDir = dotMinecraftAssets;
    }
    const QString nativesDir = Paths::versionsDir().filePath(profile + "/natives");
    extractNatives(loadVersionJson(profile), nativesDir);

    const QString offlineUuid = QUuid::createUuid().toString(QUuid::WithoutBraces).remove('-');

    QStringList args;
    args << QStringLiteral("-Xmx%1M").arg(qMax(512, ramMB));
    args << QStringLiteral("-Xms512M");
    args << "-XX:+UnlockExperimentalVMOptions"
         << "-XX:+UseG1GC"
         << "-XX:G1NewSizePercent=20"
         << "-XX:G1ReservePercent=20"
         << "-XX:MaxGCPauseMillis=50"
         << "-XX:G1HeapRegionSize=32M";
    args << QStringLiteral("-Djava.library.path=%1").arg(nativesDir);
    args << "-cp" << rc.cp.join(';');
    args << rc.mainClass;

    auto subst = [&](QString s) {
        s.replace("${auth_player_name}", "Player");
        s.replace("${version_name}",      profile);
        s.replace("${game_directory}",    gameDir);
        s.replace("${assets_root}",       assetsDir);
        s.replace("${assets_index_name}", rc.assetIndex);
        s.replace("${auth_uuid}",         offlineUuid);
        s.replace("${auth_access_token}", "0");
        s.replace("${user_type}",         "legacy");
        s.replace("${version_type}",      "release");
        s.replace("${user_properties}",   "{}");
        s.replace("${auth_session}",      "0");
        return s;
    };
    for (const QString &a : rc.minecraftArgs) args << subst(a);

    proc_ = new QProcess(this);
    proc_->setProgram(javaw);
    proc_->setArguments(args);
    proc_->setWorkingDirectory(gameDir);

    logger_->attach(proc_);

    connect(proc_, &QProcess::started, this, [this]() { emit launched(); });
    connect(proc_, &QProcess::finished, this, [this](int code, QProcess::ExitStatus) {
        const bool crashed = (code != 0);
        const QString logPath = logger_->logFilePath();
        logger_->detach();
        proc_->deleteLater();
        proc_ = nullptr;
        emit exited(code, crashed, logPath);
    });

    proc_->start();
}