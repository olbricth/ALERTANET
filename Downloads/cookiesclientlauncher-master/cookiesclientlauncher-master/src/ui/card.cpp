#include "ui/card.h"

#include <QFrame>
#include <QGraphicsDropShadowEffect>
#include <QHBoxLayout>
#include <QLabel>
#include <QVBoxLayout>

Card::Card(QWidget *parent) : QFrame(parent) {
    setObjectName("Card");
    body_ = new QVBoxLayout(this);
    body_->setContentsMargins(18, 16, 18, 16);
    body_->setSpacing(12);

    auto *shadow = new QGraphicsDropShadowEffect(this);
    shadow->setColor(QColor(0, 0, 0, 90));
    shadow->setBlurRadius(22);
    shadow->setOffset(0, 4);
    setGraphicsEffect(shadow);
}

QWidget *Card::addRow(const QString &title, const QString &subtitle, QWidget *right) {
    auto *row = new QWidget(this);
    auto *h = new QHBoxLayout(row);
    h->setContentsMargins(0, 0, 0, 0);
    h->setSpacing(12);

    auto *text = new QVBoxLayout();
    text->setContentsMargins(0, 0, 0, 0);
    text->setSpacing(2);
    auto *t = new QLabel(title, row);
    t->setProperty("class", "CardTitle");
    auto *s = new QLabel(subtitle, row);
    s->setProperty("class", "CardSubtitle");
    text->addWidget(t);
    if (subtitle.isEmpty()) {
        s->hide();
    } else {
        text->addWidget(s);
    }

    h->addLayout(text, 1);
    if (right) h->addWidget(right, 0, Qt::AlignVCenter);

    body_->addWidget(row);
    return row;
}

void Card::addDivider() {
    auto *d = new QFrame(this);
    d->setObjectName("CardDivider");
    d->setFrameShape(QFrame::HLine);
    body_->addWidget(d);
}
