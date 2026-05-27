#include "ui/sidebar.h"
#include "ui/icon_util.h"

#include <QButtonGroup>
#include <QToolButton>
#include <QVBoxLayout>

namespace {
    const QColor kInactive(139, 149, 161);  // #8B95A1
    const QColor kActive  (255, 255, 255);

    QToolButton *makeNavBtn(QWidget *parent, const QString &iconPath,
                            const QString &tooltip, bool checkable = true) {
        auto *b = new QToolButton(parent);
        b->setIcon(IconUtil::twoState(iconPath, kInactive, kActive, QSize(22, 22)));
        b->setIconSize(QSize(22, 22));
        b->setFixedSize(44, 44);
        b->setCheckable(checkable);
        b->setCursor(Qt::PointingHandCursor);
        b->setToolTip(tooltip);
        return b;
    }
}

Sidebar::Sidebar(QWidget *parent) : QWidget(parent) {
    setObjectName("Sidebar");
    setFixedWidth(70);

    auto *v = new QVBoxLayout(this);
    v->setContentsMargins(13, 16, 13, 16);
    v->setSpacing(12);

    auto *home    = makeNavBtn(this, ":/icons/layers.svg", "Home");
    auto *gear    = makeNavBtn(this, ":/icons/gear.svg", "Settings");
    auto *person  = makeNavBtn(this, ":/icons/person.svg", "Account");

    group_ = new QButtonGroup(this);
    group_->addButton(home,   Home);
    group_->addButton(gear,   Settings);
    group_->addButton(person, Account);
    group_->setExclusive(true);
    home->setChecked(true);

    v->addWidget(home,   0, Qt::AlignHCenter);
    v->addWidget(gear,   0, Qt::AlignHCenter);
    v->addWidget(person, 0, Qt::AlignHCenter);

    v->addStretch(1);

    auto *discord = makeNavBtn(this, ":/icons/discord.svg", "Discord", false);
    auto *shop    = makeNavBtn(this, ":/icons/shop.svg", "Shop", false);
    v->addWidget(discord, 0, Qt::AlignHCenter);
    v->addWidget(shop,    0, Qt::AlignHCenter);

    connect(group_, &QButtonGroup::idClicked, this, &Sidebar::viewChanged);
    connect(discord, &QToolButton::clicked, this, &Sidebar::discordClicked);
    connect(shop,    &QToolButton::clicked, this, &Sidebar::shopClicked);
}

void Sidebar::setActiveView(View v) {
    if (auto *b = group_->button(v)) b->setChecked(true);
}
