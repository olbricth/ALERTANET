#ifndef LAUNCH_STATE_H
#define LAUNCH_STATE_H

#include <QString>

enum class LaunchState {
    Idle,
    InstallingForge,
    DownloadingAssets,
    CheckingMods,
    DownloadingMods,
    Launching,
    Running,
    Crashed
};

inline QString launchStateLabel(LaunchState s) {
    switch (s) {
        case LaunchState::Idle:              return QStringLiteral("READY TO PLAY");
        case LaunchState::InstallingForge:   return QStringLiteral("INSTALLING FORGE");
        case LaunchState::DownloadingAssets: return QStringLiteral("DOWNLOADING ASSETS");
        case LaunchState::CheckingMods:      return QStringLiteral("CHECKING MODS");
        case LaunchState::DownloadingMods:   return QStringLiteral("DOWNLOADING MODS");
        case LaunchState::Launching:         return QStringLiteral("STARTING GAME");
        case LaunchState::Running:           return QStringLiteral("RUNNING");
        case LaunchState::Crashed:           return QStringLiteral("CRASHED");
    }
    return {};
}

#endif
