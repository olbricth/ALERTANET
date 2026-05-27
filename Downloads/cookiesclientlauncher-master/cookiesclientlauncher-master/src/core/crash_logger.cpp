#include "core/crash_logger.h"
#include "core/paths.h"

#include <QDateTime>
#include <QDir>
#include <QFile>
#include <QProcess>

CrashLogger::CrashLogger(QObject *parent) : QObject(parent) {}

CrashLogger::~CrashLogger() {
    detach();
}

QString CrashLogger::logFilePath() const { return path_; }

void CrashLogger::attach(QProcess *proc) {
    detach();
    proc_ = proc;

    const QString stamp = QDateTime::currentDateTime().toString("yyyy-MM-dd_HH-mm-ss");
    path_ = Paths::crashLogsDir().filePath(QStringLiteral("game-%1.log").arg(stamp));
    file_ = new QFile(path_);
    file_->open(QIODevice::WriteOnly | QIODevice::Append);

    connect(proc_, &QProcess::readyReadStandardOutput, this, &CrashLogger::writeProcessChunk);
    connect(proc_, &QProcess::readyReadStandardError,  this, &CrashLogger::writeErrorChunk);
}

void CrashLogger::detach() {
    if (proc_) {
        disconnect(proc_, &QProcess::readyReadStandardOutput, this, &CrashLogger::writeProcessChunk);
        disconnect(proc_, &QProcess::readyReadStandardError,  this, &CrashLogger::writeErrorChunk);
        proc_ = nullptr;
    }
    if (file_) {
        file_->flush();
        file_->close();
        delete file_;
        file_ = nullptr;
    }
}

void CrashLogger::writeProcessChunk() {
    if (!proc_ || !file_) return;
    file_->write(proc_->readAllStandardOutput());
    file_->flush();
}

void CrashLogger::writeErrorChunk() {
    if (!proc_ || !file_) return;
    file_->write(proc_->readAllStandardError());
    file_->flush();
}
