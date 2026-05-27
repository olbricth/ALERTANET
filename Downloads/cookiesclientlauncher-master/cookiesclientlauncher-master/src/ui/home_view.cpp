#include "ui/home_view.h"
#include "ui/icon_util.h"

#include <QFrame>
#include <QGraphicsDropShadowEffect>
#include <QHBoxLayout>
#include <QLabel>
#include <QPainter>
#include <QPainterPath>
#include <QProgressBar>
#include <QPushButton>
#include <QStyle>
#include <QVBoxLayout>

namespace {
    class Dot : public QWidget {
    public:
        explicit Dot(QWidget *parent = nullptr) : QWidget(parent) { setFixedSize(8, 8); }
        void setColor(const QColor &c) { color_ = c; update(); }
    protected:
        void paintEvent(QPaintEvent *) override {
            QPainter p(this);
            p.setRenderHint(QPainter::Antialiasing);
            p.setBrush(color_);
            p.setPen(Qt::NoPen);
            p.drawEllipse(rect());
        }
    private:
        QColor color_{245, 177, 76};
    };

    QPixmap circularPixmap(const QString &path, int size) {
        QPixmap source(path);
        if (source.isNull()) return {};

        const int cropSize = qMin(source.width(), source.height());
        const QRect crop((source.width() - cropSize) / 2,
                         (source.height() - cropSize) / 2,
                         cropSize,
                         cropSize);
        const QPixmap scaled = source.copy(crop).scaled(size, size,
                                                        Qt::KeepAspectRatioByExpanding,
                                                        Qt::SmoothTransformation);

        QPixmap out(size, size);
        out.fill(Qt::transparent);

        QPainter p(&out);
        p.setRenderHint(QPainter::Antialiasing);
        p.setRenderHint(QPainter::SmoothPixmapTransform);

        QPainterPath clip;
        clip.addEllipse(QRectF(0, 0, size, size));
        p.setClipPath(clip);
        p.drawPixmap(0, 0, scaled);

        p.setClipping(false);
        p.setBrush(Qt::NoBrush);
        p.setPen(QPen(QColor(245, 177, 76, 110), 2));
        p.drawEllipse(QRectF(1, 1, size - 2, size - 2));
        p.setPen(QPen(QColor(255, 255, 255, 36), 1));
        p.drawEllipse(QRectF(6, 6, size - 12, size - 12));

        return out;
    }

    QString memoryLabel(int mb) {
        if (mb < 1024) return QStringLiteral("%1MB").arg(mb);
        const double gb = mb / 1024.0;
        const int precision = (mb % 1024 == 0) ? 0 : 1;
        return QStringLiteral("%1GB").arg(QString::number(gb, 'f', precision));
    }
}

