#ifndef SETTINGS_VIEW_H
#define SETTINGS_VIEW_H

#include <QWidget>

class Settings;
class QSlider;
class QLabel;
class QComboBox;
class QPushButton;
class ToggleSwitch;

class SettingsView : public QWidget {
    Q_OBJECT
public:
    explicit SettingsView(Settings *settings, QWidget *parent = nullptr);

signals:
    void ramChanged(int megabytes);

private:
    Settings *settings_ = nullptr;

    QSlider      *ramSlider_   = nullptr;
    QLabel       *ramPill_     = nullptr;
    QLabel       *ramMaxLabel_ = nullptr;
    ToggleSwitch *closeOnLaunchToggle_ = nullptr;
    ToggleSwitch *replayModToggle_     = nullptr;
    QComboBox    *channelCombo_ = nullptr;
    ToggleSwitch *disableUpdatesToggle_ = nullptr;
    QPushButton  *openGameDirBtn_ = nullptr;
    QPushButton  *checkUpdatesBtn_ = nullptr;
};

#endif
