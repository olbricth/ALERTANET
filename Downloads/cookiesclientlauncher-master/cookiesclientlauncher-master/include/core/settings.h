#ifndef SETTINGS_H
#define SETTINGS_H

#include <QObject>
#include <QString>
#include <memory>

class QSettings;

class Settings : public QObject {
    Q_OBJECT
public:
    explicit Settings(QObject *parent = nullptr);
    ~Settings() override;

    int  ramMB() const;            // Megabytes
    void setRamMB(int mb);

    bool closeOnLaunch() const;
    void setCloseOnLaunch(bool v);

    bool replayMod() const;
    void setReplayMod(bool v);

    QString releaseChannel() const;     // "stable" | "beta"
    void setReleaseChannel(const QString &v);

    bool disableModsAutoUpdate() const;
    void setDisableModsAutoUpdate(bool v);

signals:
    void changed();

private:
    std::unique_ptr<QSettings> q_;
};

#endif
