#ifndef CRASH_LOGGER_H
#define CRASH_LOGGER_H

#include <QObject>
#include <QString>

class QFile;
class QProcess;

class CrashLogger : public QObject {
    Q_OBJECT
public:
    explicit CrashLogger(QObject *parent = nullptr);
    ~CrashLogger() override;

    // Start capturing output of the given (already-started) QProcess into a
    // timestamped file under <launcherDir>/crash-logs/. Caller still owns the
    // process; CrashLogger only attaches.
    void attach(QProcess *proc);
    void detach();

    QString logFilePath() const;

private:
    QFile *file_ = nullptr;
    QProcess *proc_ = nullptr;
    QString path_;

    void writeProcessChunk();
    void writeErrorChunk();
};

#endif
