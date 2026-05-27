#ifndef GAME_LAUNCHER_H
#define GAME_LAUNCHER_H

#include <QObject>
#include <QString>

class QProcess;
class CrashLogger;

class GameLauncher : public QObject {
    Q_OBJECT
public:
    explicit GameLauncher(QObject *parent = nullptr);

    void launch(int ramMB);

signals:
    void launched();                              // process spawned successfully
    void exited(int exitCode, bool crashed,
                const QString &crashLogPath);     // game closed
    void failed(const QString &message);          // never started

private:
    QProcess *proc_ = nullptr;
    CrashLogger *logger_ = nullptr;
};

#endif
