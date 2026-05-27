#include "core/launcher_core.h"
#include <QDebug>

LauncherCore::LauncherCore(QObject *parent) : QObject(parent) {
    sequenceTimer_ = new QTimer(this);
    connect(sequenceTimer_, &QTimer::timeout, this, &LauncherCore::advanceLaunchSequence);
}

void LauncherCore::setAllocatedRam(int megabytes) {
    if (allocatedRamMb_ != megabytes) {
        allocatedRamMb_ = megabytes;
        emit ramConfigurationChanged(allocatedRamMb_);
    }
}

void LauncherCore::executeGameLaunch() {
    if (sequenceTimer_->isActive()) return;

    qDebug() << "Launcher Core initialized: Commencing verification...";
    currentStep_ = 0;
    progressCounter_ = 0;
    
    // Fire up standard sequence intervals (Simulates networking operations)
    sequenceTimer_->start(40); 
}

void LauncherCore::advanceLaunchSequence() {
    progressCounter_ += 2; // Tick up layout loading bar index

    switch (currentStep_) {
        case 0:
            emit stateChanged(LaunchState::InstallingForge, "Syncing structural libraries", progressCounter_);
            if (progressCounter_ >= 100) { currentStep_++; progressCounter_ = 0; }
            break;

        case 1:
            emit stateChanged(LaunchState::DownloadingAssets, "Fetching core textures", progressCounter_);
            if (progressCounter_ >= 100) { currentStep_++; progressCounter_ = 0; }
            break;

        case 2:
            emit stateChanged(LaunchState::CheckingMods, "Validating active mods modifications", progressCounter_);
            if (progressCounter_ >= 100) { currentStep_++; progressCounter_ = 0; }
            break;

        case 3:
            emit stateChanged(LaunchState::DownloadingMods, "Injecting optimized modules", progressCounter_);
            if (progressCounter_ >= 100) { currentStep_++; progressCounter_ = 0; }
            break;

        case 4:
            emit stateChanged(LaunchState::Launching, "Starting sandbox application instances", progressCounter_);
            if (progressCounter_ >= 100) { currentStep_++; progressCounter_ = 0; }
            break;

        case 5:
            sequenceTimer_->stop();
            emit stateChanged(LaunchState::Running, "Enjoy your session");
            
            // Auto-fallback mock loop: Reset back to active launch loop state after 6 seconds of game execution
            QTimer::singleShot(6000, this, [this]() {
                emit stateChanged(LaunchState::Idle);
            });
            break;
    }
}