HomeView::HomeView(QWidget *parent) : QWidget(parent) {
    auto *root = new QVBoxLayout(this);
    root->setContentsMargins(44, 30, 44, 0);
    root->setSpacing(0);

    root->addStretch(1);

    auto *logoRow = new QHBoxLayout();
    logoRow->addStretch(1);
    auto *heroLogo = new QLabel(this);
    heroLogo->setObjectName("HomeLogo");
    heroLogo->setFixedSize(118, 118);
    heroLogo->setAlignment(Qt::AlignCenter);
    heroLogo->setPixmap(circularPixmap(":/img.png", 112));
    auto *logoGlow = new QGraphicsDropShadowEffect(heroLogo);
    logoGlow->setColor(QColor(31, 184, 224, 120));
    logoGlow->setBlurRadius(44);
    logoGlow->setOffset(0, 10);
    heroLogo->setGraphicsEffect(logoGlow);
    logoRow->addWidget(heroLogo);
    logoRow->addStretch(1);
    root->addLayout(logoRow);

    root->addSpacing(18);

    auto *pillRow = new QHBoxLayout();
    pillRow->addStretch(1);
    pill_ = new QWidget(this);
    pill_->setObjectName("StatusPill");
    pill_->setProperty("state", "ready");
    pill_->setFixedHeight(38);
    auto *pillLayout = new QHBoxLayout(pill_);
    pillLayout->setContentsMargins(18, 0, 18, 0);
    pillLayout->setSpacing(8);
    auto *dot = new Dot(pill_);
    pillLayout->addWidget(dot);
    pillText_ = new QLabel("READY TO PLAY", pill_);
    pillText_->setAlignment(Qt::AlignCenter);
    pillText_->setStyleSheet("background: transparent;");
    pillLayout->addWidget(pillText_);
    pillRow->addWidget(pill_);
    pillRow->addStretch(1);
    pillDot_ = dot;
    root->addLayout(pillRow);

    root->addSpacing(18);

    title_ = new QLabel("Cookies Client", this);
    title_->setObjectName("HomeTitle");
    title_->setAlignment(Qt::AlignHCenter);
    root->addWidget(title_);

    root->addSpacing(6);

    subtitle_ = new QLabel(this);
    subtitle_->setObjectName("HomeSubtitle");
    subtitle_->setTextFormat(Qt::RichText);
    subtitle_->setText(
        QStringLiteral("<span style='color:#9AA6B2;'>Minecraft 1.8.9 &nbsp;|&nbsp; </span>"
                       "<span style='color:#65D8F4;font-weight:700;'>Forge</span>"));
    subtitle_->setAlignment(Qt::AlignHCenter);
    root->addWidget(subtitle_);

    root->addSpacing(34);

    auto *btnRow = new QHBoxLayout();
    btnRow->addStretch(1);
    launchBtn_ = new QPushButton("LAUNCH", this);
    launchBtn_->setObjectName("LaunchButton");
    launchBtn_->setMinimumSize(300, 62);
    launchBtn_->setCursor(Qt::PointingHandCursor);
    launchGlow_ = new QGraphicsDropShadowEffect(launchBtn_);
    launchGlow_->setColor(QColor(31, 184, 224, 150));
    launchGlow_->setBlurRadius(42);
    launchGlow_->setOffset(0, 0);
    launchBtn_->setGraphicsEffect(launchGlow_);
    connect(launchBtn_, &QPushButton::clicked, this, &HomeView::launchClicked);
    btnRow->addWidget(launchBtn_);
    btnRow->addStretch(1);
    root->addLayout(btnRow);

    root->addSpacing(18);

    auto *progressRow = new QHBoxLayout();
    progressRow->addStretch(1);
    progressBar_ = new QProgressBar(this);
    progressBar_->setObjectName("HomeProgress");
    progressBar_->setRange(0, 100);
    progressBar_->setValue(0);
    progressBar_->setTextVisible(false);
    progressBar_->setFixedSize(340, 8);
    progressBar_->hide();
    progressRow->addWidget(progressBar_);
    progressRow->addStretch(1);
    root->addLayout(progressRow);

    root->addStretch(2);

    auto *footer = new QFrame(this);
    footer->setObjectName("HomeFooter");
    footer->setFixedHeight(72);
    auto *footerLayout = new QHBoxLayout(footer);
    footerLayout->setContentsMargins(0, 12, 0, 16);
    footerLayout->setSpacing(12);

    auto *iconCircle = new QLabel(footer);
    iconCircle->setObjectName("FooterIconCircle");
    iconCircle->setFixedSize(36, 36);
    iconCircle->setAlignment(Qt::AlignCenter);
    iconCircle->setPixmap(IconUtil::recolor(":/icons/layers.svg",
                                            QColor(101, 216, 244), QSize(18, 18)));
    footerLayout->addWidget(iconCircle, 0, Qt::AlignVCenter);

    auto *textCol = new QVBoxLayout();
    textCol->setSpacing(0);
    textCol->setContentsMargins(0, 0, 0, 0);
    auto *l1 = new QLabel("Minecraft 1.8.9", footer);
    l1->setObjectName("FooterPrimary");
    auto *l2 = new QLabel("Forge modification", footer);
    l2->setObjectName("FooterSecondary");
    textCol->addWidget(l1);
    textCol->addWidget(l2);
    footerLayout->addLayout(textCol);
    footerLayout->addStretch(1);

    auto *vDivider = new QFrame(footer);
    vDivider->setObjectName("FooterVDivider");
    vDivider->setFrameShape(QFrame::VLine);
    vDivider->setFixedWidth(1);
    vDivider->setFixedHeight(28);
    footerLayout->addWidget(vDivider, 0, Qt::AlignVCenter);
    footerLayout->addSpacing(4);

    ramLabel_ = new QLabel("RAM: 4GB", footer);
    ramLabel_->setObjectName("FooterRam");
    footerLayout->addWidget(ramLabel_, 0, Qt::AlignVCenter);

    root->addWidget(footer);
}

void HomeView::setRamMB(int mb) {
    ramLabel_->setText(QStringLiteral("RAM: %1").arg(memoryLabel(mb)));
}

void HomeView::setState(LaunchState s, const QString &detail, int progressPercent) {
    const QString text = detail.isEmpty()
        ? launchStateLabel(s)
        : QStringLiteral("%1  %2").arg(launchStateLabel(s), detail.toUpper());
    pillText_->setText(text);

    const char *role = "ready";
    bool enabled = (s == LaunchState::Idle);
    QString btnText = "LAUNCH";
    QColor dotColor(245, 177, 76);

    switch (s) {
        case LaunchState::Idle:
            role = "ready"; enabled = true; btnText = "LAUNCH"; break;
        case LaunchState::InstallingForge:
        case LaunchState::DownloadingAssets:
        case LaunchState::CheckingMods:
        case LaunchState::DownloadingMods:
        case LaunchState::Launching:
            role = "busy"; enabled = false; btnText = "LAUNCH";
            dotColor = QColor(101, 216, 244); break;
        case LaunchState::Running:
            role = "busy"; enabled = false; btnText = "RUNNING";
            dotColor = QColor(34, 197, 94); break;
        case LaunchState::Crashed:
            role = "crashed"; enabled = true; btnText = "RELAUNCH";
            dotColor = QColor(248, 113, 113); break;
    }

    if (auto *d = static_cast<Dot *>(pillDot_)) d->setColor(dotColor);

    pill_->setProperty("state", role);
    pill_->style()->unpolish(pill_);
    pill_->style()->polish(pill_);

    launchBtn_->setEnabled(enabled);
    launchBtn_->setText(btnText);
    if (launchGlow_) launchGlow_->setEnabled(enabled);

    const bool hasProgress = progressPercent >= 0
        && (s == LaunchState::InstallingForge
            || s == LaunchState::DownloadingAssets
            || s == LaunchState::CheckingMods
            || s == LaunchState::DownloadingMods
            || s == LaunchState::Launching);
    progressBar_->setVisible(hasProgress);
    if (hasProgress) progressBar_->setValue(qBound(0, progressPercent, 100));
}
