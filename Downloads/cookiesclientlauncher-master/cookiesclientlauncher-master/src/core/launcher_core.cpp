#include "core/launcher_core.h"
#include "core/settings.h"
#include "core/mod_sync.h"
#include "core/asset_downloader.h"
#include "core/forge_installer.h"
#include "core/game_launcher.h"
#include "core/paths.h"

#include <QFile>
#include <QJsonDocument>
#include <QJsonObject>

namespace {
    QString vanillaVersionForInstalledForge() {
        const QString profile = ForgeInstaller::installedProfileName();
        if (profile.isEmpty()) return QStringLiteral("1.8.9");

        const QString path = Paths::findInGameSources(
            QStringLiteral("versions/%1/%1.json").arg(profile));
        QFile f(path);
        if (path.isEmpty() || !f.open(QIODevice::ReadOnly)) return QStringLiteral("1.8.9");

        const QJsonDocument doc = QJsonDocument::fromJson(f.readAll());
        if (!doc.isObject()) return QStringLiteral("1.8.9");

        const QString inherited = doc.object().value("inheritsFrom").toString();
        return inherited.isEmpty() ? QStringLiteral("1.8.9") : inherited;
    }
}

LauncherCore::LauncherCore(QObject *parent)
    : QObject(parent),
      settings_(new Settings(this)),
      modSync_(new ModSync(this)),
      assets_(new AssetDownloader(this)),
      forge_(new ForgeInstaller(this)),
      game_(new GameLauncher(this)) {

    // Touch dirs early so the user sees them on first run.
    Paths::launcherDir();
    Paths::gameDir();
    Paths::cacheDir();
    Paths::crashLogsDir();

    connect(modSync_, &ModSync::checking, this,
            [this](const QString &) { setState(LaunchState::CheckingMods); });
    connect(modSync_, &ModSync::downloading, this,
            [this](const QString &) { setState(LaunchState::DownloadingMods); });
    connect(modSync_, &ModSync::progress, this,
            [this](int p, const QString &label) { emit progress(p, label); });
    connect(modSync_, &ModSync::failed, this, [this](const QString &m) {
        emit message(m, true);
        setState(LaunchState::Idle);
    });
    connect(modSync_, &ModSync::finished, this, [this]() { startGameStep(); });

    connect(assets_, &AssetDownloader::progress, this,
            [this](int p, const QString &label) { emit progress(p, label); });
    connect(assets_, &AssetDownloader::failed, this, [this](const QString &m) {
        emit message(m, true);
        setState(LaunchState::Idle);
    });
    connect(assets_, &AssetDownloader::finished, this, [this]() { startSyncModsStep(); });

    connect(forge_, &ForgeInstaller::output, this,
            [this](const QString &l) { emit message(l, false); });
    connect(forge_, &ForgeInstaller::finished, this, [this](bool ok, const QString &msg) {
        emit message(msg, !ok);
        if (!ok) { setState(LaunchState::Idle); return; }
        startAssetsStep();
    });

    connect(game_, &GameLauncher::launched, this, [this]() {
        setState(LaunchState::Running);
        if (settings_->closeOnLaunch()) emit requestQuit();
    });
    connect(game_, &GameLauncher::failed, this, [this](const QString &m) {
        emit message(m, true);
        setState(LaunchState::Idle);
    });
    connect(game_, &GameLauncher::exited, this,
            [this](int code, bool crashed, const QString &logPath) {
        if (crashed) {
            emit message(QStringLiteral("Game crashed (exit code %1). Log: %2")
                              .arg(code).arg(logPath), true);
            setState(LaunchState::Crashed);
        }
        setState(LaunchState::Idle);
    });
}

LauncherCore::~LauncherCore() = default;

Settings *LauncherCore::settings() { return settings_; }

void LauncherCore::setState(LaunchState s) {
    if (state_ == s) return;
    state_ = s;
    emit stateChanged(s);
}

void LauncherCore::launch() {
    if (state_ != LaunchState::Idle && state_ != LaunchState::Crashed) return;
    if (!ForgeInstaller::isInstalled()) startInstallForgeStep();
    else                                 startAssetsStep();
}

void LauncherCore::startInstallForgeStep() {
    setState(LaunchState::InstallingForge);
    forge_->install();
}

void LauncherCore::startAssetsStep() {
    setState(LaunchState::DownloadingAssets);
    assets_->ensure(vanillaVersionForInstalledForge());
}

void LauncherCore::startSyncModsStep() {
    if (settings_->disableModsAutoUpdate()) {
        startGameStep();
        return;
    }
    setState(LaunchState::CheckingMods);
    modSync_->start(ModSync::defaultMods());
}

void LauncherCore::startGameStep() {
    setState(LaunchState::Launching);
    game_->launch(settings_->ramMB());
}
