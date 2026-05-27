#include "core/settings.h"
#include "core/paths.h"

#include <QSettings>

Settings::Settings(QObject *parent)
    : QObject(parent),
      q_(std::make_unique<QSettings>(Paths::configIniFile(), QSettings::IniFormat)) {}

Settings::~Settings() = default;

int Settings::ramMB() const {
    return q_->value("performance/ramMB", 4096).toInt();
}
void Settings::setRamMB(int mb) {
    q_->setValue("performance/ramMB", mb);
    q_->sync();
    emit changed();
}

bool Settings::closeOnLaunch() const {
    return q_->value("behavior/closeOnLaunch", false).toBool();
}
void Settings::setCloseOnLaunch(bool v) {
    q_->setValue("behavior/closeOnLaunch", v);
    q_->sync();
    emit changed();
}

bool Settings::replayMod() const {
    return q_->value("behavior/replayMod", false).toBool();
}
void Settings::setReplayMod(bool v) {
    q_->setValue("behavior/replayMod", v);
    q_->sync();
    emit changed();
}

QString Settings::releaseChannel() const {
    return q_->value("advanced/releaseChannel", "stable").toString();
}
void Settings::setReleaseChannel(const QString &v) {
    q_->setValue("advanced/releaseChannel", v);
    q_->sync();
    emit changed();
}

bool Settings::disableModsAutoUpdate() const {
    return q_->value("advanced/disableModsAutoUpdate", false).toBool();
}
void Settings::setDisableModsAutoUpdate(bool v) {
    q_->setValue("advanced/disableModsAutoUpdate", v);
    q_->sync();
    emit changed();
}
