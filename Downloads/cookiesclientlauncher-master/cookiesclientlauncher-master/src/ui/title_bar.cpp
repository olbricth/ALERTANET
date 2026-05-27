#include "ui/title_bar.h"
#include "ui/icon_util.h"

#include <QHBoxLayout>
#include <QLabel>
#include <QPainter>
#include <QPainterPath>
#include <QPixmap>
#include <QToolButton>
#include <QVBoxLayout>

namespace {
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
        QPainterPath clip;
        clip.addEllipse(QRectF(0, 0, size, size));
        p.setClipPath(clip);
        p.drawPixmap(0, 0, scaled);
        p.setClipping(false);
        p.setPen(QPen(QColor(255, 255, 255, 42), 1));
        p.setBrush(Qt::NoBrush);
        p.drawEllipse(QRectF(0.5, 0.5, size - 1, size - 1));
        return out;
    }

    QToolButton *makeBtn(QWidget *parent, const QString &iconPath,
                         const QString &name, const QString &tooltip) {
        auto *b = new QToolButton(parent);
        b->setObjectName(name);
        b->setIcon(IconUtil::solid(iconPath, QColor(139, 149, 161), QSize(14, 14)));
        b->setIconSize(QSize(14, 14));
        b->setFixedSize(36, 28);
        b->setCursor(Qt::PointingHandCursor);
        b->setToolTip(tooltip);
        return b;
    }
}

TitleBar::TitleBar(QWidget *parent) : QWidget(parent) {
    setObjectName("TitleBar");
    setFixedHeight(54);

    auto *h = new QHBoxLayout(this);
    h->setContentsMargins(16, 12, 8, 6);
    h->setSpacing(2);

    auto *logo = new QLabel(this);
    logo->setFixedSize(36, 36);
    logo->setPixmap(circularPixmap(":/img.png", 36));
    logo->setAlignment(Qt::AlignCenter);
    logo->setAttribute(Qt::WA_TransparentForMouseEvents);
    h->addWidget(logo, 0, Qt::AlignVCenter);

    auto *brandCol = new QVBoxLayout();
    brandCol->setContentsMargins(8, 0, 0, 1);
    brandCol->setSpacing(0);
    auto *name = new QLabel("Cookies Client", this);
    name->setObjectName("TitleBarName");
    name->setAttribute(Qt::WA_TransparentForMouseEvents);
    auto *version = new QLabel(QStringLiteral("Launcher v%1").arg(LAUNCHER_VERSION), this);
    version->setObjectName("TitleBarVersion");
    version->setAttribute(Qt::WA_TransparentForMouseEvents);
    brandCol->addWidget(name);
    brandCol->addWidget(version);
    h->addLayout(brandCol);

    h->addStretch(1);

    minBtn_   = makeBtn(this, ":/icons/minimize.svg",  "MinBtn", "Minimize");
    maxBtn_   = makeBtn(this, ":/icons/maximize.svg",  "MaxBtn", "Maximize");
    closeBtn_ = makeBtn(this, ":/icons/close.svg",     "CloseBtn", "Close");

    h->addWidget(minBtn_);
    h->addWidget(maxBtn_);
    h->addWidget(closeBtn_);

    connect(minBtn_,   &QToolButton::clicked, this, &TitleBar::minimizeRequested);
    connect(maxBtn_,   &QToolButton::clicked, this, &TitleBar::maximizeToggleRequested);
    connect(closeBtn_, &QToolButton::clicked, this, &TitleBar::closeRequested);
}

void TitleBar::setMaximized(bool max) {
    maxBtn_->setIcon(IconUtil::solid(max ? ":/icons/restore.svg" : ":/icons/maximize.svg",
                                     QColor(139, 149, 161), QSize(14, 14)));
    maxBtn_->setToolTip(max ? "Restore" : "Maximize");
}

bool TitleBar::isOverDraggableArea(const QPoint &localPos) const {
    QWidget *w = childAt(localPos);
    return w == nullptr;
}
