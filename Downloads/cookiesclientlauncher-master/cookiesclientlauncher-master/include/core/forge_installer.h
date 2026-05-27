#ifndef FORGE_INSTALLER_H
#define FORGE_INSTALLER_H

#include <QObject>
#include <QProcess>
#include <QString>

class ForgeInstaller : public QObject {
    Q_OBJECT
public:
    explicit ForgeInstaller(QObject *parent = nullptr);

    // True if a `1.8.9-forge*` profile directory exists in gameDir/versions/.
    static bool isInstalled();

    // Looks up the installed profile dir name, e.g. "1.8.9-forge-11.15.1.2318-1.8.9".
    static QString installedProfileName();

    // Runs the Forge installer headlessly against gameDir(). Emits finished(ok).
    void install();

signals:
    void started();
    void output(const QString &line);
    void finished(bool ok, const QString &message);

private:
    void onProcessExit(int exitCode, QProcess::ExitStatus exitStatus);

    QProcess *proc_ = nullptr;
};

#endif
