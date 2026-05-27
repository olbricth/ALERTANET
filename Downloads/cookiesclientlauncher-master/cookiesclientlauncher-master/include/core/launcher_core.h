#ifndef LAUNCHER_CORE_H
#define LAUNCHER_CORE_H

#include <QObject>
#include <QTimer>

// Matches the exact compilation states used inside HomeView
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

class LauncherCore : public QObject {
    Q_OBJECT
public:
    explicit LauncherCore(QObject *parent = nullptr);
    virtual ~LauncherCore() = default;

    void executeGameLaunch();
    void setAllocatedRam(int megabytes);

signals:
    void stateChanged(LaunchState state, const QString &detail = "", int progressPercent = -1);
    void ramConfigurationChanged(int megabytes);

private slots:
    void advanceLaunchSequence();

private:
    int currentStep_ = 0;
    int progressCounter_ = 0;
    int allocatedRamMb_ = 4096; // Default allocation tracking 4GB
    QTimer *sequenceTimer_ = nullptr;
};

#endif // LAUNCHER_CORE_H