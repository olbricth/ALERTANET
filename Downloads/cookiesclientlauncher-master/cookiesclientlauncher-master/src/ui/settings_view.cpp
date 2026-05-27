#include "ui/settings_view.h"
#include "ui/card.h"
#include "ui/icon_util.h"
#include "ui/toggle_switch.h"

#include "core/settings.h"
#include "core/system_info.h"
#include "core/paths.h"

#include <QComboBox>
#include <QDesktopServices>
#include <QFrame>
#include <QHBoxLayout>
#include <QLabel>
#include <QLineEdit>
#include <QMessageBox>
#include <QPushButton>
#include <QScrollArea>
#include <QSlider>
#include <QUrl>
#include <QVBoxLayout>

namespace {
    QLabel *sectionLabel(const QString &text, QWidget *parent) {
        auto *l = new QLabel(text.toUpper(), parent);
        l->setObjectName("SectionLabel");
        return l;
    }

    QString memoryLabel(int mb) {
        if (mb < 1024) return QStringLiteral("%1MB").arg(mb);
        const double gb = mb / 1024.0;
        const int precision = (mb % 1024 == 0) ? 0 : 1;
        return QStringLiteral("%1GB").arg(QString::number(gb, 'f', precision));
    }
}

SettingsView::SettingsView(Settings *settings, QWidget *parent)
    : QWidget(parent), settings_(settings) {

    auto *outer = new QVBoxLayout(this);
    outer->setContentsMargins(40, 32, 40, 32);
    outer->setSpacing(20);

    // ---- Header ----
    auto *header = new QHBoxLayout();
    header->setSpacing(14);
    auto *iconHost = new QLabel(this);
    iconHost->setObjectName("SettingsIconHost");
    iconHost->setFixedSize(48, 48);
    iconHost->setAlignment(Qt::AlignCenter);
    iconHost->setPixmap(IconUtil::recolor(":/icons/gear.svg", QColor(95, 205, 240), QSize(22, 22)));

    auto *titleCol = new QVBoxLayout();
    titleCol->setSpacing(0);
    auto *t = new QLabel("Settings", this);
    t->setObjectName("SettingsHeaderTitle");
    auto *s = new QLabel("Performance, mods, and game paths", this);
    s->setObjectName("SettingsHeaderSubtitle");
    titleCol->addWidget(t);
    titleCol->addWidget(s);

    header->addWidget(iconHost);
    header->addLayout(titleCol);
    header->addStretch(1);
    outer->addLayout(header);

    // ---- Scrollable body ----
    auto *scroll = new QScrollArea(this);
    scroll->setWidgetResizable(true);
    scroll->setFrameShape(QFrame::NoFrame);
    scroll->setHorizontalScrollBarPolicy(Qt::ScrollBarAlwaysOff);
    auto *body = new QWidget();
    body->setMaximumWidth(640);
    auto *bodyLayout = new QVBoxLayout(body);
    bodyLayout->setContentsMargins(0, 0, 0, 0);
    bodyLayout->setSpacing(14);

    const int totalRam = SystemInfo::totalRamMB();

    // ---- PERFORMANCE ----
    bodyLayout->addWidget(sectionLabel("Performance", body));
    auto *perfCard = new Card(body);
    ramPill_ = new QLabel(memoryLabel(settings_->ramMB()), perfCard);
    ramPill_->setObjectName("ValuePill");
    perfCard->addRow("RAM Allocation", "Memory for Minecraft", ramPill_);

    ramSlider_ = new QSlider(Qt::Horizontal, perfCard);
    ramSlider_->setRange(500, totalRam);
    ramSlider_->setSingleStep(500);
    ramSlider_->setPageStep(1024);
    ramSlider_->setValue(settings_->ramMB());

    auto *rangeRow = new QHBoxLayout();
    auto *minLbl = new QLabel("500MB", perfCard);
    minLbl->setStyleSheet("color: #5C6773; font-size: 11px;");
    ramMaxLabel_ = new QLabel(QStringLiteral("%1GB").arg(QString::number(totalRam / 1024.0, 'f', 1)), perfCard);
    ramMaxLabel_->setStyleSheet("color: #5C6773; font-size: 11px;");
    rangeRow->addWidget(minLbl);
    rangeRow->addStretch(1);
    rangeRow->addWidget(ramMaxLabel_);

    perfCard->body()->addWidget(ramSlider_);
    perfCard->body()->addLayout(rangeRow);
    bodyLayout->addWidget(perfCard);

    connect(ramSlider_, &QSlider::valueChanged, this, [this](int mb) {
        ramPill_->setText(memoryLabel(mb));
    });
    connect(ramSlider_, &QSlider::sliderReleased, this, [this]() {
        const int v = ramSlider_->value();
        settings_->setRamMB(v);
        emit ramChanged(v);
    });

    // ---- BEHAVIOR ----
    bodyLayout->addWidget(sectionLabel("Behavior", body));
    auto *behaviorCard = new Card(body);
    closeOnLaunchToggle_ = new ToggleSwitch(behaviorCard);
    closeOnLaunchToggle_->setChecked(settings_->closeOnLaunch());
    behaviorCard->addRow("Close on Launch", "Hide launcher when game starts", closeOnLaunchToggle_);
    behaviorCard->addDivider();
    replayModToggle_ = new ToggleSwitch(behaviorCard);
    replayModToggle_->setChecked(settings_->replayMod());
    behaviorCard->addRow("Replay Mod", "Enable replay recording", replayModToggle_);
    bodyLayout->addWidget(behaviorCard);

    connect(closeOnLaunchToggle_, &QAbstractButton::toggled, settings_, &Settings::setCloseOnLaunch);
    connect(replayModToggle_,     &QAbstractButton::toggled, settings_, &Settings::setReplayMod);

    // ---- GAME DIRECTORY ----
    bodyLayout->addWidget(sectionLabel("Game Directory", body));
    auto *dirCard = new Card(body);
    openGameDirBtn_ = new QPushButton(IconUtil::solid(":/icons/external-link.svg",
                                                      QColor(230, 237, 243), QSize(14, 14)),
                                      "Open", dirCard);
    openGameDirBtn_->setObjectName("GhostButton");
    openGameDirBtn_->setCursor(Qt::PointingHandCursor);
    auto *dirRow = dirCard->addRow("Location", "", openGameDirBtn_);
    Q_UNUSED(dirRow);
    auto *pathField = new QLineEdit(Paths::gameDir().absolutePath(), dirCard);
    pathField->setObjectName("PathField");
    pathField->setReadOnly(true);
    dirCard->body()->addWidget(pathField);
    bodyLayout->addWidget(dirCard);

    connect(openGameDirBtn_, &QPushButton::clicked, this, []() {
        QDesktopServices::openUrl(QUrl::fromLocalFile(Paths::gameDir().absolutePath()));
    });

    // ---- ADVANCED ----
    bodyLayout->addWidget(sectionLabel("Advanced", body));
    auto *advancedCard = new Card(body);
    channelCombo_ = new QComboBox(advancedCard);
    channelCombo_->addItem("Stable", "stable");
    channelCombo_->addItem("Beta",   "beta");
    const int idx = channelCombo_->findData(settings_->releaseChannel());
    if (idx >= 0) channelCombo_->setCurrentIndex(idx);
    advancedCard->addRow("Release Channel", "Choose mod version source", channelCombo_);
    advancedCard->addDivider();
    disableUpdatesToggle_ = new ToggleSwitch(advancedCard);
    disableUpdatesToggle_->setChecked(settings_->disableModsAutoUpdate());
    advancedCard->addRow("Disable Mods Auto-Update",
                         "Prevent automatic mod updates on launch",
                         disableUpdatesToggle_);
    bodyLayout->addWidget(advancedCard);

    connect(channelCombo_, &QComboBox::currentIndexChanged, this, [this](int i) {
        settings_->setReleaseChannel(channelCombo_->itemData(i).toString());
    });
    connect(disableUpdatesToggle_, &QAbstractButton::toggled,
            settings_, &Settings::setDisableModsAutoUpdate);

    // ---- ABOUT ----
    bodyLayout->addWidget(sectionLabel("About", body));
    auto *aboutCard = new Card(body);
    auto *aboutRow = new QWidget(aboutCard);
    auto *aboutLayout = new QHBoxLayout(aboutRow);
    aboutLayout->setContentsMargins(0, 0, 0, 0);
    aboutLayout->setSpacing(10);

    auto *versionPill = new QLabel(QStringLiteral("v%1").arg(LAUNCHER_VERSION), aboutRow);
    versionPill->setObjectName("VersionPill");

    checkUpdatesBtn_ = new QPushButton(IconUtil::solid(":/icons/refresh.svg",
                                                       QColor(95, 205, 240), QSize(14, 14)),
                                       "Check for Updates", aboutRow);
    checkUpdatesBtn_->setObjectName("CyanGhostButton");
    checkUpdatesBtn_->setCursor(Qt::PointingHandCursor);

    aboutLayout->addWidget(versionPill);
    aboutLayout->addWidget(checkUpdatesBtn_);
    aboutLayout->addStretch(1);
    aboutCard->body()->addWidget(aboutRow);
    bodyLayout->addWidget(aboutCard);

    connect(checkUpdatesBtn_, &QPushButton::clicked, this, [this]() {
        QMessageBox::information(this, "Cookies Client",
                                 "You're up to date.\nLauncher v" LAUNCHER_VERSION);
    });

    bodyLayout->addStretch(1);
    scroll->setWidget(body);
    outer->addWidget(scroll, 1);
}
